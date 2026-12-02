import type { ReactNode } from 'react';
import { AnimatePresence } from 'framer-motion';
import { HStack, Image, ScrollView, Spacer, Text, VStack } from '../primitives';
import { spring } from '../motion';
import type { ColorToken } from '../tokens';
import type { PlantStatusTone } from './PlantStatusCard';

export interface InfoSheetProps {
  tone: PlantStatusTone;
  /** e.g. "Invasive · Cal-IPC high" or "California native" */
  title: string;
  /** e.g. "Fagaceae · Blooms March – May" */
  subtitle: string;
  isExpanded: boolean;
  onToggle: () => void;
  /** Full details, shown when expanded. */
  children: ReactNode;
}

const tint: Record<PlantStatusTone, ColorToken> = { invasive: 'invasive', native: 'botanical', introduced: 'secondary' };
const mark: Record<PlantStatusTone, string> = { invasive: '!', native: '✓', introduced: 'i' };

/**
 * Floating card at the bottom of a plant or animal profile: the status at a glance, tap to open every detail.
 * Swift: an always-on `.sheet` with `.presentationDetents([.height(collapsed), .large])`,
 * `.presentationBackgroundInteraction(.enabled(upThrough: .height(collapsed)))` and `.interactiveDismissDisabled()`.
 */
export function InfoSheet({ tone, title, subtitle, isExpanded, onToggle, children }: InfoSheetProps) {
  return (
    <VStack frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'm', bottom: 'l' }}>
      {/* NATIVE: sheet detents and drag-to-resize — see NATIVE_TODO.md */}
      <VStack
        alignment="leading"
        frame={{ maxWidth: 'infinity' }}
        background="surface"
        cornerRadius="l"
        stroke={{ color: 'separator' }}
        shadow="raised"
        clipped
      >
        <HStack
          spacing="m"
          padding="m"
          frame={{ maxWidth: 'infinity' }}
          onTap={onToggle}
          accessibilityLabel={isExpanded ? 'Hide details' : `${title}. Show details`}
          whileTap={{ scale: 0.98 }}
        >
          <VStack frame={{ width: 'icon', height: 'icon' }} background={tint[tone]} cornerRadius="full">
            <Text style="caption" color="onAccent" frame={{ maxWidth: 'infinity' }} multilineTextAlignment="center">
              {mark[tone]}
            </Text>
          </VStack>
          <VStack alignment="leading" spacing="none" frame={{ maxWidth: 'infinity' }}>
            <Text style="subheadline" weight="semibold" color={tint[tone]} lineLimit={1}>
              {title}
            </Text>
            <Text style="footnote" color="secondary" lineLimit={1}>
              {subtitle}
            </Text>
          </VStack>
          <Spacer />
          <VStack initial={false} animate={{ rotate: isExpanded ? -90 : 90 }} transition={spring('smooth')}>
            <Image name="iconBack" foreground="secondary" />
          </VStack>
        </HStack>
        <AnimatePresence initial={false}>
          {isExpanded && (
            <VStack
              key="details"
              frame={{ maxWidth: 'infinity' }}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1, transition: spring('presentation') }}
              exit={{ height: 0, opacity: 0, transition: spring('smooth') }}
            >
              <ScrollView fitsContent frame={{ maxWidth: 'infinity', maxHeight: 'infoSheetContentMaxHeight' }}>
                <VStack alignment="leading" spacing="l" padding={{ horizontal: 'm', bottom: 'l' }} frame={{ maxWidth: 'infinity' }}>
                  {children}
                </VStack>
              </ScrollView>
            </VStack>
          )}
        </AnimatePresence>
      </VStack>
    </VStack>
  );
}
