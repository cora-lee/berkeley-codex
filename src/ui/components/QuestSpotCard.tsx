import { HStack, RemoteImage, Text, VStack, ZStack } from '../primitives';
import type { QuestTheme } from '../../models/Quest';
import { BadgePatch } from './BadgePatch';
import { PillButton } from './PillButton';
import { RaisedSurface } from './RaisedSurface';

export interface QuestSpotCardProps {
  /** e.g. "Quest · Spot 3 of 4 · 120 m" */
  eyebrow: string;
  /** The spot, e.g. "Wickson Natural Area" */
  title: string;
  /** What to photograph there. */
  prompt: string;
  /** The quest and how far along it is, e.g. "Follow Strawberry Creek · 2 of 4 spots". */
  footnote: string;
  theme: QuestTheme;
  /** Your photo of it, once you've taken one; the quest's badge until then. */
  photoUrl: string | null;
  /** "Add photo", or "Retake photo" once there is one. */
  primaryTitle: string;
  /** False under a weather warning: no new photos until it ends. */
  isPrimaryEnabled: boolean;
  /** Why "Add photo" is off, or null. */
  alertNote: string | null;
  onPrimary: () => void;
  onViewQuest: () => void;
}

/**
 * Floating card over the map for a tapped quest spot: what to photograph, and the camera.
 * Same footprint as the plant card, so the map's bottom inset doesn't change. Swift: a `View` in `.safeAreaInset(edge: .bottom)`.
 */
export function QuestSpotCard({
  eyebrow,
  title,
  prompt,
  footnote,
  theme,
  photoUrl,
  primaryTitle,
  isPrimaryEnabled,
  alertNote,
  onPrimary,
  onViewQuest,
}: QuestSpotCardProps) {
  return (
    <RaisedSurface cornerRadius="l" elevation="raised" frame={{ maxWidth: 'infinity' }}>
      <VStack spacing="m" padding="m" frame={{ maxWidth: 'infinity' }}>
        <HStack alignment="top" spacing="m" frame={{ maxWidth: 'infinity' }}>
          {photoUrl ? (
            <RemoteImage url={photoUrl} frame={{ width: 'mapCardPhoto', height: 'mapCardPhoto' }} cornerRadius="s" description={`Your photo of ${title}`} />
          ) : (
            <ZStack frame={{ width: 'mapCardPhoto', height: 'mapCardPhoto' }}>
              <BadgePatch theme={theme} size="badgeSmall" isDyed />
            </ZStack>
          )}
          <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
            <Text style="footnote" color="secondary" lineLimit={1}>
              {eyebrow}
            </Text>
            <Text style="headline" lineLimit={1}>
              {title}
            </Text>
            <Text style="subheadline" color="secondary" lineLimit={2}>
              {prompt}
            </Text>
          </VStack>
        </HStack>
        <HStack spacing="s" frame={{ maxWidth: 'infinity' }}>
          <PillButton title={primaryTitle} fullWidth isEnabled={isPrimaryEnabled} onTap={onPrimary} />
          <PillButton title="View quest" variant="secondary" fullWidth onTap={onViewQuest} />
        </HStack>
        <Text style="footnote" color={alertNote ? 'alertSevere' : 'secondary'} frame={{ maxWidth: 'infinity' }}>
          {alertNote ?? footnote}
        </Text>
      </VStack>
    </RaisedSurface>
  );
}
