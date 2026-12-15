import { useEffect, useMemo, useRef, useState } from 'react';
import { buildingLabels } from '../logic/campusLabels';
import { useAppStore } from './AppStore';
import { makeAnimalDetailRoute, makePlantDetailRoute, makeQuestDetailRoute } from './useRootViewModel';
import type { Quest, QuestSpot, QuestTheme } from '../models/Quest';
import { badgeStyle } from '../ui/badgeStyles';
import { badgeFor, earnedBadge, findSpot, formatProgress, nextSpot, offeredQuests, questProgress, spotPhoto } from '../logic/quests';
import { formatRouteSummary, nextRouteSpot, pinState, splitRoute, walkedSpotCount } from '../logic/questMap';
import { cameraForArt, fitCamera as fitArtCamera, PAINTED_MIN_DISTANCE, toArtPoint } from '../logic/illustratedMap';
import type { QuestPinState, ViewportInsets } from '../models/IllustratedMap';
import type { MapRouteOverlay } from '../ui/components/PaintedCampusMap';
import { campusSeason } from '../logic/seasonality';
import { calendarDay } from '../logic/demoTimeline';
import type { CampusModel, CampusModelState, LocationState, MapCamera, MapPoint } from '../models/CampusMap';
import type { Kingdom } from '../models/Animal';
import type { AssetName } from '../ui/assets';
import { assets } from '../ui/assets';
import { metrics, spacing, type ColorToken } from '../ui/tokens';
import { glyphTint, plantArt, stitchAnimal, stitchPlant, type GlyphArt } from '../ui/glyphs';
import { seedAnimalSightings } from '../logic/animalData';
import { latestPerAnimal } from '../logic/sightings';
import { coverableAnimalPhotos } from '../logic/animalPhotoData';
import {
  clampCamera,
  decodeCampusModel,
  distance,
  focused,
  formatDistance,
  initialCamera,
  zoomed,
} from '../logic/campusMap';
import { locationLabel, toMapPoint, watchLocation } from '../logic/location';
import { formatCodexTag } from '../logic/codex';
import { guideFor, heroPhoto, photoUrl } from '../logic/plantGuide';
import { DEMO_USER_COORDINATE, seedSightings } from '../logic/sampleData';
import {
  addedPhotos,
  canSendRequest,
  checkThanks,
  formatChecks,
  formatPhotoCount,
  formatRequestNote,
  formatRequestTag,
  formatRequestTitle,
  formatSiteReference,
  formatSitePlace,
  formatSiteStatus,
  isLikelyFixed,
  makeSiteReport,
  MAX_REQUEST_NOTE_LENGTH,
  MAX_SITE_REPORT_PHOTOS,
  nearestPlace,
  openRequestFor,
  problemsFor,
  toggledProblem,
} from '../logic/siteReport';
import type { SiteCheckAnswer, SiteProblem, SiteReport, SiteReportStep, SiteSubject } from '../models/SiteReport';
import type { MapReportPinState } from '../ui/components/MapReportPin';
import { CARE_RECIPIENT } from '../logic/careReport';
import { clusterPins, clusterRadius, expansionDistance } from '../logic/pinClustering';
import {
  activeHazardZones,
  alertCamera,
  alertBanner,
  alertResponse,
  blocksDirections,
  discouragesOutings,
  hazardZoneLabel,
  pinAlertNote,
  zoneAt,
} from '../logic/weatherAlert';
import type { HazardTone, MapHazardOverlay } from '../models/WeatherAlert';

/** Swift: `enum MapPinKind { case collected, mystery }` */
export type MapPinKind = 'collected' | 'mystery';

export interface MapPinItem {
  id: string;
  kingdom: Kingdom;
  /** Species or animal id. */
  targetId: string;
  kind: MapPinKind;
  art: AssetName;
  artScale: number;
  tint: ColorToken;
  title: string;
  position: MapPoint;
  /** Someone asked for maintenance on this plant or animal and it isn't fixed yet: its problem, e.g. "fallen branch". */
  requestTag: string | null;
}

export interface MapCardContent {
  pinId: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  footnote: string;
  art: GlyphArt | null;
  /** Real photo, only once the plant is collected. */
  photoUrl: string | null;
  primaryTitle: string;
  /** The open maintenance request on it, e.g. "Dry soil · Wilting · 1d ago", or null. */
  openRequest: string | null;
  /** False under a weather warning, or a watch when the pin is in a hazard area. */
  canGetDirections: boolean;
  /** Why directions are off, or null. */
  alertNote: string | null;
}

/** The name on a shaded hazard area. Swift: `struct MapHazardLabelItem: Identifiable`. */
export interface MapHazardLabelItem {
  id: string;
  text: string;
  tone: HazardTone;
  position: MapPoint;
}

/** Several pins drawn as one numbered bubble while zoomed out. Swift: `MKClusterAnnotation`. */
export interface MapClusterItem {
  id: string;
  position: MapPoint;
  count: number;
  /** Up to three colours from what's inside, so the bubble hints at its contents. */
  tints: ColorToken[];
  /** e.g. "5 sightings. Zoom in to see them." */
  accessibilityLabel: string;
}

/** Most colour dots a cluster bubble shows. */
const CLUSTER_TINT_LIMIT = 3;

