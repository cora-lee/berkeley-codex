import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useGesture } from '@use-gesture/react';
import { HStack, Image, RemoteImage, Spacer, Text, VStack, ZStack } from '../primitives';
import type { CardKind, CollectibleCard } from '../../models/CollectibleCard';
import type { ColorToken } from '../tokens';
import { cardMaxTilt, holoFoil, holoFoilOpacity, metrics, radii } from '../tokens';
import { assets } from '../assets';
import { springs } from '../motion';

const frameColor: Record<CardKind, ColorToken> = {
  native: 'botanical',
  introduced: 'accent',
  invasive: 'invasive',
};

const panelColor: Record<CardKind, ColorToken> = {
  native: 'botanicalBackground',
  introduced: 'secondaryBackground',
  invasive: 'invasiveBackground',
};

export interface CollectibleCardViewProps {
  card: CollectibleCard;
}

/**
 * A collected plant as a trading card: coloured frame by kind, the photo in a window,
 * name and number on top, and a holographic sheen that follows the finger as the card tilts.
 *
 * Swift: `CollectibleCardView` with `.rotation3DEffect` driven by a `DragGesture`, and a
 * `LinearGradient` overlay with `.blendMode(.overlay)` for the foil.
 */
export function CollectibleCardView({ card }: CollectibleCardViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Pointer position over the card, -0.5…0.5 on each axis. Trivial UI state: it only drives the tilt.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const settle = {
    stiffness: Math.pow((2 * Math.PI) / springs.smooth.response, 2),
    damping: (4 * Math.PI * springs.smooth.dampingFraction) / springs.smooth.response,
  };
  const sx = useSpring(px, settle);
  const sy = useSpring(py, settle);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-cardMaxTilt, cardMaxTilt]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [cardMaxTilt, -cardMaxTilt]);
  const foilX = useTransform(sx, [-0.5, 0.5], [0, 100]);
  const foilY = useTransform(sy, [-0.5, 0.5], [0, 100]);
  const foilPosition = useMotionTemplate`${foilX}% ${foilY}%`;
  const glareX = useTransform(sx, [-0.5, 0.5], [10, 90]);
  const glareY = useTransform(sy, [-0.5, 0.5], [10, 90]);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.55), rgba(255,255,255,0) 55%)`;

  const track = (x: number, y: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    px.set(Math.max(-0.5, Math.min(0.5, (x - rect.left) / rect.width - 0.5)));
    py.set(Math.max(-0.5, Math.min(0.5, (y - rect.top) / rect.height - 0.5)));
  };
  const rest = () => {
    px.set(0);
    py.set(0);
  };

  useGesture(
    {
      onMove: ({ xy: [x, y], dragging }) => {
        if (!dragging) track(x, y);
      },
      onDrag: ({ xy: [x, y], last }) => (last ? rest() : track(x, y)),
      onHover: ({ hovering }) => {
        if (!hovering) rest();
      },
    },
    { target: ref, eventOptions: { passive: false } },
  );

  // Without a photo the art fills the window; with one it sits in the round emblem.
  const artScale = Math.min(card.artWidth / assets[card.art].width, (metrics.collectibleCardPhotoHeight - 40) / assets[card.art].height);
  const emblemInset = metrics.cardEmblemSize * 0.72;
  const emblemScale = Math.min(emblemInset / assets[card.art].width, emblemInset / assets[card.art].height);

  return (
    <div style={{ perspective: 900 }}>
      <motion.div
        ref={ref}
        style={{
          rotateX,
          rotateY,
          width: metrics.collectibleCardWidth,
          height: metrics.collectibleCardHeight,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          touchAction: 'none',
          transformStyle: 'preserve-3d',
          cursor: 'grab',
        }}
      >
        <ZStack
          frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
          background={frameColor[card.kind]}
          cornerRadius="xl"
          padding="s"
        >
          <VStack
            alignment="leading"
            spacing="s"
            frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
            background={panelColor[card.kind]}
            cornerRadius="m"
            padding="m"
          >
            <HStack frame={{ maxWidth: 'infinity' }} spacing="xs">
              <VStack padding={{ horizontal: 's', vertical: 'xxs' }} background={frameColor[card.kind]} cornerRadius="full">
                <Text style="caption" weight="semibold" tracking="label" color="onAccent">
                  {card.kindLabel}
                </Text>
              </VStack>
              {card.isRare && (
                <VStack padding={{ horizontal: 's', vertical: 'xxs' }} background="accent" cornerRadius="full">
                  <Text style="caption" weight="semibold" tracking="label" color="onAccent">
                    RARE ✦
                  </Text>
                </VStack>
              )}
              <Spacer />
              <Text style="headline" color={frameColor[card.kind]}>
                {card.numberTag}
              </Text>
            </HStack>

            <Text style="title3" lineLimit={2}>
              {card.name}
            </Text>

            <ZStack
              alignment="bottomTrailing"
              frame={{
                maxWidth: 'infinity',
                height: 'collectibleCardPhotoHeight',
              }}
              background="surface"
              cornerRadius="s"
              stroke={{ color: frameColor[card.kind], width: 'emphasis' }}
              clipped
            >
              {card.photo?.kind === 'remote' && card.photoContentMode === 'fit' && (
                <RemoteImage url={card.photo.url} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} blur="backdrop" />
              )}
              {card.photo?.kind === 'remote' ? (
                <RemoteImage
                  url={card.photo.url}
                  contentMode={card.photoContentMode}
                  frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
                  background="clear"
                  description={card.name}
                />
              ) : card.photo?.kind === 'asset' ? (
                <Image name={card.photo.name} resizable contentMode={card.photoContentMode} />
              ) : null}
              {card.photo ? (
                <VStack padding="s">
                  <ZStack
                    frame={{ width: 'cardEmblemSize', height: 'cardEmblemSize' }}
                    background="surface"
                    cornerRadius="full"
                    stroke={{ color: frameColor[card.kind], width: 'emphasis' }}
                    shadow="low"
                    clipped
                  >
                    <Image name={card.art} scale={emblemScale} />
                  </ZStack>
                </VStack>
              ) : (
                <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
                  <Image name="stitchGround" resizable contentMode="fill" />
                  <Image name={card.art} scale={artScale} />
                </ZStack>
              )}
            </ZStack>

            <Text style="subheadline" italic color="secondary" lineLimit={1}>
              {card.scientificName}
            </Text>

            <Text style="body" lineLimit={2}>
              {card.fieldNote}
            </Text>

            <Spacer />
            {card.foundLine && (
              <Text style="footnote" color="secondary" lineLimit={1}>
                {card.foundLine}
              </Text>
            )}
          </VStack>
        </ZStack>

        {/* Holographic foil + glare. Decorative, ignores touches. */}
        <motion.div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: radii.xl,
            pointerEvents: 'none',
            mixBlendMode: 'overlay',
            opacity: holoFoilOpacity,
            backgroundImage: `linear-gradient(115deg, ${holoFoil.join(', ')})`,
            backgroundSize: '220% 220%',
            backgroundPosition: foilPosition,
          }}
        />
        <motion.div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: radii.xl,
            pointerEvents: 'none',
            mixBlendMode: 'soft-light',
            backgroundImage: glare,
          }}
        />
      </motion.div>
    </div>
  );
}
