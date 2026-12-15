import { RemoteImage, Text, VStack } from '../primitives';
import { spring } from '../motion';

/** Degrees each print leans, by spot, so a run of them looks pinned up by hand rather than tiled. */
const LEANS = [-5, 4, -3, 6, -6];

export interface QuestPhotoPinProps {
  number: number;
  photoUrl: string;
  /** "Your photo of West Circle footbridge" */
  description: string;
  onTap?: () => void;
}

/**
 * EXPLORATION: your photo of a spot, pinned to the map where you took it, in a paper border with an ink outline
 * like a print stuck to a field map. Swift: an `Annotation` holding a framed `AsyncImage` with `.rotationEffect`.
 */
export function QuestPhotoPin({ number, photoUrl, description, onTap }: QuestPhotoPinProps) {
  const lean = LEANS[(number - 1) % LEANS.length] ?? 0;
  return (
    <VStack
      spacing="xxxs"
      padding={{ top: 'xxs', horizontal: 'xxs', bottom: 'xxxs' }}
      background="paper"
      drawn
      stroke={{ color: 'ink', width: 'regular' }}
      cornerRadius="xs"
      shadow="raised"
      onTap={onTap}
      accessibilityLabel={description}
      initial={{ scale: 0.6, rotate: 0 }}
      animate={{ scale: 1, rotate: lean }}
      transition={spring('bouncy')}
    >
      <RemoteImage url={photoUrl} frame={{ width: 'questPhotoPin', height: 'questPhotoPin' }} description={description} />
      <Text style="caption2" color="ink">
        {number}
      </Text>
    </VStack>
  );
}
