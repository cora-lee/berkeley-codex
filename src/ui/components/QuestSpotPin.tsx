import { Image, Text, ZStack } from '../primitives';
import type { ColorToken } from '../tokens';
import { spring } from '../motion';

export interface QuestSpotPinProps {
  /** 1-based order along the quest. */
  number: number;
  /** The quest's badge colour. */
  tint: ColorToken;
  /** You've photographed it: the pin goes quiet and shows a check. */
  isDone: boolean;
  isSelected: boolean;
  /** e.g. "Follow Strawberry Creek, spot 3: Wickson Natural Area" */
  accessibilityLabel: string;
  onTap: () => void;
}

/**
 * A quest spot on the map: a numbered disc in the quest's colour with a stitched ring, like a tiny badge.
 * Done spots turn to a check on cream. Swift: the content of a MapKit `Annotation`.
 */
export function QuestSpotPin({ number, tint, isDone, isSelected, accessibilityLabel, onTap }: QuestSpotPinProps) {
  return (
    <ZStack
      frame={{ width: 'questSpotPin', height: 'questSpotPin' }}
      cornerRadius="full"
      background={isDone ? 'badgeField' : tint}
      stroke={{ color: isDone ? tint : 'badgeThread', width: 'emphasis', dashed: !isDone }}
      shadow="raised"
      onTap={onTap}
      accessibilityLabel={accessibilityLabel}
      initial={false}
      animate={{ scale: isSelected ? 1.18 : 1 }}
      transition={spring('bouncy')}
    >
      {isDone ? (
        <Image name="iconCheck" foreground={tint} />
      ) : (
        <Text style="headline" color="badgeThread">
          {number}
        </Text>
      )}
    </ZStack>
  );
}
