import { useAppStore } from './AppStore';
import type { CampusConditions, DayPhase, OutNowItem, Seasonality, SkyCondition, TodaySky } from '../models/Seasonality';
import type { CodexGridItem } from '../ui/components/CodexGrid';
import type { OutNowCircleData } from '../ui/components/OutNowCircle';
import type { OutNowTileData } from '../ui/components/OutNowTileRow';
import type { OutNowListRowData } from '../ui/components/OutNowListRow';
import type { SeasonLegendItem } from '../ui/components/SeasonCalendarCard';
import type { SeasonStripCellData } from '../ui/components/SeasonStrip';
import {
  campusSeason,
  currentWindow,
  formatConditions,
  formatSeasonEyebrow,
  formatTemperature,
  skyLabel,
  formatSeasonLine,
  isAllYear,
  isNotablePhase,
  monthLong,
  monthOf,
  outNowCaption,
  phaseLabel,
  rankOutNow,
  seasonStatusLine,
  seasonStrip,
  windowBounds,
  windowStatus,
  boostFor,
  boostLabel,
  type OutNowCandidate,
} from '../logic/seasonality';
import { animalSeasonality, demoConditions, plantSeasonality } from '../logic/seasonalityData';
import { todayHeadline } from '../logic/todayHeadline';
import { formatCodexNumber } from '../logic/codex';
import { guideFor, heroPhoto, photoUrl } from '../logic/plantGuide';
import { coverableAnimalPhotos } from '../logic/animalPhotoData';
import { assets } from '../ui/assets';
import { stitchAnimal, stitchPlant, type GlyphArt } from '../ui/glyphs';
import { metrics } from '../ui/tokens';

const OUT_NOW_LIMIT = 10;
/** Rows shown on the list-style today card before "See all". */
const OUT_NOW_ROW_LIMIT = 3;
/** Size of the stitch art inside an out-now list thumbnail when there is no photo. */
const ROW_ART_WIDTH = metrics.outNowRowThumb - 12;
/** Size of the stitch art inside an out-now circle when there is no photo. */
const CIRCLE_ART_WIDTH = metrics.outNowCircle - 22;

/** Swift: `struct SeasonCalendarState`. */
export interface SeasonCalendarState {
  id: string;
  title: string;
  subtitle: string;
  /** What the profile shows today: the free-text Blooms value for plants, null for animals (they have none). */
  currentBlooms: string | null;
  family: string | null;
  status: string;
  detail: string;
  cells: SeasonStripCellData[];
  legend: SeasonLegendItem[];
}

/** One weather combo and the headline it gets. Swift: `struct HeadlineGridRow: Identifiable`. */
export interface HeadlineGridRow {
  id: string;
  dayPhase: DayPhase;
  /** e.g. "54° and drizzling". */
  conditions: string;
  /** "Rained last night", "Dry for a week", or empty while it is raining. */
  rainNote: string;
  scenarioId: string;
  text: string;
}

const GRID_PHASES: DayPhase[] = ['dawn', 'day', 'dusk', 'night'];
const GRID_SKIES: SkyCondition[] = ['clear', 'cloudy', 'fog', 'drizzle', 'rain'];

/** Swift: `struct SeasonalNearestCard`. */
export interface SeasonalNearestCard {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  footnote: string;
  photoUrl: string | null;
  art: GlyphArt | null;
}

function fitted(name: GlyphArt['name'], width: number): GlyphArt {
  return { name, scale: width / assets[name].width };
}

/**
 * EXPLORATION: what is in season and how today's weather changes it, for every surface that could show it
 * (feed header, profile calendar, codex nudge, map card). Swift: `@Observable final class SeasonalityModel`,
 * fed by WeatherKit and the bundled seasonality data.
 */
