import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HStack, Image, RemoteImage, Spacer, Text, VStack, ZStack } from '../primitives';
import type { PhotoSource, PhotoTag, PhotoTagStyle } from '../../models/Photo';
import { spring } from '../motion';
import { useTapGestures } from '../gestures';
import type { ColorToken } from '../tokens';
import { PhotoNameTag } from './PhotoNameTag';
import { PhotoPlantsButton } from './PhotoPlantsButton';
import { PhotoTagButton } from './PhotoTagButton';
import { PhotoTagLayer, type PhotoTagItem } from './PhotoTagLayer';
import { SensitivePhotoCover } from './SensitivePhotoCover';

export interface PostPhotoProps {
  photo: PhotoSource;
  /** What the photo is of. Named on the photo so it reads as tappable. */
  subjectName: string;
  /** Colour of the name tag: the plant's glyph tint, or the animal tint. */
  subjectTint: ColorToken;
  /** Plants tagged in the photo, the subject included. May be empty. */
  tags: PhotoTagItem[];
  tagStyle: PhotoTagStyle;
  onOpen: () => void;
  /** A tagged plant was tapped. */
  onOpenTag: (tag: PhotoTag) => void;
  onDoubleTap: () => void;
  /** Non-null while a graphic photo is covered: why it is covered. Null once shown, and for most photos. */
  coverMessage: string | null;
  onReveal: () => void;
}

/**
 * Edge-to-edge square post photo. Tap opens the plant or animal; double-tap likes with a heart burst.
 * The tag style (EXPLORATION) decides how the photo says it can be tapped and which plants are in it.
 * The photo carries no credit: `PostCard` names the poster under it.
 * A graphic photo is blurred under `SensitivePhotoCover` until Show photo; until then it can't be opened or liked.
 */
export function PostPhoto({
  photo,
  subjectName,
  subjectTint,
  tags,
  tagStyle,
  onOpen,
  onOpenTag,
  onDoubleTap,
  coverMessage,
  onReveal,
}: PostPhotoProps) {
  const isCovered = coverMessage !== null;
  const [burst, setBurst] = useState(0);
  // Trivial UI state: whether the tag (or plants) button is on.
  const [showsTags, setShowsTags] = useState(false);
  const handleTap = useTapGestures({
    onTap: onOpen,
    onDoubleTap: () => {
      setBurst((n) => n + 1);
      // NATIVE: haptic — UIImpactFeedbackGenerator(style: .light) on like
      onDoubleTap();
    },
  });

  // Field marks: every tagged plant, the subject included, waits behind the sprout button, which only
  // appears when something other than the subject is tagged. Without that, fall back to the name tag.
  const hasOtherPlants = tags.some((t) => t.tag.role !== 'subject');
  const style: PhotoTagStyle =
    tags.length === 0 || (tagStyle === 'fieldMarks' && !hasOtherPlants) ? 'nameTag' : tagStyle;
  const allTagIds = tags.map((t) => t.tag.id);

  const toggleTags = () => {
    // NATIVE: selection haptic on toggle — see NATIVE_TODO.md
    setShowsTags(!showsTags);
  };

  return (
    <div onClick={isCovered ? undefined : handleTap} style={{ cursor: isCovered ? 'default' : 'pointer', alignSelf: 'stretch' }}>
      <ZStack
        frame={{ maxWidth: 'infinity', height: 'postPhotoHeight' }}
        background="secondaryBackground"
        cornerRadius="l"
        clipped
      >
        {photo.kind === 'asset' ? (
          <Image name={photo.name} resizable contentMode="fill" blur={isCovered ? 'sensitive' : 'none'} />
        ) : (
          <RemoteImage
            url={photo.url}
            frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
            blur={isCovered ? 'sensitive' : 'none'}
          />
        )}

        <AnimatePresence>
          {coverMessage !== null && (
            <VStack
              key="cover"
              frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
              exit={{ opacity: 0 }}
              transition={spring('smooth')}
            >
              <SensitivePhotoCover message={coverMessage} onReveal={onReveal} />
            </VStack>
          )}
        </AnimatePresence>

        {style === 'tagButton' && showsTags && (
          <PhotoTagLayer items={tags} subjectMark="dot" namedTagIds={allTagIds} onTapTag={onOpenTag} />
        )}
        {style === 'fieldMarks' && showsTags && (
          <PhotoTagLayer items={tags} subjectMark="ring" namedTagIds={allTagIds} onTapTag={onOpenTag} />
        )}

        <AnimatePresence>
          {burst > 0 && (
            <motion.div
              key={burst}
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.4, opacity: 0 }}
              transition={spring('bouncy')}
              onAnimationComplete={() => setBurst(0)}
              style={{ pointerEvents: 'none' }}
            >
              <Image name="iconHeartFill" foreground="overlayText" scale={3.2} />
            </motion.div>
          )}
        </AnimatePresence>
        {!isCovered && (
          <VStack
            alignment="leading"
            frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
            padding="s"
            allowsHitTesting={false}
          >
            <VStack frame={{ maxHeight: 'infinity' }} />
            <HStack frame={{ maxWidth: 'infinity' }} spacing="s" alignment="bottom">
              {style === 'nameTag' && <PhotoNameTag name={subjectName} tint={subjectTint} onTap={onOpen} />}
              {style === 'tagButton' && <PhotoTagButton count={tags.length} isOn={showsTags} onTap={toggleTags} />}
              <Spacer />
              {style === 'fieldMarks' && <PhotoPlantsButton isOn={showsTags} onTap={toggleTags} />}
            </HStack>
          </VStack>
        )}
      </ZStack>
    </div>
  );
}

/** Creative Commons attribution over a photo. Swift: `.overlay(alignment: .bottomTrailing) { Text(credit) }`. */
export function PhotoCredit({ text }: { text: string }) {
  return (
    <VStack padding={{ horizontal: 'xs', vertical: 'xxxs' }} cornerRadius="xs" background="scrim">
      <Text style="caption2" color="overlayText" lineLimit={1}>
        {text}
      </Text>
    </VStack>
  );
}
