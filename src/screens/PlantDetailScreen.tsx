import { LazyVGrid, SafeAreaInset, ScrollView, Text, VStack, ZStack } from '../ui/primitives';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import { ResultBadge } from '../ui/components/ResultBadge';
import { DetailTable } from '../ui/components/DetailTable';
import { FieldNoteCard } from '../ui/components/FieldNoteCard';
import { PillButton } from '../ui/components/PillButton';
import { PlantHeroPhoto } from '../ui/components/PlantHeroPhoto';
import { PlantStatusCard } from '../ui/components/PlantStatusCard';
import { SectionHeader } from '../ui/components/SectionHeader';
import { SeasonPhotoTile } from '../ui/components/SeasonPhotoTile';
import { CommunityPhotoTile } from '../ui/components/CommunityPhotoTile';
import { usePlantDetailViewModel } from '../viewmodels/usePlantDetailViewModel';

/**
 * Plant entry: real photo, invasive / native status, details, the plant across the seasons,
 * and everyone else's photos of it. Swift: a `ScrollView` of sections pushed on the tab's `NavigationStack`.
 */
export function PlantDetailScreen({ speciesId }: { speciesId: string }) {
  const { state, actions } = usePlantDetailViewModel(speciesId);
  const { species } = state;

  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <ScrollView>
        <VStack alignment="leading" spacing="l" padding={{ horizontal: 'xl', bottom: 'xxl' }}>
          <SafeAreaInset edge="top" />
          <VStack frame={{ height: 'avatarSmall' }} />
          {species && state.isRevealed ? (
            <>
              <PlantHeroPhoto
                photo={state.hero}
                glyph={species.glyph}
                codexTag={state.codexTag}
                badge={state.statusBadge}
                caption={state.heroCaption}
              />
              <VStack alignment="leading" spacing="xxs">
                <Text style="caption2" tracking="title" color="accent">
                  {state.eyebrow}
                </Text>
                <Text style="title">{species.commonName}</Text>
                <Text style="subheadline" italic>
                  {species.scientificName}
                </Text>
              </VStack>
              {state.status && <PlantStatusCard {...state.status} />}
              {!state.isCollected && (
                <PillButton title="FIND IT · OPEN CAMERA +" size="large" fullWidth onTap={actions.openCamera} />
              )}
              <DetailTable rows={state.details} />
              <FieldNoteCard text={species.fieldNote} />
              {state.summary && (
                <VStack alignment="leading" spacing="xs" frame={{ maxWidth: 'infinity' }}>
                  <SectionHeader title="ABOUT" />
                  <Text style="footnote">{state.summary}</Text>
                  <Text style="caption2" color="secondary">
                    Wikipedia via iNaturalist · CC BY-SA
                  </Text>
                </VStack>
              )}
              <VStack alignment="leading" spacing="s" frame={{ maxWidth: 'infinity' }}>
                <SectionHeader title="THROUGH THE SEASONS" />
                <LazyVGrid columns={2} spacing="m">
                  {state.seasons.map((tile) => (
                    <SeasonPhotoTile
                      key={tile.id}
                      season={tile.label}
                      photoUrl={tile.photoUrl}
                      caption={tile.caption}
                      credit={tile.credit}
                    />
                  ))}
                </LazyVGrid>
              </VStack>
              {state.community.length > 0 && (
                <VStack alignment="leading" spacing="s" frame={{ maxWidth: 'infinity' }}>
                  <SectionHeader title={state.communityTitle} />
                  <LazyVGrid columns={3} spacing="s">
                    {state.community.map((tile) => (
                      <CommunityPhotoTile
                        key={tile.id}
                        photoUrl={tile.photoUrl}
                        handle={tile.handle}
                        caption={tile.caption}
                        credit={tile.credit}
                      />
                    ))}
                  </LazyVGrid>
                  <Text style="caption2" color="secondary">
                    Research-grade observations from around Berkeley, shared on iNaturalist under Creative Commons licences.
                  </Text>
                </VStack>
              )}
            </>
          ) : (
            <VStack spacing="l" frame={{ maxWidth: 'infinity' }}>
              <ResultBadge topLabel={state.statusBadge} bottomLabel={state.codexTag} />
              <VStack spacing="xxs">
                <Text style="caption2" tracking="title">
                  UNDISCOVERED
                </Text>
                <Text style="title">Not yet found</Text>
                <Text style="subheadline" italic multilineTextAlignment="center">
                  Somewhere on campus. Photograph it to unlock this entry.
                </Text>
              </VStack>
              <PillButton title="OPEN CAMERA +" size="large" fullWidth onTap={actions.openCamera} />
            </VStack>
          )}
          <VStack frame={{ height: 'tabBarClearance' }} />
        </VStack>
      </ScrollView>
      <VStack frame={{ maxWidth: 'infinity' }} background="background">
        <SafeAreaInset edge="top" />
        <ScreenHeader onBack={actions.back} />
      </VStack>
    </ZStack>
  );
}
