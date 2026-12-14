import { HStack, Image, RemoteImage, Text, VStack, ZStack } from '../primitives';
import type { ColorToken } from '../tokens';
import { PillButton } from './PillButton';

export interface QuestSpotRowProps {
  number: number;
  /** "West Circle footbridge" */
  name: string;
  /** What to photograph there. */
  prompt: string;
  /** "Strawberry Creek · 120 m" */
  detail: string;
  /** The quest's badge colour, for the number. */
  tint: ColorToken;
  /** Your photo of it, or null if you haven't been yet. */
  photoUrl: string | null;
  /** False under a weather warning: no new photos until it ends. */
  canAddPhoto: boolean;
  /** Shows the spot on the map. */
  onTap: () => void;
  onAddPhoto: () => void;
}

/**
 * One stop on a quest: its number (a check once photographed), what to look for, and your photo or the camera.
 * Swift: a row in a `List`; the trailing button is a `Button` with `.buttonStyle(.borderless)` so the row stays tappable.
 */
export function QuestSpotRow({ number, name, prompt, detail, tint, photoUrl, canAddPhoto, onTap, onAddPhoto }: QuestSpotRowProps) {
  const isDone = photoUrl !== null;
  return (
    <HStack alignment="top" spacing="m" padding={{ vertical: 'm' }} frame={{ maxWidth: 'infinity' }} onTap={onTap} accessibilityLabel={`Spot ${number}: ${name}`}>
      <ZStack
        frame={{ width: 'questSpotNumber', height: 'questSpotNumber' }}
        cornerRadius="full"
        background={isDone ? tint : 'clear'}
        stroke={{ color: tint, width: 'emphasis', dashed: !isDone }}
      >
        {isDone ? (
          <Image name="iconCheck" foreground="badgeThread" />
        ) : (
          <Text style="subheadline" weight="semibold" color={tint}>
            {number}
          </Text>
        )}
      </ZStack>
      <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
        <Text style="headline">{name}</Text>
        <Text style="subheadline" color="secondary">
          {prompt}
        </Text>
        <Text style="footnote" color="tertiary">
          {detail}
        </Text>
      </VStack>
      {photoUrl ? (
        <RemoteImage url={photoUrl} frame={{ width: 'questSpotThumb', height: 'questSpotThumb' }} cornerRadius="button" description={`Your photo of ${name}`} />
      ) : (
        <PillButton title="Add photo" variant="secondary" isEnabled={canAddPhoto} onTap={onAddPhoto} />
      )}
    </HStack>
  );
}
