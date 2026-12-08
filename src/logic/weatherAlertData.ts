import type { DemoAlert } from '../models/DemoTimeline';
import type { CampusAlertState, WeatherAlert } from '../models/WeatherAlert';

// PROTOTYPE ONLY: sample alerts the presenter panel can switch on. Native: WeatherKit `weatherAlerts` for campus,
// with the same fields. Wording follows the National Weather Service's own product names.

const NWS = 'National Weather Service';
const NWS_BAY_AREA = 'https://www.weather.gov/mtr/';

const SAMPLES: Record<Exclude<DemoAlert, 'none' | 'floodEnded'>, Omit<WeatherAlert, 'endMinute'>> = {
  floodWatch: { id: 'floodWatch', hazard: 'flood', level: 'watch', event: 'Flood Watch', source: NWS, detailsUrl: NWS_BAY_AREA },
  floodWarning: { id: 'floodWarning', hazard: 'flood', level: 'warning', event: 'Flash Flood Warning', source: NWS, detailsUrl: NWS_BAY_AREA },
  windWarning: { id: 'windWarning', hazard: 'wind', level: 'warning', event: 'High Wind Warning', source: NWS, detailsUrl: NWS_BAY_AREA },
  smokeWarning: { id: 'smokeWarning', hazard: 'smoke', level: 'warning', event: 'Air Quality Alert', source: NWS, detailsUrl: NWS_BAY_AREA },
  heatWatch: { id: 'heatWatch', hazard: 'heat', level: 'watch', event: 'Heat Advisory', source: NWS, detailsUrl: NWS_BAY_AREA },
};

export const DEMO_ALERTS: DemoAlert[] = ['none', 'floodWatch', 'floodWarning', 'floodEnded', 'windWarning', 'smokeWarning', 'heatWatch'];

export const DEMO_ALERT_LABELS: Record<DemoAlert, string> = {
  none: 'None',
  floodWatch: 'Flood watch',
  floodWarning: 'Flash flood warning',
  floodEnded: 'Flood ended',
  windWarning: 'High wind',
  smokeWarning: 'Smoke',
  heatWatch: 'Heat advisory',
};

/** How long a sample alert runs from the presented time. */
const ALERT_HOURS = 6;
/** Samples end the same day, so "until" times and today's events line up. */
const LAST_END_MINUTE = 23 * 60;

/** The alert ends on the hour, about six hours after the presented time. */
function endMinuteFrom(minuteOfDay: number): number {
  const end = Math.ceil((minuteOfDay + ALERT_HOURS * 60) / 60) * 60;
  return minuteOfDay >= LAST_END_MINUTE ? 1439 : Math.min(end, LAST_END_MINUTE);
}

export function demoAlertState(kind: DemoAlert, minuteOfDay: number): CampusAlertState {
  if (kind === 'none') return { status: 'none' };
  const sample = kind === 'floodEnded' ? SAMPLES.floodWarning : SAMPLES[kind];
  const alert: WeatherAlert = { ...sample, endMinute: kind === 'floodEnded' ? minuteOfDay : endMinuteFrom(minuteOfDay) };
  return kind === 'floodEnded' ? { status: 'ended', alert } : { status: 'active', alert };
}
