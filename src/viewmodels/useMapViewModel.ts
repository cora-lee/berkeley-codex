import { useEffect, useMemo, useRef, useState } from 'react';
import { buildingLabels } from '../logic/campusLabels';
import { useAppStore } from './AppStore';
import { makeAnimalDetailRoute, makePlantDetailRoute, makeQuestDetailRoute } from './useRootViewModel';
import type { Quest, QuestSpot, QuestTheme } from '../models/Quest';
import { badgeStyle } from '../ui/badgeStyles';
import { findSpot, formatProgress, nextSpot, offeredQuests, questProgress, spotPhoto } from '../logic/quests';
import { campusSeason } from '../logic/seasonality';
import { calendarDay } from '../logic/demoTimeline';
import type { CampusMapStyle, CampusModel, CampusModelState, CampusRaster, LocationState, MapCamera, MapPoint } from '../models/CampusMap';
import type { Kingdom } from '../models/Animal';
import type { AssetName } from '../ui/assets';
import { assets } from '../ui/assets';
import type { ColorToken } from '../ui/tokens';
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
  isFlatMapStyle,
  mapStyleNames,
  nextMapStyle,
  usesCampusRaster,
  zoomed,
} from '../logic/campusMap';
import { RASTER_CELL_SIZE, rasterizeCampus } from '../logic/campusRaster';
import { locationLabel, toMapPoint, watchLocation } from '../logic/location';
import { formatCodexTag } from '../logic/codex';
import { guideFor, heroPhoto, photoUrl } from '../logic/plantGuide';
import { DEMO_USER_COORDINATE, seedSightings } from '../logic/sampleData';
import {
  addedPhotos,
  checkThanks,
  formatChecks,
  formatPhotoCount,
  formatProblems,
  formatSiteReference,
  formatSitePlace,
  formatSiteStatus,
  isLikelyFixed,
  makeSiteReport,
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
  /** Someone asked for maintenance on this plant or animal and it isn't fixed yet. */
  hasOpenRequest: boolean;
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
  subtitle: string;
  footnote: string;
  photoUrl: string | null;
  answer: SiteCheckAnswer | null;
  checksNote: string;
}

/** A quest spot on the map. Swift: `struct MapQuestPin: Identifiable`. */
export interface MapQuestPinItem {
  id: string;
  questId: string;
  number: number;
  tint: ColorToken;
  isDone: boolean;
  position: MapPoint;
  accessibilityLabel: string;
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

  const [camera, setCamera] = useState<MapCamera>(() => initialCamera(demoPosition));
  const [isCameraAnimated, setCameraAnimated] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const hasCenteredOnFix = useRef(false);
  // EXPLORATION: which pixel-style map is showing. Remove once a style is chosen.
  const [mapStyle, setMapStyle] = useState<CampusMapStyle>('realistic');
  const [reportStep, setReportStep] = useState<SiteReportStep>('closed');
  const [reportPhotos, setReportPhotos] = useState<string[]>([]);
  const [reportSelection, setReportSelection] = useState<SiteProblem[]>([]);
  /** A spot the student pinned by hand, or null to report where they are standing. */
  const [reportSpot, setReportSpot] = useState<MapPoint | null>(null);
  /** The plant or animal pin the request is about, or null for a request about a spot. */
  const [reportPinId, setReportPinId] = useState<string | null>(null);

