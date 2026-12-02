import { useState } from 'react';
import { Divider, HStack, Image, ScrollView, Spacer, Text, VStack, ZStack } from '../ui/primitives';
import { TopBar, TopBarSpacer } from '../ui/components/TopBar';
import { PillButton } from '../ui/components/PillButton';
import { PlantStatusCard } from '../ui/components/PlantStatusCard';
import { ProfileAvatar } from '../ui/components/ProfileAvatar';
import { HighlightCircle } from '../ui/components/HighlightCircle';
import { PhotoGrid } from '../ui/components/PhotoGrid';
import { plantArt } from '../ui/glyphs';
import { usePlantDetailViewModel } from '../viewmodels/usePlantDetailViewModel';

/**
 * A plant's page, laid out like an Instagram profile: photo, counts, bio, the seasons as highlights,
 * then everyone's photos as a grid. Swift: a `ScrollView` pushed on the tab's `NavigationStack`.
 */
export function PlantDetailScreen({ speciesId }: { speciesId: string }) {
  const { state, actions } = usePlantDetailViewModel(speciesId);
  const [isScrolled, setIsScrolled] = useState(false);
  const { species } = state;
  const toneColor = state.statusTone === 'invasive' ? 'invasive' : state.statusTone === 'native' ? 'botanical' : 'secondary';

  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <ScrollView onScrolledChange={setIsScrolled}>
        <VStack alignment="leading" spacing="none">
          <TopBarSpacer />
          {species && state.isRevealed ? (
            <>
              <VStack alignment="leading" spacing="m" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
                <HStack frame={{ maxWidth: 'infinity' }}>
                  <ProfileAvatar photoUrl={state.avatarUrl} art={plantArt(species.glyph, 40)} hasRing={state.isCollected} />
                  <Spacer />
                  {state.stats.map((stat) => (
                    <VStack key={stat.id} spacing="none" frame={{ width: 'profileStatWidth' }}>
                      <Text style="headline">{stat.value}</Text>
                      <Text style="subheadline">{stat.label}</Text>
                    </VStack>
                  ))}
                </HStack>

                <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
                  <Text style="headline">{species.commonName}</Text>
                  <Text style="subheadline" italic color="secondary">
                    {species.scientificName}
                  </Text>
                  <Text style="subheadline" weight="semibold" color={toneColor}>
                    {state.statusLine}
                  </Text>
                  <Text style="body">{species.fieldNote}</Text>
                </VStack>

                <PillButton
                  title={state.primaryTitle}
                  variant={state.isCollected ? 'secondary' : 'primary'}
                  fullWidth
                  onTap={actions.openCamera}
                />

                {state.status && <PlantStatusCard {...state.status} />}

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
          ) : (
            <VStack spacing="m" padding={{ horizontal: 'xl', top: 'xxxl' }} frame={{ maxWidth: 'infinity' }}>
              <ZStack frame={{ width: 'avatarProfile', height: 'avatarProfile' }} cornerRadius="full" background="secondaryBackground" stroke={{ dashed: true }}>
                <Text style="title" color="tertiary">
                  ?
                </Text>
              </ZStack>
              <Text style="title3">Not found yet</Text>
              <Text style="subheadline" color="secondary" multilineTextAlignment="center">
                Somewhere on campus. Photograph it to unlock this plant.
              </Text>
              <PillButton title="Find it" fullWidth onTap={actions.openCamera} />
            </VStack>
          )}
          <VStack frame={{ height: 'tabBarClearance' }} />
        </VStack>
      </ScrollView>
      <TopBar isScrolled={isScrolled} onBack={actions.back} title={state.handle} />
    </ZStack>
  );
}
