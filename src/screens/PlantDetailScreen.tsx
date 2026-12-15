import { useState } from 'react';
import { Divider, HStack, Image, Text, VStack, ZStack } from '../ui/primitives';
import { TopBarSpacer } from '../ui/components/TopBar';
import { TopBarScrollView } from '../ui/components/TopBarScrollView';
import { PillButton } from '../ui/components/PillButton';
import { ProfileTabRow, type ProfileTab } from '../ui/components/ProfileTabRow';
import { WhereaboutsSection } from '../ui/components/WhereaboutsSection';
import { PhotoCalendarSection } from '../ui/components/PhotoCalendarSection';
import { usePhotoCalendarViewModel } from '../viewmodels/usePhotoCalendarViewModel';
import { Chip } from '../ui/components/Chip';
import { StatsCard } from '../ui/components/StatsCard';
import { HighlightCircle } from '../ui/components/HighlightCircle';
import { PhotoGrid } from '../ui/components/PhotoGrid';
import { InfoSheet } from '../ui/components/InfoSheet';
import { DetailTable } from '../ui/components/DetailTable';
import { stitchPlantArt } from '../ui/glyphs';
import { metrics } from '../ui/tokens';
import { usePlantDetailViewModel } from '../viewmodels/usePlantDetailViewModel';
import { useWhereaboutsViewModel } from '../viewmodels/useWhereaboutsViewModel';

/**
 * A plant's page (Figma "PLANT PROFILE"): stitch art and name, counts on a drawn card, about, the seasons as
 * highlights, then everyone's photos as a grid. Swift: a `ScrollView` pushed on the tab's `NavigationStack`.
 */
export function PlantDetailScreen({ speciesId }: { speciesId: string }) {
  const { state, actions } = usePlantDetailViewModel(speciesId);
  const [isInfoExpanded, setIsInfoExpanded] = useState(false);
  const [tab, setTab] = useState<ProfileTab>('photos');
  const whereabouts = useWhereaboutsViewModel('plants', speciesId);
  const calendar = usePhotoCalendarViewModel(state.calendarPhotos, state.currentMonth);
  const { species } = state;
  const heroArt = species ? stitchPlantArt(species.glyph, metrics.stitchArt) : null;
  const toneColor = state.statusTone === 'invasive' ? 'invasive' : state.statusTone === 'native' ? 'botanical' : 'secondary';

  const infoSheet = species && state.isRevealed && state.status && (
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
        {state.summary && (
          <VStack alignment="leading" spacing="xs" frame={{ maxWidth: 'infinity' }}>
            <Text style="headline">About</Text>
            <Text style="subheadline">{state.summary}</Text>
            <Text style="caption" color="secondary">
              {state.summarySource}
            </Text>
          </VStack>
        )}
      </InfoSheet>
    </ZStack>
  );

  return (
    <TopBarScrollView onBack={actions.back} title={state.handle} overlay={infoSheet}>
      <VStack alignment="leading" spacing="none">
        <TopBarSpacer />
        {species && heroArt && state.isRevealed ? (
          <>
            <VStack alignment="leading" spacing="m" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
              {/* Figma "PLANT PROFILE": the stitch art in a drawn box beside the name. */}
              <HStack alignment="top" spacing="l" frame={{ maxWidth: 'infinity' }}>
                <ZStack
                  frame={{ width: 'stitchBox', height: 'stitchBox' }}
                  cornerRadius="s"
                  stroke={{ color: 'primary', width: 'regular' }}
                  onTap={actions.enlargeAvatar}
                  accessibilityLabel={`${species.commonName} photo`}
                >
                  <Image name={heroArt.name} scale={heroArt.scale} />
                </ZStack>
                <VStack alignment="leading" spacing="xs" frame={{ maxWidth: 'infinity' }}>
                  <Text style="title">{species.commonName}</Text>
                  <Text style="body">{species.scientificName}</Text>
                  <Text style="caption" color={toneColor}>
                    {state.statusLine}
                  </Text>
                  {state.isCollected && <Chip title="✓ in your codex" />}
                </VStack>
              </HStack>

              <StatsCard items={state.stats} />

              <VStack alignment="leading" spacing="xs" frame={{ maxWidth: 'infinity' }}>
                <Text style="title3">about</Text>
                <Text style="body">{species.fieldNote}</Text>
              </VStack>

              <PillButton title="Add photos" variant={state.addPhotosVariant} fullWidth onTap={actions.addPhotos} />

              <HStack spacing="l">
                {state.highlights.map((h) => (
                  <HighlightCircle key={h.id} label={h.label} photoUrl={h.photoUrl} />
                ))}
              </HStack>
            </VStack>

            <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'l' }}>
              <Divider />
              <ProfileTabRow
                selected={tab}
                showsCalendarTab={calendar.state.hasPhotos}
                showsMapTab={whereabouts.state.hasSightings}
                onSelect={setTab}
              />
              {tab === 'map' && whereabouts.state.hasSightings ? (
                <WhereaboutsSection
                  model={whereabouts.state.campus}
                  statusText={whereabouts.state.mapStatus}
                  camera={whereabouts.state.camera}
                  isCameraAnimated={whereabouts.state.isCameraAnimated}
                  pins={whereabouts.state.pins}
                  rows={whereabouts.state.rows}
                  selectedId={whereabouts.state.selectedId}
                  caption={whereabouts.state.caption}
                  onSelect={whereabouts.actions.select}
                  onCameraChange={whereabouts.actions.setCamera}
                  onBackgroundTap={whereabouts.actions.clearSelection}
                />
              ) : tab === 'calendar' && calendar.state.hasPhotos ? (
                <PhotoCalendarSection
                  months={calendar.state.months}
                  caption={calendar.state.caption}
                  monthTitle={calendar.state.monthTitle}
                  countLine={calendar.state.countLine}
                  photos={calendar.state.photos}
                  emptyLine={calendar.state.emptyLine}
                  onSelectMonth={calendar.actions.selectMonth}
                  onSelectPhoto={actions.openPhoto}
                />
              ) : (
                <PhotoGrid items={state.grid} onSelect={actions.openPhoto} />
              )}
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
            <PillButton title="Add photos" variant={state.addPhotosVariant} fullWidth onTap={actions.addPhotos} />
          </VStack>
        )}
        <VStack frame={{ height: 'tabBarClearance' }} />
      </VStack>
    </TopBarScrollView>
  );
}
