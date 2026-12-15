// EXPLORATION (quests on the map). Drives every quest-map concept on the explorations page from one selected quest
// and a simulated amount of progress, so the concepts can be compared on the same state.

import { useState } from 'react';
import type { Badge, Quest, QuestTheme } from '../models/Quest';
import type { ArtCamera, ArtCircle, ArtPoint, QuestPinState, ViewportInsets, ViewportSize } from '../models/IllustratedMap';
import { metrics, type ColorToken, type MetricToken } from '../ui/tokens';
import { badgeStyle } from '../ui/badgeStyles';
import { seedBadges, seedQuestPhotos, seedQuests } from '../logic/questData';
import { badgeFor, formatProgress, formatTrailEnd } from '../logic/quests';
import { artFraction, centroid, fitCamera, focusCamera, toArtPoint, uniformInsets } from '../logic/illustratedMap';
import {
  arrivalCircle,
  fogClearings,
  fogHint,
  formatAway,
  formatRouteSummary,
  nextRouteSpot,
  pinState,
  simulatedPosition,
  splitRoute,
} from '../logic/questMap';

/** Fractions of the art's width and height, for `Positioned`. */
type ArtFraction = { x: number; y: number };

/** One spot on a route. Swift: `struct QuestMapSpot: Identifiable`. */
export interface QuestMapSpot {
  id: string;
  number: number;
  name: string;
  prompt: string;
  place: string;
  position: ArtFraction;
  state: QuestPinState;
  photoUrl: string | null;
  accessibilityLabel: string;
}

/** A quest drawn on the map. Swift: `struct QuestMapRoute: Identifiable`. */
export interface QuestMapRoute {
  id: string;
  title: string;
  theme: QuestTheme;
  /** The badge colour. */
  tint: ColorToken;
  /** Varies how the route meanders, per quest. */
  seed: number;
  spots: QuestMapSpot[];
  walked: ArtPoint[];
  ahead: ArtPoint[];
  /** Where its badge pin stands: the middle of its route, which keeps five quests' pins apart better than their starts. */
  center: ArtFraction;
  /** Under its badge pin, e.g. "creek walk · 2/4". */
  caption: string;
  isEarned: boolean;
  accessibilityLabel: string;
}

/** Props for the next-stop card (`QuestSpotCard`). */
export interface QuestNextCardState {
  eyebrow: string;
  title: string;
  prompt: string;
  footnote: string;
  photoUrl: string | null;
  primaryTitle: string;
}

export interface QuestOfferCardState {
  isEarned: boolean;
  eyebrow: string;
  title: string;
  summary: string;
  routeLine: string;
  primaryTitle: string;
}

export interface QuestArrivalState {
  ring: ArtCircle;
  you: ArtFraction;
  /** The route split where you stand inside the circle. */
  walked: ArtPoint[];
  ahead: ArtPoint[];
  eyebrow: string;
  title: string;
  prompt: string;
  footnote: string;
}

/** A spot row on the quest page concepts. Matches `QuestSpotRow`'s props. */
export interface QuestPageRow {
  id: string;
  number: number;
  name: string;
  prompt: string;
  detail: string;
  photoUrl: string | null;
}

const size = (width: MetricToken, height: MetricToken): ViewportSize => ({ width: metrics[width], height: metrics[height] });

/**
 * The map views these cameras frame. NATIVE: the view would report its size (`GeometryReader` / `onGeometryChange`)
 * and the view model frame from that; the prototype's views are fixed-size, so it reads the same tokens they use.
 */
const VIEWPORTS = {
  map: size('questMapWidth', 'questMapHeight'),
  mini: size('questMapWidth', 'questMiniMapHeight'),
  hero: size('questMapWidth', 'questMapHeroHeight'),
};

/** Room around a framed route: clear of the floating card at the bottom and of the map's edges. */
const ROUTE_INSETS: ViewportInsets = { top: 48, bottom: metrics.questMapCardClearance + 12, leading: 36, trailing: 36 };
/** The card covers the bottom of the map, so the painting may run out under it. */
const UNDER_CARD: ViewportInsets = { top: 0, bottom: metrics.questMapCardClearance, leading: 0, trailing: 0 };
const UNDER_ARRIVAL_CARD: ViewportInsets = { top: 0, bottom: metrics.questArrivalCardClearance, leading: 0, trailing: 0 };
const ARRIVAL_INSETS: ViewportInsets = { top: 24, bottom: metrics.questArrivalCardClearance, leading: 24, trailing: 24 };
/** How close the map may zoom: past this the painting's brushwork goes soft. */
const MAX_ZOOM = { route: 1.5, arrival: 1.6, mini: 1.1, hero: 1.3 } as const;

