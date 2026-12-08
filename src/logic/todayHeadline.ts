import type { HeadlineScenario, NameSlot, ScenarioWhen, TemperatureBand } from '../models/HeadlineScenario';
import type { CampusConditions, CampusSeason, OutNowItem } from '../models/Seasonality';
import { campusSeason, campusSeasonLabel, monthOf, nameInSentence, rainedRecently } from './seasonality';
import { headlineScenarios } from './headlineScenarios';

/** The line at the top of the feed and the scenario that wrote it. Swift: `struct TodayHeadline`. */
export interface TodayHeadline {
  scenarioId: string;
  text: string;
}

/** Berkeley rarely drops below 40°F or tops 85°F, so the bands sit inside that range. */
export function temperatureBand(temperatureF: number): TemperatureBand {
  if (temperatureF < 50) return 'cold';
  if (temperatureF < 60) return 'cool';
  if (temperatureF < 70) return 'mild';
  return 'warm';
}

interface ScenarioContext {
  conditions: CampusConditions;
  season: CampusSeason;
  rainedRecently: boolean;
  temperature: TemperatureBand;
}

function includesOrAny<T>(allowed: T[] | undefined, value: T): boolean {
  return !allowed || allowed.includes(value);
}

function matches(when: ScenarioWhen, context: ScenarioContext): boolean {
  return (
    includesOrAny(when.sky, context.conditions.sky) &&
    includesOrAny(when.dayPhase, context.conditions.dayPhase) &&
    includesOrAny(when.season, context.season) &&
    includesOrAny(when.temperature, context.temperature) &&
    (when.rainedRecently === undefined || when.rainedRecently === context.rainedRecently)
  );
}

/** Up to `count` names for the slot, best ranked first. */
function namesFor(slot: NameSlot, items: OutNowItem[]): string[] {
  const names = items
    .filter(
      (item) =>
        (!slot.kingdom || item.kingdom === slot.kingdom) &&
        (!slot.boost || item.boost === slot.boost) &&
        (!slot.phase || slot.phase.includes(item.window.phase)) &&
        (!slot.status || item.status === slot.status),
    )
    .map((item) => nameInSentence(item.name));
  return [...new Set(names)].slice(0, slot.count ?? 2);
}

/** "Pacific chorus frog or banana slug". */
function joinAlternatives(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}`;
}

function fill(scenario: HeadlineScenario, names: string[], season: CampusSeason): string {
  const text = scenario.line
    .replace('{names}', joinAlternatives(names))
    .replace('{season}', campusSeasonLabel(season).toLowerCase());
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** One line tying today's weather, light and season to what is out. The first scenario that fits wins. */
export function todayHeadline(items: OutNowItem[], conditions: CampusConditions): TodayHeadline {
  const season = campusSeason(monthOf(conditions.date));
  const context: ScenarioContext = {
    conditions,
    season,
    rainedRecently: rainedRecently(conditions),
    temperature: temperatureBand(conditions.temperatureF),
  };
  for (const scenario of headlineScenarios) {
    if (!matches(scenario.when, context)) continue;
    const names = scenario.names ? namesFor(scenario.names, items) : [];
    if (scenario.names && names.length === 0) continue;
    return { scenarioId: scenario.id, text: fill(scenario, names, season) };
  }
  // The table ends with a catch-all, so this only runs if that entry is removed.
  return { scenarioId: 'none', text: 'Take a walk and see what’s out.' };
}
