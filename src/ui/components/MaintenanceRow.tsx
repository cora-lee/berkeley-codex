import { HStack, RemoteImage, Text, VStack } from '../primitives';
import type { ColorToken } from '../tokens';
import { RaisedSurface } from './RaisedSurface';
import { MaintenanceStatusTrack, type MaintenanceStatusStep } from './MaintenanceStatusTrack';

export interface MaintenanceRowProps {
  /** "Sent 3d ago" */
  eyebrow: string;
  /** "Broken sprinkler · Flooding" */
  title: string;
  /** "California Buckeye · Near Memorial Glade" */
  subtitle: string;
  /** "3 say it's still there" */
  note: string;
  steps: MaintenanceStatusStep[];
  tint: ColorToken;
  photoUrl: string | null;
  /** e.g. "Show on map" or "View plant", read out with the title. */
  actionLabel: string;
  onTap: () => void;
}

/** One maintenance request the user sent, with where it is with the grounds team. Swift: a `Button` row in a `LazyVStack`. */
export function MaintenanceRow({ eyebrow, title, subtitle, note, steps, tint, photoUrl, actionLabel, onTap }: MaintenanceRowProps) {
  return (
    <RaisedSurface cornerRadius="m" frame={{ maxWidth: 'infinity' }} onTap={onTap} accessibilityLabel={`${title}. ${actionLabel}`}>
      <VStack alignment="leading" spacing="m" padding="m" frame={{ maxWidth: 'infinity' }}>
        <HStack alignment="top" spacing="m" frame={{ maxWidth: 'infinity' }}>
          <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }}>
            <Text style="caption2" weight="semibold" color={tint} lineLimit={1}>
              {eyebrow}
            </Text>
            <Text style="headline" lineLimit={2}>
              {title}
            </Text>
            <Text style="footnote" color="secondary" lineLimit={1}>
              {subtitle}
            </Text>
            <Text style="caption" color="secondary" lineLimit={1}>
              {note}
            </Text>
          </VStack>
          {photoUrl && <RemoteImage url={photoUrl} frame={{ width: 'eventRowPhoto', height: 'eventRowPhoto' }} cornerRadius="s" />}
        </HStack>
        <MaintenanceStatusTrack steps={steps} tint={tint} />
      </VStack>
    </RaisedSurface>
  );
}
