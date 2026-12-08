import { AnimatePresence } from 'framer-motion';
import { HStack, Image, Text, VStack, ZStack } from '../primitives';
import type { ColorToken } from '../tokens';
import { spring } from '../motion';

/** `dot`: a small tinted dot. `ring`: a circle drawn around the plant, like the camera's focus ring. */
export type PhotoTagMark = 'dot' | 'ring';

export interface PhotoTagMarkerProps {
  name: string;
  mark: PhotoTagMark;
  tint: ColorToken;
  showsName: boolean;
  onTap: () => void;
}

/**
 * One plant tagged on a photo: a mark on the plant, its name in a capsule underneath.
 * Swift: `PhotoTagMarker` (a `Button` with a `VStack { mark; if showsName { capsule.transition(.scale.combined(with: .opacity)) } }`).
 */
export function PhotoTagMarker({ name, mark, tint, showsName, onTap }: PhotoTagMarkerProps) {
  return (
    <VStack
      spacing="xxs"
      onTap={onTap}
      accessibilityLabel={name}
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.4, opacity: 0 }}
      transition={spring('bouncy')}
    >
      {mark === 'ring' ? (
        <ZStack
          frame={{ width: 'photoTagRing', height: 'photoTagRing' }}
          cornerRadius="full"
          stroke={{ color: 'overlayText', width: 'emphasis' }}
        />
      ) : (
        <ZStack
          frame={{ width: 'photoTagDot', height: 'photoTagDot' }}
          cornerRadius="full"
          background={tint}
          stroke={{ color: 'overlayText', width: 'emphasis' }}
          shadow="low"
        />
      )}
      <AnimatePresence>
        {showsName && (
          <HStack
            spacing="xxs"
            padding={{ horizontal: 's', vertical: 'xxs' }}
            background="scrim"
            cornerRadius="full"
            fixedSize
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={spring('snappy')}
          >
            <Text style="caption" weight="semibold" color="overlayText" lineLimit={1}>
              {name}
            </Text>
            <Image name="iconChevron" foreground="overlayText" scale={0.75} />
          </HStack>
        )}
      </AnimatePresence>
    </VStack>
  );
}