/** The report card's content. Swift: computed properties on `MapViewModel`. */
export interface MapReportContent {
  step: 'choosing' | 'placing' | 'sent';
  placeTitle: string;
  locationNote: string;
  /** The spot was pinned by hand, so "Use my location" can put it back. */
  isSpotPinned: boolean;
  /** False when the request is about a plant or animal: its pin is the spot. */
  canChangeSpot: boolean;
  problems: { id: SiteProblem; label: string; isSelected: boolean }[];
  /** What the student typed, in place of or as well as the problems. */
  note: string;
  noteMaxLength: number;
  recipient: string;
  canSend: boolean;
  photoUrls: string[];
  canAddPhoto: boolean;
  sentSummary: string;
}

/** A maintenance request, drawn as a pin where it was sent from. */
export interface MapReportPinItem {
  id: string;
  label: string;
  position: MapPoint;
  state: MapReportPinState;
}

/** The card for a tapped maintenance request. Swift: computed properties on `MapViewModel`. */
export interface MapIssueContent {
  reportId: string;
  eyebrow: string;
  title: string;
  /** The student's own words in quotes, when problems were picked as well; null otherwise. */
  note: string | null;
  subtitle: string;
  footnote: string;
  photoUrl: string | null;
  answer: SiteCheckAnswer | null;
  checksNote: string;
}

/** A spot of the quest you picked. Swift: `struct MapQuestPin: Identifiable`. */
export interface MapQuestPinItem {
  id: string;
  questId: string;
  number: number;
  tint: ColorToken;
  isDone: boolean;
  /** Photographed, next along the route, or still ahead. */
  state: QuestPinState;
  /** Your photo of it, pinned where you took it, once there is one. */
  photoUrl: string | null;
  position: MapPoint;
  accessibilityLabel: string;
}

/** A quest on the quests layer, pinned as its badge in the middle of its route. Swift: `struct MapQuestBadgePin: Identifiable`. */
export interface MapQuestBadgePinItem {
  id: string;
  questId: string;
  theme: QuestTheme;
  /** "creek walk · 2/4" */
  caption: string;
  isEarned: boolean;
  /** Dyed in its colours once you've started it or earned it; undyed while it's only on offer. */
  isDyed: boolean;
  position: MapPoint;
  accessibilityLabel: string;
}

/** The card for a picked quest, before a spot is tapped. Swift: computed properties on `MapViewModel`. */
export interface MapQuestOfferContent {
  questId: string;
  theme: QuestTheme;
  isEarned: boolean;
  eyebrow: string;
  title: string;
  summary: string;
  routeLine: string;
  primaryTitle: string;
}

/** The card for a tapped quest spot. Swift: computed properties on `MapViewModel`. */
export interface MapQuestCardContent {
  spotId: string;
  eyebrow: string;
  title: string;
  prompt: string;
  footnote: string;
  theme: QuestTheme;
  photoUrl: string | null;
  primaryTitle: string;
  isPrimaryEnabled: boolean;
  alertNote: string | null;
}

/**
 * Framing a picked quest's route: clear of the chips and zoom control along the top and the card along the bottom,
 * which the painting may run out under. The Map tab's map is about the size of Figma's (`questMapWidth` × `questMapHeight`).
 */
function requestTagFor(sightingId: string, reports: SiteReport[]): string | null {
  const r = openRequestFor(sightingId, reports);
  return r ? formatRequestTag(r.problems) : null;
}

const QUEST_MAP_VIEWPORT = { width: metrics.questMapWidth, height: metrics.questMapHeight };
const QUEST_FIT_INSETS: ViewportInsets = {
  top: spacing.l * 2 + metrics.zoomControlHeight,
  bottom: metrics.mapCardClearance + spacing.m,
  leading: spacing.xxxl,
  trailing: spacing.xxxl,
};
const UNDER_CARD: ViewportInsets = { top: 0, bottom: metrics.mapCardClearance, leading: 0, trailing: 0 };
const QUEST_FIT_MAX_ZOOM = 1.5;

/** The middle of a quest's spots, where its badge pin stands. */
function middleOf(points: MapPoint[]): MapPoint {
  const n = Math.max(points.length, 1);
  return { x: points.reduce((sum, p) => sum + p.x, 0) / n, y: points.reduce((sum, p) => sum + p.y, 0) / n };
}

/** Pin titles show only when the camera is close enough for them not to pile up. Swift: MapKit hides them the same way. */
const TITLE_DISTANCE = 650;

/** Animal art is wider than plant art; fit it inside the same pin ring. */
const ANIMAL_PIN_ART_WIDTH = 30;

function fitScale(name: AssetName, size: number): number {
  return Math.min(size / assets[name].width, size / assets[name].height);
}

// The campus model ships with the app. Swift: decoded once from the bundle.
let campusModelRequest: Promise<CampusModel | null> | null = null;

function loadCampusModel(): Promise<CampusModel | null> {
  campusModelRequest ??= fetch(`${import.meta.env.BASE_URL}data/campus-model.json`)
    .then((response) => (response.ok ? response.json() : null))
    .then((json: unknown) => decodeCampusModel(json))
    .catch(() => null);
  return campusModelRequest;
}

