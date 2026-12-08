import { useRef } from 'react';
import { useAppStore } from './AppStore';
import type { CampusSeason, DayPhase, SkyCondition } from '../models/Seasonality';
import type { DemoAlert, DemoTimeline, DemoWeather } from '../models/DemoTimeline';
import type { CampusAlertState } from '../models/WeatherAlert';
import { DEMO_ALERT_LABELS, DEMO_ALERTS, demoAlertState } from '../logic/weatherAlertData';
import {
  CAMPUS_SEASONS,
  calendarDay,
  dayOfYearAt,
  dayPhaseAt,
  formatClock,
  formatSunTime,
  hourCells,
  MINUTE_STEP,
  MINUTES_IN_DAY,
  minuteAt,
  seasonHeartDay,
  skyFor,
  timelineConditions,
  timelineForNow,
  timePosition,
  wrapDay,
  yearPosition,
} from '../logic/demoTimeline';
import { campusSeason, campusSeasonLabel, formatConditions, MONTHS, monthInitial, monthShort, skyLabel } from '../logic/seasonality';
import { sunTimes } from '../logic/seasonalityData';

const SKIES: SkyCondition[] = ['clear', 'cloudy', 'fog', 'drizzle', 'rain'];

const SEASON_SHORT_LABEL: Record<CampusSeason, string> = {
  rainySeason: 'Rainy',
  wildflowerSeason: 'Wildflower',
  drySeason: 'Dry',
  firstRains: 'First rains',
};

/** The sky that goes with each sample alert, so the feed's weather line doesn't contradict it. */
const ALERT_SKY: Partial<Record<DemoAlert, SkyCondition>> = {
  floodWatch: 'rain',
  floodWarning: 'rain',
  windWarning: 'cloudy',
  smokeWarning: 'clear',
  heatWatch: 'clear',
};

/** Which sample is showing. */
function demoAlertOf(state: CampusAlertState): DemoAlert {
  if (state.status === 'none') return 'none';
  if (state.status === 'ended') return 'floodEnded';
  return DEMO_ALERTS.find((kind) => kind === state.alert.id) ?? 'none';
}

const DAY_PHASE_LABEL: Record<DayPhase, string> = { dawn: 'dawn', day: 'daytime', dusk: 'dusk', night: 'night' };

/** One month on the year slider. Swift: `struct MonthCell: Identifiable`. */
export interface PresenterMonthCell {
  id: string;
  initial: string;
  season: CampusSeason;
  isCurrent: boolean;
}

/** A labelled run of six hours on the time slider. Swift: `struct HourGroup: Identifiable`. */
export interface PresenterHourGroup {
  id: string;
  label: string;
  phases: { id: string; phase: DayPhase }[];
}

export interface PresenterOption<T extends string> {
  value: T;
  label: string;
  isSelected: boolean;
}

/**
 * PROTOTYPE ONLY: the presenter panel beside the phone. Moves the feed's date, time and weather through the year.
 * Swift: a `#if DEBUG` settings sheet over `@Observable final class DemoClock`.
 */
export function usePresenterViewModel() {
  const { state, dispatch } = useAppStore();
  const timeline = state.demoTimeline;

  const latest = useRef(timeline);
  latest.current = timeline;
  const update = (change: Partial<DemoTimeline>) => dispatch({ type: 'setDemoTimeline', timeline: { ...latest.current, ...change } });

  const { month, day } = calendarDay(timeline.dayOfYear);
  const season = campusSeason(month);
  const conditions = timelineConditions(timeline);
  const phase = dayPhaseAt(timeline.minuteOfDay, month);
  const sun = sunTimes(month);

  const monthCells: PresenterMonthCell[] = MONTHS.map((m) => ({
    id: `month-${m}`,
    initial: monthInitial(m),
    season: campusSeason(m),
    isCurrent: m === month,
  }));

  const hours = hourCells(month);
  const hourGroups: PresenterHourGroup[] = [0, 6, 12, 18].map((start) => ({
    id: `hours-${start}`,
    label: start === 0 ? '12 am' : start === 12 ? 'Noon' : formatClock(start * 60).replace(':00', ''),
    phases: hours.slice(start, start + 6),
  }));

  const seasons: PresenterOption<CampusSeason>[] = CAMPUS_SEASONS.map((s) => ({
    value: s,
    label: SEASON_SHORT_LABEL[s],
    isSelected: s === season,
  }));

  const weathers: PresenterOption<DemoWeather>[] = [
    { value: 'typical', label: `Typical · ${skyLabel(skyFor({ ...timeline, weather: 'typical' }))}`, isSelected: timeline.weather === 'typical' },
    ...SKIES.map((sky) => ({ value: sky, label: skyLabel(sky), isSelected: timeline.weather === sky })),
  ];

  const selectedAlert = demoAlertOf(state.campusAlert);
  const alerts: PresenterOption<DemoAlert>[] = DEMO_ALERTS.map((kind) => ({
    value: kind,
    label: DEMO_ALERT_LABELS[kind],
    isSelected: kind === selectedAlert,
  }));

  return {
    state: {
      eyebrow: `${monthShort(month)} ${day} · ${campusSeasonLabel(season)}`,
      clockLine: `It’s ${formatClock(timeline.minuteOfDay)} on campus.`,
      conditionsLine: `${formatConditions(conditions)} · ${DAY_PHASE_LABEL[phase]}`,
      yearPosition: yearPosition(timeline.dayOfYear),
      yearValueText: `${monthShort(month)} ${day}`,
      monthCells,
      timePosition: timePosition(timeline.minuteOfDay),
      timeValueText: formatClock(timeline.minuteOfDay),
      hourGroups,
      sunLine: `Sunrise ${formatSunTime(sun.sunrise)} · Sunset ${formatSunTime(sun.sunset)}`,
      seasons,
      weathers,
      alerts,
    },
    actions: {
      setYearPosition: (position: number) => {
        update({ dayOfYear: dayOfYearAt(position) });
      },
      stepDays: (days: number) => {
        update({ dayOfYear: wrapDay(latest.current.dayOfYear + days) });
      },
      setTimePosition: (position: number) => update({ minuteOfDay: minuteAt(position) }),
      stepMinutes: (steps: number) =>
        update({ minuteOfDay: (latest.current.minuteOfDay + steps * MINUTE_STEP + MINUTES_IN_DAY) % MINUTES_IN_DAY }),
      selectSeason: (s: CampusSeason) => {
        update({ dayOfYear: seasonHeartDay(s) });
      },
      selectWeather: (weather: DemoWeather) => update({ weather }),
      /** Switches a sample alert on from the presented time, and sets a sky to match. */
      selectAlert: (kind: DemoAlert) => {
        dispatch({ type: 'setCampusAlert', alert: demoAlertState(kind, latest.current.minuteOfDay) });
        const sky = ALERT_SKY[kind];
        if (sky) update({ weather: sky });
      },
      resetToNow: () => {
        dispatch({ type: 'setDemoTimeline', timeline: timelineForNow(new Date()) });
        dispatch({ type: 'setCampusAlert', alert: { status: 'none' } });
      },
    },
  };
}
