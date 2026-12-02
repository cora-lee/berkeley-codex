import { useState } from 'react';
import { Divider, HStack, Image, ScrollView, Spacer, Text, VStack, ZStack } from '../ui/primitives';
import { TopBar, TopBarSpacer } from '../ui/components/TopBar';
import { PillButton } from '../ui/components/PillButton';
import { ProfileAvatar } from '../ui/components/ProfileAvatar';
import { HighlightCircle } from '../ui/components/HighlightCircle';
import { PhotoGrid } from '../ui/components/PhotoGrid';
import { InfoSheet } from '../ui/components/InfoSheet';
import { DetailTable } from '../ui/components/DetailTable';
import { useAnimalDetailViewModel } from '../viewmodels/useAnimalDetailViewModel';

/**
 * An animal's page, the same Instagram-profile layout as a plant: photo, counts, bio, seasons, then a photo grid.
 * Swift: a `ScrollView` pushed on the tab's `NavigationStack`.
 */
export function AnimalDetailScreen({ animalId }: { animalId: string }) {
  const { state, actions } = useAnimalDetailViewModel(animalId);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isInfoExpanded, setIsInfoExpanded] = useState(false);
  const { animal } = state;
  const toneColor = state.statusTone === 'native' ? 'botanical' : 'secondary';

  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <ScrollView onScrolledChange={setIsScrolled}>
        <VStack alignment="leading" spacing="none">
          <TopBarSpacer />
          {animal && (
            <>
              <VStack alignment="leading" spacing="m" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
                <HStack frame={{ maxWidth: 'infinity' }}>
                  <ProfileAvatar photoUrl={state.avatarUrl} art={state.art} hasRing={state.isCollected} />
                  <Spacer />
                  {state.stats.map((stat) => (
                    <VStack key={stat.id} spacing="none" frame={{ width: 'profileStatWidth' }}>
                      <Text style="headline">{stat.value}</Text>
                      <Text style="subheadline">{stat.label}</Text>
                    </VStack>
                  ))}
                </HStack>

                <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
                  <Text style="headline">{animal.commonName}</Text>
                  <Text style="subheadline" italic color="secondary">
                    {animal.scientificName}
                  </Text>
                  <Text style="subheadline" weight="semibold" color={toneColor}>
                    {state.statusLine}
                  </Text>
                  <Text style="body">{animal.fieldNote}</Text>
                </VStack>

                <PillButton
                  title={state.primaryTitle}
                  variant={state.isCollected ? 'secondary' : 'primary'}
                  fullWidth
                  onTap={actions.primary}
                />

                <HStack spacing="l">
                  {state.highlights.map((h) => (
                    <HighlightCircle key={h.id} label={h.label} photoUrl={h.photoUrl} />
                  ))}
                </HStack>
              </VStack>

              <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'l' }}>
                <Divider />
                <VStack frame={{ maxWidth: 'infinity' }} padding={{ vertical: 's' }}>
                  <Image name="iconGrid" foreground="primary" />
                </VStack>
                <PhotoGrid items={state.grid} />
              </VStack>
            </>
          )}
          <VStack frame={{ height: 'tabBarClearance' }} />
        </VStack>
      </ScrollView>
      {animal && state.status && (
        <>
          <ZStack alignment="bottom" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} allowsHitTesting={false}>
            <InfoSheet
              tone={state.status.tone}
              title={state.status.title}
              subtitle={state.infoSubtitle}
              isExpanded={isInfoExpanded}
              onToggle={() => setIsInfoExpanded((v) => !v)}
            >
              <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }}>
                <Text style="subheadline">{state.status.body}</Text>
                {state.status.action && (
                  <Text style="subheadline" weight="semibold">
                    {state.status.action}
                  </Text>
                )}
                {state.status.source && (
                  <Text style="caption" color="secondary">
                    {state.status.source}
                  </Text>
                )}
              </VStack>
              <DetailTable rows={state.details} />
              <Text style="caption" color="secondary">
                {state.photoSource}
              </Text>
            </InfoSheet>
          </ZStack>
        </>
      )}
      <TopBar isScrolled={isScrolled} onBack={actions.back} title={state.handle} />
    </ZStack>
  );
}