/** PROTOTYPE ONLY: the student's photos for done spots, borrowed from the seed photos in turn. */
function standInPhoto(index: number): string {
  return seedQuestPhotos[index % seedQuestPhotos.length]?.url ?? '';
}

function buildRoute(quest: Quest, badge: Badge | null, doneCount: number, you: ArtPoint | null, seed: number): QuestMapRoute {
  const doneIds = new Set(quest.spots.slice(0, doneCount).map((s) => s.id));
  const isDone = (id: string) => doneIds.has(id);
  const points = quest.spots.map((s) => toArtPoint(s.coordinate));
  const { walked, ahead } = splitRoute(points, doneCount, you);
  const total = quest.spots.length;
  return {
    id: quest.id,
    title: quest.title,
    theme: quest.theme,
    tint: badgeStyle[quest.theme].tint,
    seed,
    spots: quest.spots.map((spot, i) => {
      const state = pinState(spot, quest, isDone);
      return {
        id: spot.id,
        number: spot.number,
        name: spot.name,
        prompt: spot.prompt,
        place: spot.place,
        position: artFraction(points[i] ?? centroid(points)),
        state,
        photoUrl: state === 'done' ? standInPhoto(seed * 3 + i) : null,
        accessibilityLabel: `Spot ${spot.number}, ${spot.name}${state === 'done' ? ', photographed' : state === 'next' ? ', next' : ''}`,
      };
    }),
    walked,
    ahead,
    center: artFraction(centroid(points)),
    caption: `${quest.shortTitle.toLowerCase()} · ${doneCount}/${total}`,
    isEarned: total > 0 && doneCount >= total,
    accessibilityLabel: `${quest.title}. ${formatProgress({ done: doneCount, total })}. ${badge ? `${badge.name} badge.` : ''}`,
  };
}

