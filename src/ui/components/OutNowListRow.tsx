import { HStack, Image, RemoteImage, Text, VStack, ZStack } from '../primitives';
import type { SeasonalPhase } from '../../models/Seasonality';
import type { GlyphArt } from '../glyphs';
import { phaseTint } from '../seasonTints';
import { spring } from '../motion';

/** Swift: `struct OutNowListRowData: Identifiable`. */
export interface OutNowListRowData {
  id: string;
  targetId: string;
  title: string;
  /** e.g. "After rain", "Just blooming". */
  caption: string;
  phase: SeasonalPhase;
  photoUrl: string | null;
  /** Stitch art when there is no photo, or null for "?". */
  art: GlyphArt | null;
  isCollected: boolean;
}

export interface OutNowListRowProps {
  item: OutNowListRowData;
  onTap: () => void;
}

/**
 * EXPLORATION: one thing that is out now as a list row: ringed thumbnail, name, caption in the phase colour, chevron.
 * Swift: a `NavigationLink` label, `HStack { Thumb; VStack { Text; Text }; Spacer(); Image(systemName: "chevron.right") }`.
 */
export function OutNowListRow({ item, onTap }: OutNowListRowProps) {
  return (
    <HStack
      spacing="m"
      padding={{ horizontal: 'l', vertical: 's' }}
      frame={{ maxWidth: 'infinity' }}
      onTap={onTap}
      accessibilityLabel={`${item.title}, ${item.caption}${item.isCollected ? '' : ', not in your codex yet'}`}
      whileTap={{ opacity: 0.6 }}
      transition={spring('snappy')}
    >
      <ZStack
        frame={{ width: 'outNowRowThumb', height: 'outNowRowThumb' }}
        cornerRadius="full"
        padding="xxxs"
        stroke={{ color: phaseTint[item.phase], width: 'emphasis', dashed: !item.isCollected }}
      >
        <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} cornerRadius="full" background="secondaryBackground" clipped>
          {item.photoUrl ? (
            <RemoteImage url={item.photoUrl} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} description={item.title} />
          ) : item.art ? (
            <Image name={item.art.name} scale={item.art.scale} />
          ) : (
            <Text style="headline" color="secondary">
              ?
            </Text>
          )}
        </ZStack>
      </ZStack>
      <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
        <Text style="subheadline" weight="semibold" lineLimit={1}>
          {item.title}
        </Text>
        <Text style="footnote" color={phaseTint[item.phase]} lineLimit={1}>
          {item.caption}
        </Text>
      </VStack>
      <Image name="iconChevron" foreground="tertiary" />
    </HStack>
  );
}