  const moveCamera = (next: MapCamera, animated: boolean) => {
    setCameraAnimated(animated);
    setCamera(next);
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
          hasOpenRequest: openRequestFor(sighting.id, state.siteReports) !== null,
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
          hasOpenRequest: openRequestFor(sighting.id, state.siteReports) !== null,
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

  // The grid is built once per model, the first time a style needs it. Swift: a lazily computed property.
  const needsRaster = usesCampusRaster(mapStyle);
  const [raster, setRaster] = useState<CampusRaster | null>(null);
  useEffect(() => {
    if (needsRaster && !raster && modelState.status === 'ready') setRaster(rasterizeCampus(modelState.model, RASTER_CELL_SIZE));
  }, [needsRaster, raster, modelState]);

  const labels = useMemo(() => (modelState.status === 'ready' ? buildingLabels(modelState.model) : []), [modelState]);

  // The map opens with nothing selected; a card shows only for a tapped pin.
  const selectedPin = pins.find((p) => p.id === selectedId) ?? null;

  // Pins that would pile up at this zoom merge into numbered bubbles. The selected pin always stands alone.
  const radius = clusterRadius(camera.distance);
  const shownPins = useMemo(
    () => (hidesMysteryPins ? pins.filter((p) => p.kind !== 'mystery' || p.id === selectedId) : pins),
    [pins, hidesMysteryPins, selectedId],
  );
  const grouping = useMemo(
    () => clusterPins(shownPins, radius, new Set(selectedId ? [selectedId] : [])),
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
              ? 'Move the map to put the pin on the spot'
              : reportSubject
                ? `${formatSitePlace(reportPlace)} · ${formatDistance(distance(reportPosition, user))}`
                : reportSpot
                  ? 'Pinned on the map'
                  : locationLabel(location),
          isSpotPinned,
          canChangeSpot: reportSubject === null,
          problems: problemsFor(subjectPin?.kingdom ?? null).map((p) => ({ ...p, isSelected: reportSelection.includes(p.id) })),
          recipient: CARE_RECIPIENT,
          canSend: reportSelection.length > 0,
          photoUrls: reportPhotos,
          canAddPhoto: reportPhotos.length < MAX_SITE_REPORT_PHOTOS,
          sentSummary: lastReport
            ? [formatSiteReference(state.siteReports.length), formatProblems(lastReport.problems), lastReport.place, formatPhotoCount(lastReport.photoUrls.length)]
                .filter(Boolean)
                .join(' · ')
            : '',
        };
  // Requests about a plant or animal badge that pin instead of getting their own.
  const reportPins: MapReportPinItem[] = state.siteReports.filter((r) => r.subject === null).map((r) => ({
    id: r.id,
    label: `${isLikelyFixed(r) ? 'Likely fixed' : 'Maintenance request'}: ${formatProblems(r.problems)}`,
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
  const questPins: MapQuestPinItem[] = mapQuests.flatMap((quest) =>
    quest.spots.map((spot) => ({
      id: spot.id,
      questId: quest.id,
      number: spot.number,
      tint: badgeStyle[quest.theme].tint,
      isDone: spotPhoto(state.questPhotos, spot.id) !== null,
      position: toMapPoint(spot.coordinate),
      accessibilityLabel: `${quest.title}, spot ${spot.number}: ${spot.name}`,
    })),
  );
  const selectedQuestSpot = questPins.some((p) => p.id === selectedId) && selectedId ? findSpot(state.quests, selectedId) : null;
  const questCard: MapQuestCardContent | null = selectedQuestSpot && !report ? questCardContent(selectedQuestSpot.quest, selectedQuestSpot.spot) : null;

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
    return `${formatProblems(r.problems)} · ${r.reportedAgo === 'now' ? 'just now' : `${r.reportedAgo} ago`}`;
  }

  function issueContent(r: SiteReport): MapIssueContent {
    const isMine = r.reportedBy === state.user.handle;
    const when = r.reportedAgo === 'now' ? 'just now' : `${r.reportedAgo} ago`;
    const lastChecked = r.lastCheckedAgo && r.lastCheckedAgo !== 'now' ? ` · last checked ${r.lastCheckedAgo} ago` : '';
    return {
      reportId: r.id,
      eyebrow: `${isLikelyFixed(r) ? 'Likely fixed' : isMine ? 'Your request' : 'Maintenance'} · ${when}`,
      title: formatProblems(r.problems),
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
      modelState,
      mapStyle,
      mapStyleLabel: `Style · ${mapStyleNames[mapStyle]}`,
      raster,
      labels,
      camera,
      isCameraAnimated,
      user,
      pins: grouping.singles,
      clusters,
      showsPinTitles: camera.distance < TITLE_DISTANCE,
      selectedId,
      // The report card takes the bottom of the map while it is open.
      card: selectedPin && !report ? cardContent(selectedPin) : null,
      questPins,
      questCard,
      report,
      issue,
      reportPins,
      /** The pinned spot while the report card is up, so it stays visible after placing. */
      reportSpotPin: reportStep === 'choosing' ? reportSpot : null,
      /** A fixed pin in the middle of the map while the student moves the map to the spot. */
      showsPlacementPin: reportStep === 'placing',
      /** The primary action on the map whenever no card is up. */
      showsReportButton: !report && !selectedPin && !selectedReport && !selectedQuestSpot,
    },
    actions: {
      openCamera: () => dispatch({ type: 'presentCamera' }),
      /** EXPLORATION: step through the map styles. Flat styles look straight down. */
      cycleMapStyle: () => {
        const next = nextMapStyle(mapStyle);
        setMapStyle(next);
        if (isFlatMapStyle(next) !== isFlatMapStyle(mapStyle)) moveCamera({ ...camera, heading: isFlatMapStyle(next) ? 0 : 20 }, true);
      },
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
        setSelectedId(id);
        moveCamera(focused(camera, pin.position), true);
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
        setSelectedId(null);
        closeReport();
      },
      /** Opens the report card for where the user is standing. */
      startReport: () => {
        setSelectedId(null);
        setReportSelection([]);
        setReportPhotos([]);
        setReportSpot(null);
        setReportStep('choosing');
        moveCamera(focused(camera, user), true);
      },
      /** Opens the request form about the selected plant or animal, at its pin. The pin stays selected so Cancel goes back to its card. */
      requestMaintenanceForSelection: () => {
        if (!selectedPin) return;
        setReportSelection([]);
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
      /** Photos picked from the library or taken with the camera. NATIVE: `PhotosPicker` — see NATIVE_TODO.md. */
      addReportPhotos: (urls: string[]) => setReportPhotos((current) => addedPhotos(current, urls)),
      removeReportPhoto: (index: number) => setReportPhotos((current) => current.filter((_, i) => i !== index)),
      /** NATIVE: upload to the backend, which files a Facilities work request — see NATIVE_TODO.md. */
      sendReport: () => {
        if (reportSelection.length === 0) return;
        const id = `site-${state.siteReports.length + 1}`;
        const source = reportSubject ? 'subject' : reportSpot ? 'pinned' : location.status === 'live' ? 'gps' : 'demoSpot';
        dispatch({ type: 'reportSite', report: makeSiteReport(id, reportSelection, reportPosition, reportPlace, source, reportPhotos, state.user.handle, reportSubject) });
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