/** Swift: `@Observable final class QuestMapExplorationViewModel`. */
export function useQuestMapExplorationViewModel() {
  const [questId, setQuestId] = useState<string>('quest-creek');
  const [doneCount, setDoneCount] = useState(2);

  const quest = seedQuests.find((q) => q.id === questId) ?? seedQuests[0]!;
  const badge = badgeFor(quest, seedBadges);
  const badgeName = badge?.name ?? '';
  const total = quest.spots.length;
  const done = Math.min(doneCount, total);
  const progress = { done, total };
  const isDone = (id: string) => quest.spots.slice(0, done).some((s) => s.id === id);
  const next = nextRouteSpot(quest, isDone);

  const youCoordinate = simulatedPosition(quest, done);
  const youArt = next ? toArtPoint(youCoordinate) : null;
  const seedOf = (id: string) => seedQuests.findIndex((q) => q.id === id);
  const route = buildRoute(quest, badge, done, youArt, seedOf(quest.id));
  // Other quests, as they'd stand for someone who hasn't started them.
  const allRoutes = seedQuests.map((q) => (q.id === quest.id ? route : buildRoute(q, badgeFor(q, seedBadges), 0, null, seedOf(q.id))));

  const routePoints = quest.spots.map((s) => toArtPoint(s.coordinate));
  const framed = youArt ? [...routePoints, youArt] : routePoints;
  const allPoints = seedQuests.flatMap((q) => q.spots.map((s) => toArtPoint(s.coordinate)));
  const routeCenters = seedQuests.map((q) => centroid(q.spots.map((s) => toArtPoint(s.coordinate))));

  const arrivalRing = next ? arrivalCircle(next) : null;
  // Inside the circle, just short of the spot itself.
  const arrivalYou = arrivalRing ? { x: arrivalRing.center.x - arrivalRing.radius * 0.35, y: arrivalRing.center.y + arrivalRing.radius * 0.3 } : null;

  const cameras: Record<'offers' | 'campus' | 'route' | 'arrival' | 'mini' | 'hero', ArtCamera> = {
    // Every quest's pin, and the picked one's whole route.
    offers: fitCamera([...routeCenters, ...routePoints], VIEWPORTS.map, { ...ROUTE_INSETS, top: 64 }, MAX_ZOOM.route, UNDER_CARD),
    campus: fitCamera(allPoints, VIEWPORTS.map, { ...ROUTE_INSETS, top: 40, leading: 28, trailing: 28 }, MAX_ZOOM.route, UNDER_CARD),
    route: fitCamera(framed, VIEWPORTS.map, ROUTE_INSETS, MAX_ZOOM.route, UNDER_CARD),
    arrival: next
      ? focusCamera(toArtPoint(next.coordinate), MAX_ZOOM.arrival, VIEWPORTS.map, ARRIVAL_INSETS, UNDER_ARRIVAL_CARD)
      : fitCamera(routePoints, VIEWPORTS.map, ROUTE_INSETS, MAX_ZOOM.route, UNDER_CARD),
    mini: fitCamera(routePoints, VIEWPORTS.mini, uniformInsets(18), MAX_ZOOM.mini),
    hero: fitCamera(routePoints, VIEWPORTS.hero, { top: 32, bottom: 32, leading: 44, trailing: 44 }, MAX_ZOOM.hero),
  };

  const lastPhoto = [...route.spots].reverse().find((s) => s.photoUrl)?.photoUrl ?? null;
  const nextCard: QuestNextCardState = next
    ? {
        eyebrow: `Next · stop ${next.number} of ${total} · ${formatAway(youCoordinate, next.coordinate)}`,
        title: next.name,
        prompt: next.prompt,
        footnote: `${quest.title} · ${formatProgress(progress)}`,
        photoUrl: null,
        primaryTitle: 'Add photo',
      }
    : {
        eyebrow: 'Quest complete',
        title: `${badgeName} badge`,
        prompt: badge?.citation ?? '',
        footnote: `${quest.title} · ${formatProgress(progress)}`,
        photoUrl: lastPhoto,
        primaryTitle: 'View badge',
      };

  const offerCard: QuestOfferCardState = {
    isEarned: route.isEarned,
    eyebrow: done === 0 ? `New quest · ${badgeName} badge` : `${formatProgress(progress)} · ${badgeName} badge`,
    title: quest.title,
    summary: quest.summary,
    routeLine: formatRouteSummary(quest),
    primaryTitle: done === 0 ? 'Start quest' : route.isEarned ? 'View badge' : 'Keep going',
  };

  const left = total - done - 1;
  const arrival: QuestArrivalState | null =
    next && arrivalRing && arrivalYou
      ? {
          ring: arrivalRing,
          you: artFraction(arrivalYou),
          ...splitRoute(routePoints, done, arrivalYou),
          eyebrow: `You're here · stop ${next.number} of ${total}`,
          title: next.name,
          prompt: next.prompt,
          footnote: left === 0 ? `The last one: photograph it to earn the ${badgeName} badge.` : `${left} more after this for the ${badgeName} badge.`,
        }
      : null;

  const pageRows: QuestPageRow[] = route.spots.map((spot) => ({
    id: spot.id,
    number: spot.number,
    name: spot.name,
    prompt: spot.prompt,
    detail: spot.place,
    photoUrl: spot.photoUrl,
  }));

  return {
    state: {
      questOptions: seedQuests.map((q) => ({ value: q.id, label: q.shortTitle.toUpperCase() })),
      progressOptions: Array.from({ length: total + 1 }, (_, n) => ({ value: String(n), label: n === total ? `${n} · DONE` : String(n) })),
      questId: quest.id,
      doneCount: done,
      route,
      /** The picked route's spots in order, for drawing it whole (the faint route on the offers map). */
      routePoints,
      allRoutes,
      you: youArt ? artFraction(youArt) : null,
      cameras,
      nextCard,
      offerCard,
      fog: { clearings: fogClearings(quest.spots.slice(0, done)), hint: next ? fogHint(next) : null },
      arrival,
      page: {
        title: quest.title,
        summary: quest.summary,
        progressLine: formatProgress(progress),
        routeLine: formatRouteSummary(quest),
        trailEndLine: formatTrailEnd(progress, badgeName, route.isEarned),
        rows: pageRows,
      },
    },
    actions: {
      selectQuest: (id: string) => {
        setQuestId(id);
        const picked = seedQuests.find((q) => q.id === id);
        if (picked) setDoneCount((n) => Math.min(n, picked.spots.length));
      },
      setDoneCount: (n: number) => setDoneCount(Math.max(0, Math.min(n, total))),
    },
  };
}