export function useSeasonalityViewModel(conditions: CampusConditions, focusId: string | null) {
  const { state } = useAppStore();
  const month = monthOf(conditions.date);
  const date = new Date(`${conditions.date}T12:00:00`);

  const species = new Map(state.species.map((s) => [s.id, s]));
  const animals = new Map(state.animals.map((a) => [a.id, a]));
  const collectedPlants = new Set(state.codex.filter((e) => e.status === 'collected').map((e) => e.speciesId));
  const collectedAnimals = new Set(state.animalCodex.filter((e) => e.status === 'collected').map((e) => e.animalId));
  const allSeasonality: Seasonality[] = [...plantSeasonality, ...animalSeasonality];

  const nameOf = (id: string) => species.get(id)?.commonName ?? animals.get(id)?.commonName ?? '';
  const scientificNameOf = (id: string) => species.get(id)?.scientificName ?? animals.get(id)?.scientificName ?? '';
  const isCollected = (id: string) => collectedPlants.has(id) || collectedAnimals.has(id);

  const candidates: OutNowCandidate[] = allSeasonality.flatMap((seasonality) => {
    const name = nameOf(seasonality.id);
    if (!name) return [];
    const isRare = species.get(seasonality.id)?.isRare ?? animals.get(seasonality.id)?.isRare ?? false;
    return [{ seasonality, name, isCollected: isCollected(seasonality.id), isRare }];
  });
  const ranked = rankOutNow(candidates, conditions);

  /** This season's photo where there is one: the plant guide's hero, or an animal photo from the same month. */
  const photoFor = (id: string): string | null => {
    if (species.has(id)) {
      const photo = heroPhoto(guideFor(id), date);
      return photo ? photoUrl(photo, 'small') : null;
    }
    const photos = coverableAnimalPhotos(id);
    const sameMonth = photos.find((p) => Number(p.month.slice(5, 7)) === month);
    return (sameMonth ?? photos[0])?.smallUrl ?? null;
  };

  const artFor = (id: string): GlyphArt | null => {
    const plant = species.get(id);
    if (plant) return fitted(stitchPlant[plant.glyph], CIRCLE_ART_WIDTH);
    const glyph = animals.get(id)?.glyph;
    return glyph ? fitted(stitchAnimal[glyph], CIRCLE_ART_WIDTH) : null;
  };

  const toCircle = (item: OutNowItem): OutNowCircleData => ({
    id: item.id,
    targetId: item.targetId,
    title: item.name,
    caption: outNowCaption(item),
    phase: item.window.phase,
    photoUrl: photoFor(item.targetId),
    art: artFor(item.targetId),
    isCollected: item.isCollected,
  });

  const outNow = ranked.slice(0, OUT_NOW_LIMIT).map(toCircle);

  /** The top few as list rows, art fitted to the smaller thumbnail. */
  const toRow = (item: OutNowItem): OutNowListRowData => {
    const circle = toCircle(item);
    const art = circle.art ? fitted(circle.art.name, ROW_ART_WIDTH) : null;
    return { ...circle, art };
  };
  const outNowRows = ranked.slice(0, OUT_NOW_ROW_LIMIT).map(toRow);
  /** Lead photo for the photo-led card: the first ranked item that has one. */
  const leadPhoto = outNow.find((c) => c.photoUrl);
  const leadPhotoUrl = leadPhoto?.photoUrl ?? null;
  const leadPhotoCaption = leadPhoto ? `Pictured: ${leadPhoto.title}` : null;
  const newToYouCount = ranked.slice(0, OUT_NOW_LIMIT).filter((i) => !i.isCollected).length;

  /** The same items as codex tiles. Matches the codex: animals without stitch art yet stay "?". */
  const toTile = (item: OutNowItem): OutNowTileData => {
    const plant = species.get(item.targetId);
    const animal = animals.get(item.targetId);
    const art = plant ? stitchPlant[plant.glyph] : animal?.glyph ? stitchAnimal[animal.glyph] : null;
    return {
      id: item.id,
      targetId: item.targetId,
      title: item.name,
      caption: outNowCaption(item),
      numberLabel: formatCodexNumber(plant?.number ?? animal?.number ?? 0),
      status: item.isCollected && art ? 'collected' : 'undiscovered',
      art: art ?? 'stitchGround',
    };
  };
  const outNowTiles = ranked.slice(0, OUT_NOW_LIMIT).map(toTile);

  /* ---------- profile calendar ---------- */

  const calendarFor = (seasonality: Seasonality): SeasonCalendarState => {
    const window = currentWindow(seasonality, month);
    const boost = boostFor(seasonality, conditions);
    const lookFor = window && (isNotablePhase(window.phase) || isAllYear(window)) ? window.detail : '';
    const today = boost ? `Good day for it: ${boostLabel(boost).toLowerCase()}.` : '';
    const seen = new Set<string>();
    const legend: SeasonLegendItem[] = seasonality.windows
      .filter((w) => w.phase !== 'leafless')
      .filter((w) => (seen.has(w.phase) ? false : (seen.add(w.phase), true)))
      .map((w) => ({ id: w.id, phase: w.phase, label: phaseLabel(w.phase) }));
    return {
      id: seasonality.id,
      title: nameOf(seasonality.id),
      subtitle: scientificNameOf(seasonality.id),
      currentBlooms: species.get(seasonality.id)?.blooms ?? null,
      family: species.get(seasonality.id)?.family ?? null,
      status: seasonStatusLine(seasonality, month),
      detail: [lookFor, today].filter(Boolean).join('. ') || 'Nothing to see this month.',
      cells: seasonStrip(seasonality, month),
      legend,
    };
  };

  const focusSeasonality = allSeasonality.find((s) => s.id === focusId) ?? allSeasonality.find((s) => s.id === ranked[0]?.targetId) ?? null;
  const calendar = focusSeasonality ? calendarFor(focusSeasonality) : null;

  /* ---------- codex ---------- */

  const inSeasonPlant = (id: string): boolean => {
    const s = plantSeasonality.find((p) => p.id === id);
    const window = s ? currentWindow(s, month) : null;
    return !!window && isNotablePhase(window.phase);
  };

  const codexItems: CodexGridItem[] = [...state.codex]
    .flatMap((entry) => {
      const plant = species.get(entry.speciesId);
      return plant ? [{ entry, plant }] : [];
    })
    .sort((a, b) => a.plant.number - b.plant.number)
    .map(({ entry, plant }) => ({
      id: entry.id,
      targetId: plant.id,
      numberLabel: formatCodexNumber(plant.number),
      status: entry.status,
      art: stitchPlant[plant.glyph],
      isInSeason: entry.status === 'undiscovered' && inSeasonPlant(plant.id),
    }));

  const toFind = plantSeasonality
    .filter((s) => !collectedPlants.has(s.id) && species.has(s.id) && inSeasonPlant(s.id))
    .map((s) => ({ s, window: currentWindow(s, month) }))
    .flatMap(({ s, window }) => (window ? [{ s, window, endsIn: (windowBounds(window).last - month + 12) % 12 }] : []))
    .sort((a, b) => a.endsIn - b.endsIn);

  const codexGoal = {
    eyebrow: 'IN SEASON NOW',
    title: toFind.length === 1 ? '1 you haven’t found' : `${toFind.length} you haven’t found`,
    subtitle:
      toFind
        .slice(0, 2)
        .map(({ s, window }) => `${nameOf(s.id)}: ${window.detail.toLowerCase()}, until ${monthLong(windowBounds(window).last)}.`)
        .join(' ') || 'You’ve found everything in season.',
  };

  /* ---------- map card ---------- */

  const nearestCards: SeasonalNearestCard[] = (['plants', 'animals'] as const).flatMap((kingdom, index) => {
    const item = ranked.find((i) => i.kingdom === kingdom);
    if (!item) return [];
    // Sample distances: the real card measures from the user's location to the pin.
    const distance = index === 0 ? '120 M' : '80 M';
    const status = windowStatus(item.window, month);
    const range = isAllYear(item.window) ? 'all year' : status === 'starting' ? `just started, until ${monthLong(windowBounds(item.window).last)}` : `until ${monthLong(windowBounds(item.window).last)}`;
    return [
      {
        id: item.id,
        eyebrow: `${outNowCaption(item).toUpperCase()} · ${distance}`,
        title: item.name,
        subtitle: scientificNameOf(item.targetId),
        footnote: `${item.window.detail} · ${range}`,
        photoUrl: item.isCollected ? photoFor(item.targetId) : null,
        art: artFor(item.targetId),
      },
    ];
  });

  /* ---------- every headline this month ---------- */

  const headlineGrid: HeadlineGridRow[] = GRID_PHASES.flatMap((dayPhase) =>
    GRID_SKIES.flatMap((sky) => {
      const isWetSky = sky === 'rain' || sky === 'drizzle';
      const rainOptions = isWetSky ? [true] : [true, false];
      return rainOptions.map((rained) => {
        const combo = demoConditions({ month, sky, rainedRecently: rained, dayPhase });
        const headline = todayHeadline(rankOutNow(candidates, combo), combo);
        return {
          id: `${dayPhase}-${sky}-${rained ? 'rained' : 'dry'}`,
          dayPhase,
          conditions: formatConditions(combo),
          rainNote: isWetSky ? '' : rained ? 'Rained last night' : 'Dry for a week',
          scenarioId: headline.scenarioId,
          text: headline.text,
        };
      });
    }),
  );

  return {
    state: {
      season: formatSeasonLine(month),
      /** What the today scene draws: the sky now, the time of day and the campus season. */
      todaySky: { sky: conditions.sky, dayPhase: conditions.dayPhase, season: campusSeason(month) } satisfies TodaySky,
      seasonEyebrow: formatSeasonEyebrow(month),
      conditionsLine: formatConditions(conditions),
      sky: conditions.sky,
      temperature: formatTemperature(conditions),
      skyLabel: skyLabel(conditions.sky),
      outNowRows,
      outNowCount: Math.min(ranked.length, OUT_NOW_LIMIT),
      newToYouCount,
      leadPhotoUrl,
      leadPhotoCaption,
      headline: todayHeadline(ranked, conditions).text,
      headlineGrid,
      outNow,
      outNowTiles,
      calendar,
      codexGoal,
      codexItems,
      nearestCards,
    },
  };
}
