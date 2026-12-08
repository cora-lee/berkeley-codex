import { Text, VStack } from '../primitives';
import { RaisedSurface } from './RaisedSurface';

export interface SeasonalGoalCardProps {
  /** e.g. "IN SEASON NOW". */
  eyebrow: string;
  /** e.g. "4 you haven't found". */
  title: string;
  /** The deadline that makes it urgent, e.g. "Toyon berries until January. Coast Silktassel until February." */
  subtitle: string;
}

/** EXPLORATION (codex): turns the undiscovered tiles that are in season into a short, timed to-do list. */
export function SeasonalGoalCard({ eyebrow, title, subtitle }: SeasonalGoalCardProps) {
  return (
    <RaisedSurface cornerRadius="l" dashed padding="m" frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
        <Text style="caption2" color="secondary">
          {eyebrow}
        </Text>
        <Text style="headline">{title}</Text>
        <Text style="footnote" color="secondary">
          {subtitle}
        </Text>
      </VStack>
    </RaisedSurface>
  );
}
