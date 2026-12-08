import { useState } from 'react';
import { Divider, HStack, Spacer, Text, VStack, ZStack } from '../ui/primitives';
import { TopBarSpacer } from '../ui/components/TopBar';
import { TopBarScrollView } from '../ui/components/TopBarScrollView';
import { PillButton } from '../ui/components/PillButton';
import { ProfileTabRow, type ProfileTab } from '../ui/components/ProfileTabRow';
import { WhereaboutsSection } from '../ui/components/WhereaboutsSection';
import { PhotoCalendarSection } from '../ui/components/PhotoCalendarSection';
import { usePhotoCalendarViewModel } from '../viewmodels/usePhotoCalendarViewModel';
import { ProfileAvatar } from '../ui/components/ProfileAvatar';
import { HighlightCircle } from '../ui/components/HighlightCircle';
import { PhotoGrid } from '../ui/components/PhotoGrid';
import { InfoSheet } from '../ui/components/InfoSheet';
import { DetailTable } from '../ui/components/DetailTable';
import { plantArt } from '../ui/glyphs';
import { usePlantDetailViewModel } from '../viewmodels/usePlantDetailViewModel';
import { useWhereaboutsViewModel } from '../viewmodels/useWhereaboutsViewModel';

/**
 * A plant's page, laid out like an Instagram profile: photo, counts, bio, the seasons as highlights,
 * then everyone's photos as a grid. Swift: a `ScrollView` pushed on the tab's `NavigationStack`.
 */
export function PlantDetailScreen({ speciesId }: { speciesId: string }) {
  const { state, actions } = usePlantDetailViewModel(speciesId);
  const [isInfoExpanded, setIsInfoExpanded] = useState(false);
  const [tab, setTab] = useState<ProfileTab>('photos');
  const whereabouts = useWhereaboutsViewModel('plants', speciesId);
  const calendar = usePhotoCalendarViewModel(state.calendarPhotos, state.currentMonth);
  const { species } = state;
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
        {species && state.isRevealed ? (
          <>
            <VStack alignment="leading" spacing="m" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
              <HStack frame={{ maxWidth: 'infinity' }}>
                <ProfileAvatar
                  photoUrl={state.avatarUrl}
                  art={plantArt(species.glyph, 40)}
                  hasRing={state.isCollected}
                  onTap={actions.enlargeAvatar}
                />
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