/** Swift: `@Observable final class MapViewModel`. */
export function useMapViewModel() {
  const { state, dispatch } = useAppStore();

  const [modelState, setModelState] = useState<CampusModelState>({ status: 'loading' });
  const [location, setLocation] = useState<LocationState>({ status: 'idle' });
  const demoPosition = useMemo(() => toMapPoint(DEMO_USER_COORDINATE), []);
  const user = location.status === 'live' ? location.position : demoPosition;

  // The painted map is drawn north up.
  const [camera, setCamera] = useState<MapCamera>(() => ({ ...initialCamera(demoPosition), heading: 0 }));
  const [isCameraAnimated, setCameraAnimated] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const hasCenteredOnFix = useRef(false);
  const [reportStep, setReportStep] = useState<SiteReportStep>('closed');
  const [reportPhotos, setReportPhotos] = useState<string[]>([]);
  const [reportSelection, setReportSelection] = useState<SiteProblem[]>([]);
  const [reportNote, setReportNote] = useState('');
  /** A spot the student pinned by hand, or null to report where they are standing. */
  const [reportSpot, setReportSpot] = useState<MapPoint | null>(null);
  /** The plant or animal pin the request is about, or null for a request about a spot. */
  const [reportPinId, setReportPinId] = useState<string | null>(null);

  const moveCamera = (next: MapCamera, animated: boolean) => {
    setCameraAnimated(animated);
    // The painting goes soft up close, so the map stops zooming in before then.
    setCamera({ ...next, distance: Math.max(next.distance, PAINTED_MIN_DISTANCE) });
  };

  useEffect(() => {
    let isCurrent = true;
    loadCampusModel().then((model) => {
      if (isCurrent) setModelState(model ? { status: 'ready', model } : { status: 'failed' });
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  // Ask for location only once the map is actually opened, not at sign-in.
  const isMapVisible = state.selectedTab === 'map';
  const [hasOpenedMap, setHasOpenedMap] = useState(false);
  useEffect(() => {
    if (isMapVisible) setHasOpenedMap(true);
  }, [isMapVisible]);
  useEffect(() => (hasOpenedMap ? watchLocation(setLocation) : undefined), [hasOpenedMap]);

  // The first real fix on campus brings the camera to the user.
  useEffect(() => {
    if (location.status !== 'live' || hasCenteredOnFix.current) return;
    hasCenteredOnFix.current = true;
    moveCamera(initialCamera(location.position), true);
  }, [location]);

  const pins: MapPinItem[] = useMemo(() => {
    const plantPins = seedSightings.flatMap((sighting): MapPinItem[] => {
      const species = state.species.find((s) => s.id === sighting.speciesId);
      const entry = state.codex.find((e) => e.speciesId === sighting.speciesId);
      if (!species) return [];
      return [
        {
          id: sighting.id,
          kingdom: 'plants',
          targetId: species.id,
          kind: entry?.status === 'collected' ? 'collected' : 'mystery',
          art: stitchPlant[species.glyph],
          artScale: 1,
          tint: glyphTint[species.glyph],
          title: species.commonName.toLowerCase(),
          position: toMapPoint(sighting.coordinate),
          requestTag: requestTagFor(sighting.id, state.siteReports),
        },
      ];
    });
    const animalPins = latestPerAnimal(seedAnimalSightings).flatMap((sighting): MapPinItem[] => {
      const animal = state.animals.find((a) => a.id === sighting.animalId);
      const entry = state.animalCodex.find((e) => e.animalId === sighting.animalId);
      if (!animal) return [];
      const isCollected = entry?.status === 'collected' && animal.glyph !== null;
      const art = animal.glyph ? stitchAnimal[animal.glyph] : 'stitchGround';
      return [
        {
          id: sighting.id,
          kingdom: 'animals',
          targetId: animal.id,
          kind: isCollected ? 'collected' : 'mystery',
          art,
          artScale: fitScale(art, ANIMAL_PIN_ART_WIDTH),
          tint: 'glyphAnimal',
          title: animal.commonName.toLowerCase(),
          position: toMapPoint(sighting.coordinate),
          requestTag: requestTagFor(sighting.id, state.siteReports),
        },
      ];
    });
    return [...plantPins, ...animalPins];
  }, [state.species, state.codex, state.animals, state.animalCodex, state.siteReports]);

  // Weather alert: shade the areas to avoid; under a warning, drop the "?" pins that invite a hunt.
  const alertState = state.campusAlert;
  const hazardZones = activeHazardZones(alertState);
  const hazardTone: HazardTone = alertResponse(alertState) === 'stayIn' ? 'severe' : 'caution';
  const hidesMysteryPins = discouragesOutings(alertState);
  const hazardAreas: MapHazardOverlay[] = hazardZones.map((zone) => ({ id: zone.id, shape: zone.shape, tone: hazardTone }));
  const hazardLabels: MapHazardLabelItem[] = hazardZones.map((zone) => ({
    id: `${zone.id}-label`,
    text: hazardZoneLabel(zone),
    tone: hazardTone,
    position: zone.labelPosition,
  }));

  // When an alert first shades part of campus, pull back so the student sees it and where they are.
  // Swift: `.onChange(of: hazardZoneIds)` setting the `MapCameraPosition`.
  const hazardZoneIds = hazardZones.map((zone) => zone.id).join('|');
  useEffect(() => {
    const zone = hazardZones[0];
    if (!zone || selectedId !== null || reportStep !== 'closed') return;
    moveCamera(alertCamera(camera, user, zone.labelPosition), true);
    // Runs when the set of zones changes; camera and user are read at that moment only.
  }, [hazardZoneIds]);

  // Building names aren't drawn on the painting; they name the nearest building in a maintenance request.
  const labels = useMemo(() => (modelState.status === 'ready' ? buildingLabels(modelState.model) : []), [modelState]);

  // The map opens with nothing selected; a card shows only for a tapped pin.
  const selectedPin = pins.find((p) => p.id === selectedId) ?? null;

  // Pins that would pile up at this zoom merge into numbered bubbles. The selected pin, and plants and animals waiting
  // on a maintenance request, always stand alone, so their badge stays in sight.
  const radius = clusterRadius(camera.distance);
  // The plants and animals chips pick which pins show. The selected pin stays, so a card never loses its pin.
  const [shownKingdoms, setShownKingdoms] = useState<Kingdom[]>(['plants', 'animals']);
  // The maintenance chip shows requests: "!" pins on spots, and the care tag on plants and animals waiting on one.
  // While filing a request they always show, so the student can see whether it's already been reported.
  const [showsMaintenance, setShowsMaintenance] = useState(true);
  const showsRequests = showsMaintenance || reportStep !== 'closed';
  const shownPins = useMemo(
    () =>
      pins
        .filter((p) => p.id === selectedId || (shownKingdoms.includes(p.kingdom) && !(hidesMysteryPins && p.kind === 'mystery')))
        .map((p) => (showsRequests ? p : { ...p, requestTag: null })),
    [pins, hidesMysteryPins, selectedId, shownKingdoms, showsRequests],
  );
  const grouping = useMemo(
    () =>
      clusterPins(
        shownPins,
        radius,
        new Set([...(selectedId ? [selectedId] : []), ...shownPins.filter((p) => p.requestTag !== null).map((p) => p.id)]),
      ),
    [shownPins, radius, selectedId],
  );
  const clusters: MapClusterItem[] = grouping.clusters.map((cluster) => ({
    id: cluster.id,
    position: cluster.position,
    count: cluster.members.length,
    tints: [...new Set(cluster.members.map((m): ColorToken => (m.kind === 'collected' ? m.tint : 'mystery')))].slice(0, CLUSTER_TINT_LIMIT),
    accessibilityLabel: `${cluster.members.length} sightings. Zoom in to see them.`,
  }));

  // A request about a plant or animal goes where its pin is. While placing, the spot is whatever sits under the fixed pin.
  const subjectPin = pins.find((p) => p.id === reportPinId) ?? null;
  const reportSubject = subjectPin ? subjectFor(subjectPin) : null;
  const reportPosition = reportStep === 'placing' ? camera.center : (reportSpot ?? subjectPin?.position ?? user);
  const reportPlace = nearestPlace(reportPosition, labels);
  const isSpotPinned = reportStep === 'placing' || reportSpot !== null;
  const lastReport = state.siteReports[state.siteReports.length - 1];
  const report: MapReportContent | null =
    reportStep === 'closed'
      ? null
      : {
          step: reportStep,
          placeTitle: reportSubject ? reportSubject.name : formatSitePlace(reportPlace),
          locationNote:
            reportStep === 'placing'
              ? 'Drag the map to place the pin'
              : reportSubject
                ? `${formatSitePlace(reportPlace)} · ${formatDistance(distance(reportPosition, user))}`
                : reportSpot
                  ? 'Pinned on the map'
                  : locationLabel(location),
          isSpotPinned,
          canChangeSpot: reportSubject === null,
          problems: problemsFor(subjectPin?.kingdom ?? null).map((p) => ({ ...p, isSelected: reportSelection.includes(p.id) })),
          note: reportNote,
          noteMaxLength: MAX_REQUEST_NOTE_LENGTH,
          recipient: CARE_RECIPIENT,
          canSend: canSendRequest(reportSelection.length, reportNote),
          photoUrls: reportPhotos,
          canAddPhoto: reportPhotos.length < MAX_SITE_REPORT_PHOTOS,
          sentSummary: lastReport
            ? [formatSiteReference(state.siteReports.length), formatRequestTitle(lastReport.problems, lastReport.note), lastReport.place, formatPhotoCount(lastReport.photoUrls.length)]
                .filter(Boolean)
                .join(' · ')
            : '',
        };
  // Requests about a plant or animal badge that pin instead of getting their own.
  const reportPins: MapReportPinItem[] = state.siteReports.filter((r) => r.subject === null && (showsRequests || r.id === selectedId)).map((r) => ({
    id: r.id,
    label: `${isLikelyFixed(r) ? 'Likely fixed' : 'Maintenance request'}: ${formatRequestTitle(r.problems, r.note)}`,
    position: r.position,
    state: isLikelyFixed(r) ? 'likelyFixed' : 'open',
  }));

  // A tapped maintenance request shares the selection with plant and animal pins.
  const selectedReport = state.siteReports.find((r) => r.id === selectedId) ?? null;
  const issue: MapIssueContent | null = selectedReport && !report ? issueContent(selectedReport) : null;

  // Quests: spots for every quest on offer this season, plus one opened from its page even if it's finished.
  // Under a warning they go, with the "?" pins: nothing on the map should send anyone out.
  const presentedSeason = campusSeason(calendarDay(state.demoTimeline.dayOfYear).month);
  const [extraQuestId, setExtraQuestId] = useState<string | null>(null);
  const mapQuests: Quest[] = hidesMysteryPins
    ? []
    : [
        ...offeredQuests(state.quests, state.questPhotos, presentedSeason),
        ...state.quests.filter((q) => q.id === extraQuestId),
      ].filter((quest, index, list) => list.findIndex((q) => q.id === quest.id) === index);
  // Quests layer: every quest on offer as a faint route in its badge colour, pinned as its badge. Picking one draws
  // its route in ink, walked and still to walk, with your photos pinned where you took them.
  const [showsQuests, setShowsQuests] = useState(true);
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);
  const isSpotDone = (spotId: string) => spotPhoto(state.questPhotos, spotId) !== null;
  // The picked quest stays on the map with the layer off, or once it's finished.
  const selectedQuest = hidesMysteryPins ? null : (state.quests.find((q) => q.id === selectedQuestId) ?? null);
  // Picking a quest hides the rest of the layer, so its route reads on its own; letting go of it brings them back.
  const layerQuests = showsQuests && !selectedQuest ? mapQuests : [];
  const questSeed = (quest: Quest) => Math.max(0, state.quests.findIndex((q) => q.id === quest.id));
  const questPoints = (quest: Quest) => quest.spots.map((s) => toMapPoint(s.coordinate));

  const questBadgePins: MapQuestBadgePinItem[] = layerQuests.map((quest) => {
    const progress = questProgress(quest, state.questPhotos);
    return {
      id: `badge-${quest.id}`,
      questId: quest.id,
      theme: quest.theme,
      caption: `${quest.shortTitle.toLowerCase()} · ${progress.done}/${progress.total}`,
      isEarned: earnedBadge(quest.badgeId, state.earnedBadges) !== null,
      isDyed: progress.done > 0 || earnedBadge(quest.badgeId, state.earnedBadges) !== null,
      position: middleOf(questPoints(quest)),
      accessibilityLabel: `${quest.title}. ${formatProgress(progress)}.`,
    };
  });

  const questRoutes: MapRouteOverlay[] = [
    ...layerQuests.map(
      (quest): MapRouteOverlay => ({ id: quest.id, walked: [], ahead: questPoints(quest), style: 'faint', tint: badgeStyle[quest.theme].tint, seed: questSeed(quest) }),
    ),
    ...(selectedQuest
      ? [
          {
            id: selectedQuest.id,
            ...splitRoute(questPoints(selectedQuest), walkedSpotCount(selectedQuest, isSpotDone), null),
            style: 'ink',
            tint: 'ink',
            seed: questSeed(selectedQuest),
          } satisfies MapRouteOverlay,
        ]
      : []),
  ];

  const questPins: MapQuestPinItem[] = (selectedQuest?.spots ?? []).map((spot) => ({
    id: spot.id,
    questId: spot.questId,
    number: spot.number,
    tint: badgeStyle[selectedQuest?.theme ?? 'creek'].tint,
    isDone: isSpotDone(spot.id),
    state: selectedQuest ? pinState(spot, selectedQuest, isSpotDone) : 'ahead',
    photoUrl: spotPhoto(state.questPhotos, spot.id)?.url ?? null,
    position: toMapPoint(spot.coordinate),
    accessibilityLabel: `${selectedQuest?.title ?? ''}, spot ${spot.number}: ${spot.name}`,
  }));
  const selectedQuestSpot = questPins.some((p) => p.id === selectedId) && selectedId ? findSpot(state.quests, selectedId) : null;
  const questCard: MapQuestCardContent | null = selectedQuestSpot && !report ? questCardContent(selectedQuestSpot.quest, selectedQuestSpot.spot) : null;
  const questOffer: MapQuestOfferContent | null = selectedQuest && selectedId === null && !report ? questOfferContent(selectedQuest) : null;

  function questOfferContent(quest: Quest): MapQuestOfferContent {
    const progress = questProgress(quest, state.questPhotos);
    const badgeName = badgeFor(quest, state.badges)?.name ?? '';
    const isEarned = earnedBadge(quest.badgeId, state.earnedBadges) !== null;
    return {
      questId: quest.id,
      theme: quest.theme,
      isEarned,
      eyebrow: progress.done === 0 ? `New quest · ${badgeName} badge` : `${formatProgress(progress)} · ${badgeName} badge`,
      title: quest.title,
      summary: quest.summary,
      routeLine: formatRouteSummary(quest),
      primaryTitle: progress.done === 0 ? 'Start quest' : progress.done === progress.total ? 'See spots' : 'Keep going',
    };
  }

  /** Frames a quest's whole route above the card. */
  function cameraForQuest(quest: Quest): MapCamera {
    const art = fitArtCamera(quest.spots.map((s) => toArtPoint(s.coordinate)), QUEST_MAP_VIEWPORT, QUEST_FIT_INSETS, QUEST_FIT_MAX_ZOOM, UNDER_CARD);
    return cameraForArt(camera, art);
  }

  function questCardContent(quest: Quest, spot: QuestSpot): MapQuestCardContent {
    const photo = spotPhoto(state.questPhotos, spot.id);
    const away = formatDistance(distance(toMapPoint(spot.coordinate), user));
    const zone = zoneAt(toMapPoint(spot.coordinate), hazardZones);
    return {
      spotId: spot.id,
      eyebrow: `Quest · Spot ${spot.number} of ${quest.spots.length} · ${away}`,
      title: spot.name,
      prompt: spot.prompt,
      footnote: `${quest.title} · ${formatProgress(questProgress(quest, state.questPhotos))}`,
      theme: quest.theme,
      photoUrl: photo?.url ?? null,
      primaryTitle: photo ? 'Retake photo' : 'Add photo',
      // A watch with the spot inside a hazard area: don't send anyone there for a photo.
      isPrimaryEnabled: !blocksDirections(alertState, zone),
      alertNote: pinAlertNote(alertState, zone),
    };
  }

  const closeReport = () => {
    setReportStep('closed');
    setReportSelection([]);
    setReportNote('');
    setReportPhotos([]);
    setReportSpot(null);
    setReportPinId(null);
  };

  // "Find it" on a profile selects this species' nearest pin; a request on My Fawns opens its "Is it still there?" card. Then fly there.
  const { mapFocus } = state;
  useEffect(() => {
    if (!mapFocus) return;
    const questTarget = (): { id: string; position: MapPoint } | null => {
      if (mapFocus.kind !== 'quest') return null;
      const quest = state.quests.find((q) => q.id === mapFocus.questId);
      if (!quest) return null;
      setExtraQuestId(quest.id);
      setSelectedQuestId(quest.id);
      // No spot named: the nearest one still to photograph, or the first if they're all done.
      const spot = (mapFocus.spotId ? quest.spots.find((s) => s.id === mapFocus.spotId) : nextSpot(quest, state.questPhotos, user)) ?? quest.spots[0];
      return spot ? { id: spot.id, position: toMapPoint(spot.coordinate) } : null;
    };
    const target: { id: string; position: MapPoint } | null =
      mapFocus.kind === 'quest'
        ? questTarget()
        : mapFocus.kind === 'report'
        ? state.siteReports.find((r) => r.id === mapFocus.reportId) ?? null
        : pins
            .filter((p) => p.kingdom === mapFocus.kingdom && p.targetId === mapFocus.id)
            .reduce<MapPinItem | null>((best, pin) => (best === null || distance(pin.position, user) < distance(best.position, user) ? pin : best), null);
    if (target) {
      closeReport();
      setSelectedId(target.id);
      moveCamera(focused(camera, target.position), true);
      // Don't let the first GPS fix pull the camera away from the requested pin.
      hasCenteredOnFix.current = true;
    }
    dispatch({ type: 'clearMapFocus' });
    // Runs once per request; camera and user are read at that moment only.
  }, [mapFocus]);

  function subjectFor(pin: MapPinItem): SiteSubject {
    const name =
      pin.kingdom === 'plants'
        ? state.species.find((s) => s.id === pin.targetId)?.commonName
        : state.animals.find((a) => a.id === pin.targetId)?.commonName;
    return { kingdom: pin.kingdom, targetId: pin.targetId, sightingId: pin.id, name: name ?? pin.title };
  }

  function openRequestSummary(pin: MapPinItem): string | null {
    const r = openRequestFor(pin.id, state.siteReports);
    if (!r) return null;
    return `${formatRequestTitle(r.problems, r.note)} · ${r.reportedAgo === 'now' ? 'just now' : `${r.reportedAgo} ago`}`;
  }

  function issueContent(r: SiteReport): MapIssueContent {
    const isMine = r.reportedBy === state.user.handle;
    const when = r.reportedAgo === 'now' ? 'just now' : `${r.reportedAgo} ago`;
    const lastChecked = r.lastCheckedAgo && r.lastCheckedAgo !== 'now' ? ` · last checked ${r.lastCheckedAgo} ago` : '';
    return {
      reportId: r.id,
      eyebrow: `${isLikelyFixed(r) ? 'Likely fixed' : isMine ? 'Your request' : 'Maintenance'} · ${when}`,
      title: formatRequestTitle(r.problems, r.note),
      note: formatRequestNote(r.problems.length, r.note),
      subtitle: [r.subject?.name, formatSitePlace(r.place), formatDistance(distance(r.position, user))].filter(Boolean).join(' · '),
      footnote: `${isMine ? 'You' : `@${r.reportedBy}`} · ${formatSiteStatus(r.status)}`,
      photoUrl: r.photoUrls[0] ?? null,
      answer: r.myCheck,
      checksNote: r.myCheck ? checkThanks(r.myCheck) : `${formatChecks(r.stillThereCount, r.goneCount)}${lastChecked}`,
    };
  }

  function cardContent(pin: MapPinItem): MapCardContent | null {
    if (pin.kingdom === 'animals') return animalCardContent(pin);
    const species = state.species.find((s) => s.id === pin.targetId);
    const sighting = seedSightings.find((s) => s.id === pin.id);
    if (!species || !sighting) return null;
    const away = formatDistance(distance(pin.position, user));
    const photo = pin.kind === 'collected' ? heroPhoto(guideFor(pin.targetId), new Date()) : null;
    const lead = pin.kind === 'collected' ? formatCodexTag(species.number) : 'Not in your codex';
    return {
      pinId: pin.id,
      eyebrow: `${lead} · ${away}`,
      title: species.commonName,
      subtitle: species.scientificName,
      footnote: `@${sighting.spottedBy} · ${sighting.place} · ${sighting.spottedAgo}`,
      art: plantArt(species.glyph, 40),
      photoUrl: photo ? photoUrl(photo, 'small') : null,
      primaryTitle: 'View profile',
      openRequest: openRequestSummary(pin),
      ...directionsFor(pin),
    };
  }

  /** Directions stay off while the alert says not to go, or not to go there. */
  function directionsFor(pin: MapPinItem): Pick<MapCardContent, 'canGetDirections' | 'alertNote'> {
    const zone = zoneAt(pin.position, hazardZones);
    return { canGetDirections: !blocksDirections(alertState, zone), alertNote: pinAlertNote(alertState, zone) };
  }

  function animalCardContent(pin: MapPinItem): MapCardContent | null {
    const animal = state.animals.find((a) => a.id === pin.targetId);
    const sighting = seedAnimalSightings.find((s) => s.id === pin.id);
    if (!animal || !sighting) return null;
    const away = formatDistance(distance(pin.position, user));
    const isCollected = pin.kind === 'collected';
    const lead = isCollected ? formatCodexTag(animal.number) : 'Not in your codex';
    return {
      pinId: pin.id,
      eyebrow: `${lead} · ${away}`,
      title: animal.commonName,
      subtitle: animal.scientificName,
      footnote: `@${sighting.spottedBy} · ${sighting.place} · ${sighting.spottedAgo}`,
      art: isCollected ? { name: pin.art, scale: fitScale(pin.art, 40) } : null,
      photoUrl: coverableAnimalPhotos(animal.id)[0]?.smallUrl ?? null,
      primaryTitle: 'View profile',
      openRequest: openRequestSummary(pin),
      ...directionsFor(pin),
    };
  }

  return {
    state: {
      title: 'Map',
      alert: alertBanner(alertState),
      hazardAreas,
      hazardLabels,
      camera,
      isCameraAnimated,
      user,
      pins: grouping.singles,
      clusters,
      showsPinTitles: camera.distance < TITLE_DISTANCE,
      selectedId,
      // The report card takes the bottom of the map while it is open.
      card: selectedPin && !report ? cardContent(selectedPin) : null,
      /** The quests layer chip. */
      showsQuests,
      showsPlants: shownKingdoms.includes('plants'),
      showsAnimals: shownKingdoms.includes('animals'),
      showsMaintenance,
      questBadgePins,
      questRoutes,
      questPins,
      questCard,
      questOffer,
      report,
      issue,
      reportPins,
      /** The pinned spot while the report card is up, so it stays visible after placing. */
      reportSpotPin: reportStep === 'choosing' ? reportSpot : null,
      /** A fixed pin in the middle of the map while the student moves the map to the spot. */
      showsPlacementPin: reportStep === 'placing',
      /** The primary action on the map whenever no card is up. */
      showsReportButton: !report && !selectedPin && !selectedReport && !selectedQuestSpot && !questOffer,
    },
    actions: {
      openCamera: () => dispatch({ type: 'presentCamera' }),
      /** Continuous updates from map gestures. */
      setCamera: (next: MapCamera) => moveCamera(next, false),
      zoomIn: () => moveCamera(zoomed(camera, 'in'), true),
      zoomOut: () => moveCamera(zoomed(camera, 'out'), true),
      selectPin: (id: string) => {
        const pin = pins.find((p) => p.id === id);
        if (!pin) return;
        closeReport();
        setSelectedId(id);
        moveCamera(focused(camera, pin.position), true);
      },
      selectQuestSpot: (id: string) => {
        const pin = questPins.find((p) => p.id === id);
        if (!pin) return;
        closeReport();
        setSelectedQuestId(pin.questId);
        setSelectedId(id);
        moveCamera(focused(camera, pin.position), true);
      },
      /** Picks a quest from the layer: its route in ink, framed above its card. */
      selectQuest: (questId: string) => {
        const quest = state.quests.find((q) => q.id === questId);
        if (!quest) return;
        closeReport();
        setSelectedId(null);
        setSelectedQuestId(quest.id);
        moveCamera(cameraForQuest(quest), true);
      },
      /** Shows or hides every quest on offer. The picked quest stays. */
      toggleQuests: () => setShowsQuests((shows) => !shows),
      /** Shows or hides maintenance requests; hiding them closes an open request's card. */
      toggleMaintenance: () => {
        setShowsMaintenance(!showsMaintenance);
        if (showsMaintenance && selectedReport) setSelectedId(null);
      },
      /** Shows or hides the plant or animal pins; hiding the kind that's selected closes its card. */
      toggleKingdom: (kingdom: Kingdom) => {
        const isShown = shownKingdoms.includes(kingdom);
        setShownKingdoms(isShown ? shownKingdoms.filter((k) => k !== kingdom) : [...shownKingdoms, kingdom]);
        if (isShown && selectedPin?.kingdom === kingdom) setSelectedId(null);
      },
      /** "Start quest" / "Keep going": the next spot along the route, with its camera button. */
      continueSelectedQuest: () => {
        if (!selectedQuest) return;
        const spot = nextRouteSpot(selectedQuest, isSpotDone) ?? selectedQuest.spots[0];
        if (spot) setSelectedId(spot.id);
      },
      openSelectedQuestDetails: () => {
        if (selectedQuest) dispatch({ type: 'push', route: makeQuestDetailRoute(selectedQuest.id) });
      },
      /** The camera, for the selected quest spot. */
      photographQuestSpot: () => {
        if (!selectedQuestSpot || !questCard?.isPrimaryEnabled) return;
        dispatch({ type: 'presentCamera', questSpot: { questId: selectedQuestSpot.quest.id, spotId: selectedQuestSpot.spot.id } });
      },
      openSelectedQuest: () => {
        if (selectedQuestSpot) dispatch({ type: 'push', route: makeQuestDetailRoute(selectedQuestSpot.quest.id) });
      },
      /** Opens the "Is it still there?" card for a maintenance request. */
      selectReportPin: (id: string) => {
        const r = state.siteReports.find((x) => x.id === id);
        if (!r) return;
        closeReport();
        setSelectedId(id);
        moveCamera(focused(camera, r.position), true);
      },
      /** NATIVE: send the answer to the backend so the grounds team sees it — see NATIVE_TODO.md. */
      answerIssue: (answer: SiteCheckAnswer) => {
        if (selectedReport) dispatch({ type: 'checkSite', reportId: selectedReport.id, answer });
      },
      /** Zooms in on a cluster until its pins come apart. Swift: `MKMapView.showAnnotations(cluster.memberAnnotations)`. */
      openCluster: (id: string) => {
        const cluster = grouping.clusters.find((c) => c.id === id);
        if (!cluster) return;
        setSelectedId(null);
        closeReport();
        moveCamera(clampCamera({ ...camera, center: cluster.position, distance: expansionDistance(cluster, camera.distance) }), true);
      },
      /** Tapping an empty spot on the map dismisses whichever card is up. */
      clearSelection: () => {
        // Placing is dragging the map; a stray tap shouldn't throw the report away.
        if (reportStep === 'placing') return;
        // One tap puts down a tapped pin; with nothing tapped, it lets go of the picked quest.
        if (selectedId === null && reportStep === 'closed') setSelectedQuestId(null);
        setSelectedId(null);
        closeReport();
      },
      /** Opens the report card for where the user is standing. */
      startReport: () => {
        setSelectedId(null);
        setReportSelection([]);
        setReportNote('');
        setReportPhotos([]);
        setReportSpot(null);
        setReportStep('choosing');
        moveCamera(focused(camera, user), true);
      },
      /** Opens the request form about the selected plant or animal, at its pin. The pin stays selected so Cancel goes back to its card. */
      requestMaintenanceForSelection: () => {
        if (!selectedPin) return;
        setReportSelection([]);
        setReportNote('');
        setReportPhotos([]);
        setReportSpot(null);
        setReportPinId(selectedPin.id);
        setReportStep('choosing');
        moveCamera(focused(camera, selectedPin.position), true);
      },
      /** "Still there?" on a pin's card: opens the check for its open request. */
      viewOpenRequest: () => {
        if (!selectedPin) return;
        const r = openRequestFor(selectedPin.id, state.siteReports);
        if (r) setSelectedId(r.id);
      },
      /** Shows the fixed pin over the current spot; the student moves the map under it. */
      changeReportSpot: () => {
        setReportStep('placing');
        moveCamera(focused(camera, reportSpot ?? user), true);
      },
      /** Keeps the spot under the pin and goes back to the report. */
      confirmReportSpot: () => {
        setReportSpot(camera.center);
        setReportStep('choosing');
      },
      /** Leaves placing without moving the spot. */
      cancelReportSpot: () => {
        setReportStep('choosing');
        moveCamera(focused(camera, reportSpot ?? user), true);
      },
      /** Back to where the student is standing. */
      useMyLocationForReport: () => {
        setReportSpot(null);
        setReportStep('choosing');
        moveCamera(focused(camera, user), true);
      },
      toggleReportProblem: (id: SiteProblem) => setReportSelection((selected) => toggledProblem(selected, id)),
      /** The request in the student's own words, as well as or instead of the problem chips. */
      setReportNote: (text: string) => setReportNote(text.slice(0, MAX_REQUEST_NOTE_LENGTH)),
      /** Photos picked from the library or taken with the camera. NATIVE: `PhotosPicker` — see NATIVE_TODO.md. */
      addReportPhotos: (urls: string[]) => setReportPhotos((current) => addedPhotos(current, urls)),
      removeReportPhoto: (index: number) => setReportPhotos((current) => current.filter((_, i) => i !== index)),
      /** NATIVE: upload to the backend, which files a Facilities work request — see NATIVE_TODO.md. */
      sendReport: () => {
        if (!canSendRequest(reportSelection.length, reportNote)) return;
        const id = `site-${state.siteReports.length + 1}`;
        const source = reportSubject ? 'subject' : reportSpot ? 'pinned' : location.status === 'live' ? 'gps' : 'demoSpot';
        dispatch({ type: 'reportSite', report: makeSiteReport(id, reportSelection, reportNote, reportPosition, reportPlace, source, reportPhotos, state.user.handle, reportSubject) });
        setReportStep('sent');
      },
      closeReport,
      /** NATIVE: walking route via `MKDirections` — the prototype flies the camera to the spot. */
      showDirections: () => {
        if (!selectedPin || blocksDirections(alertState, zoneAt(selectedPin.position, hazardZones))) return;
        moveCamera(focused(camera, selectedPin.position), true);
      },
      openDetails: () => {
        if (!selectedPin) return;
        if (selectedPin.kingdom === 'plants') {
          dispatch({ type: 'push', route: makePlantDetailRoute(selectedPin.targetId) });
        } else {
          dispatch({ type: 'push', route: makeAnimalDetailRoute(selectedPin.targetId) });
        }
      },
    },
  };
}
