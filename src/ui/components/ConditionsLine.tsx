import { Text, VStack } from '../primitives';

export interface ConditionsLineProps {
  /** e.g. "Rainy season until the end of February". */
  season: string;
  /** e.g. "54° and drizzling". */
  detail: string;
}

/**
 * EXPLORATION: the campus season and today's weather, two quiet lines.
 * NATIVE: a WeatherKit SF Symbol (`cloud.drizzle`, `sun.max`, `cloud.fog`) beside the detail, see NATIVE_TODO.md.
 */
export function ConditionsLine({ season, detail }: ConditionsLineProps) {
  return (
    <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
      <Text style="footnote" weight="semibold">
        {season}
      </Text>
      <Text style="footnote" color="secondary" lineLimit={1}>
        {detail}
      </Text>
    </VStack>
  );
}
