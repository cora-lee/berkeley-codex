import type { ReactNode } from 'react';
import { Text, VStack } from '../ui/primitives';
import { RaisedSurface } from '../ui/components/RaisedSurface';
import { Chip } from '../ui/components/Chip';
import { PillButton } from '../ui/components/PillButton';
import { campusSeasonTint, dayPhaseTint } from '../ui/campusTints';
import { spacing } from '../ui/tokens';
import { usePresenterViewModel, type PresenterOption } from '../viewmodels/usePresenterViewModel';
import { StripSlider } from './StripSlider';

/**
 * PROTOTYPE ONLY: sits beside the phone so a presenter can move the feed through the year.
 * Not part of the app. Swift: a `#if DEBUG` sheet with the same sliders.
 */
export function PresenterPanel() {
  const { state, actions } = usePresenterViewModel();
  return (
    <RaisedSurface cornerRadius="l" padding="l" frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="xl" frame={{ maxWidth: 'infinity' }}>
        <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }}>
          <Text style="footnote" weight="semibold">
            {state.eyebrow}
          </Text>
          <Text style="title3">{state.clockLine}</Text>
          <Text style="footnote" color="secondary">
            {state.conditionsLine}
          </Text>
        </VStack>

        <PanelSection title="Year">
          <StripSlider
            groups={state.monthCells.map((cell) => ({
              id: cell.id,
              label: cell.initial,
              cells: [{ id: cell.id, color: campusSeasonTint[cell.season], isCurrent: cell.isCurrent }],
            }))}
            labelAlignment="center"
            position={state.yearPosition}
            accessibilityLabel="Date"
            valueText={state.yearValueText}
            onChange={actions.setYearPosition}
            onStep={(direction, isLarge) => actions.stepDays(direction * (isLarge ? 7 : 1))}
          />
          <ChipFlow options={state.seasons} onSelect={actions.selectSeason} />
        </PanelSection>

        <PanelSection title="Time of day">
          <StripSlider
            groups={state.hourGroups.map((group) => ({
              id: group.id,
              label: group.label,
              cells: group.phases.map((hour) => ({ id: hour.id, color: dayPhaseTint[hour.phase], isCurrent: false })),
            }))}
            labelAlignment="leading"
            position={state.timePosition}
            accessibilityLabel="Time of day"
            valueText={state.timeValueText}
            onChange={actions.setTimePosition}
            onStep={(direction, isLarge) => actions.stepMinutes(direction * (isLarge ? 12 : 1))}
          />
          <Text style="caption" color="secondary">
            {state.sunLine}
          </Text>
        </PanelSection>

        <PanelSection title="Weather">
          <ChipFlow options={state.weathers} onSelect={actions.selectWeather} />
        </PanelSection>

        <PanelSection title="Weather alert">
          <ChipFlow options={state.alerts} onSelect={actions.selectAlert} />
          <Text style="caption" color="secondary">
            Watches soften the nudges to go out; warnings stop them. Starts now and runs about six hours.
          </Text>
        </PanelSection>

        <PillButton title="Back to today" variant="secondary" fullWidth onTap={actions.resetToNow} />
      </VStack>
    </RaisedSurface>
  );
}

function PanelSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <VStack alignment="leading" spacing="s" frame={{ maxWidth: 'infinity' }}>
      <Text style="caption" weight="semibold">
        {title}
      </Text>
      {children}
    </VStack>
  );
}

/** Chips that wrap onto a second line. Swift: a custom `Layout` (flow layout) of `Chip`s. */
function ChipFlow<T extends string>({ options, onSelect }: { options: PresenterOption<T>[]; onSelect: (value: T) => void }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: spacing.xs }}>
      {options.map((option) => (
        <Chip
          key={option.value}
          title={option.label}
          variant={option.isSelected ? 'filled' : 'outline'}
          onTap={() => onSelect(option.value)}
        />
      ))}
    </div>
  );
}
