import { AnimatePresence } from 'framer-motion';
import { spring } from '../ui/motion';
import { useRef } from 'react';
import { readImageFiles } from '../platform/camera';
import { HStack, SafeAreaInset, Spacer, VStack, ZStack } from '../ui/primitives';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import type { MapAnnotation } from '../ui/components/useMapCamera';
import { MapSpeciesPin } from '../ui/components/MapSpeciesPin';
import { MapMysteryPin } from '../ui/components/MapMysteryPin';
import { MapClusterPin } from '../ui/components/MapClusterPin';
import { MapZoomControl } from '../ui/components/MapZoomControl';
import { NearestPlantCard } from '../ui/components/NearestPlantCard';
import { Chip } from '../ui/components/Chip';
import { PillButton } from '../ui/components/PillButton';
import { MapReportPin } from '../ui/components/MapReportPin';
import { QuestTrailPin } from '../ui/components/QuestTrailPin';
import { QuestPhotoPin } from '../ui/components/QuestPhotoPin';
import { QuestBadgePin } from '../ui/components/QuestBadgePin';
import { QuestOfferCard } from '../ui/components/QuestOfferCard';
import { MapInkYouDot } from '../ui/components/MapInkYouDot';
import { PaintedCampusMap } from '../ui/components/PaintedCampusMap';
import { QuestSpotCard } from '../ui/components/QuestSpotCard';
import { SiteReportCard } from '../ui/components/SiteReportCard';
import { SiteIssueCard } from '../ui/components/SiteIssueCard';
import { MapHazardLabel } from '../ui/components/MapHazardLabel';
import { WeatherAlertBanner } from '../ui/components/WeatherAlertBanner';
import { useMapViewModel } from '../viewmodels/useMapViewModel';

/**
 * Figma: "MAP VIEW". The painted campus with plant pins, the quests layer and the nearest find.
 * Swift: the painting in a `ZStack` with annotations placed by the geo→art fit, plus overlays for zoom and the card.
 */

export function MapScreen() {
  const { state, actions } = useMapViewModel();
  // Hidden file input for report photos. On iPhone it offers Take Photo or Photo Library.
  const photoInput = useRef<HTMLInputElement | null>(null);
  const onPhotosPicked = async () => {
    const input = photoInput.current;
    const files = Array.from(input?.files ?? []);
    if (!input || files.length === 0) return;
    input.value = '';
    const photos = await readImageFiles(files);
    actions.addReportPhotos(photos.map((photo) => photo.url));
  };

  const annotations: MapAnnotation[] = [
    // Hazard names first, so pins draw over them.
    ...state.hazardLabels.map((label): MapAnnotation => ({
      id: label.id,
      position: label.position,
      anchor: 'center',
      content: <MapHazardLabel text={label.text} tone={label.tone} />,
    })),
    ...state.pins.map((pin): MapAnnotation => ({
      id: pin.id,
      position: pin.position,
      anchor: pin.kind === 'collected' ? 'bottom' : 'center',
      content:
        pin.kind === 'collected' ? (
          <MapSpeciesPin
            art={pin.art}
            artScale={pin.artScale}
            tint={pin.tint}
            title={pin.title}
            showsTitle={state.showsPinTitles}
            isSelected={pin.id === state.selectedId}
            requestTag={pin.requestTag}
            onTap={() => actions.selectPin(pin.id)}
          />
        ) : (
          <MapMysteryPin
            label={pin.kingdom === 'animals' ? 'Undiscovered animal' : 'Undiscovered plant'}
            isSelected={pin.id === state.selectedId}
            requestTag={pin.requestTag}
            onTap={() => actions.selectPin(pin.id)}
          />
        ),
    })),
    ...state.clusters.map((cluster): MapAnnotation => ({
      id: cluster.id,
      position: cluster.position,
      anchor: 'center',
      content: (
        <MapClusterPin
          count={cluster.count}
          tints={cluster.tints}
          label={cluster.accessibilityLabel}
          onTap={() => actions.openCluster(cluster.id)}
        />
      ),
    })),
    ...state.reportPins.map((pin): MapAnnotation => ({
      id: pin.id,
      position: pin.position,
      anchor: 'center',
      content: (
        <MapReportPin
          label={pin.label}
          state={pin.state}
          isSelected={pin.id === state.selectedId}
          onTap={() => actions.selectReportPin(pin.id)}
        />
      ),
    })),
    // The quests layer: each quest on offer as its badge, in the middle of its route.
    ...state.questBadgePins.map((pin): MapAnnotation => ({
      id: pin.id,
      position: pin.position,
      anchor: 'center',
      zPriority: 'max',
      content: (
        <QuestBadgePin
          theme={pin.theme}
          caption={pin.caption}
          isSelected={pin.isDyed}
          accessibilityLabel={pin.accessibilityLabel}
          onTap={() => actions.selectQuest(pin.questId)}
        />
      ),
    })),
    // The picked quest: your photos pinned where you took them, ink dots for the spots still to find.
    ...state.questPins.map((pin): MapAnnotation => ({
      id: pin.id,
      position: pin.position,
      anchor: 'center',
      zPriority: 'max',
      content: pin.photoUrl ? (
        <QuestPhotoPin number={pin.number} photoUrl={pin.photoUrl} description={pin.accessibilityLabel} onTap={() => actions.selectQuestSpot(pin.id)} />
      ) : (
        <QuestTrailPin
          number={pin.number}
          state={pin.state}
          tint="ink"
          accessibilityLabel={pin.accessibilityLabel}
          onTap={() => actions.selectQuestSpot(pin.id)}
        />
      ),
    })),
    ...(state.reportSpotPin
      ? [{ id: 'reportSpot', position: state.reportSpotPin, anchor: 'center', content: <MapReportPin label="Report spot" /> } satisfies MapAnnotation]
      : []),
    { id: 'user', position: state.user, anchor: 'center', content: <MapInkYouDot /> },
  ];

  return (
    <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <SafeAreaInset edge="top" />
      <ScreenHeader title={state.title} actionTitle="open camera +" onAction={actions.openCamera} />
      <VStack spacing="m" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ horizontal: 'xl', top: state.alert ? 'm' : 'xxxl' }}>
        {state.alert && (
          <WeatherAlertBanner tone={state.alert.response} title={state.alert.title} body={state.alert.body} source={state.alert.source} />
        )}
        {/* Layer chips: which pins and routes show. Swift: toggle-style `Button`s in an `HStack` above the `Map`. */}
        <HStack spacing="xs" frame={{ maxWidth: 'infinity' }}>
          <Chip title="plants" variant={state.showsPlants ? 'filled' : 'outline'} onTap={() => actions.toggleKingdom('plants')} />
          <Chip title="animals" variant={state.showsAnimals ? 'filled' : 'outline'} onTap={() => actions.toggleKingdom('animals')} />
          <Chip title="quests" variant={state.showsQuests ? 'filled' : 'outline'} onTap={actions.toggleQuests} />
          <Chip title="maintenance" variant={state.showsMaintenance ? 'filled' : 'outline'} onTap={actions.toggleMaintenance} />
          <Spacer />
        </HStack>
        <ZStack
          frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
          background="mapGround"
          cornerRadius="xxl"
          stroke={{ width: 'hairline' }}
          clipped
        >
          <PaintedCampusMap
            camera={state.camera}
            isCameraAnimated={state.isCameraAnimated}
            annotations={annotations}
            routes={state.questRoutes}
            hazardAreas={state.hazardAreas}
            onCameraChange={actions.setCamera}
            onBackgroundTap={actions.clearSelection}
          />
          {/* The stroke sits above the scene so the rounded edge stays crisp. */}
          <VStack
            frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
            cornerRadius="xxl"
            stroke={{ width: 'hairline' }}
            allowsHitTesting={false}
          />
          <ZStack alignment="topTrailing" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} allowsHitTesting={false}>
            <VStack padding={{ top: 'l', trailing: 'm' }}>
              <MapZoomControl onZoomIn={actions.zoomIn} onZoomOut={actions.zoomOut} />
            </VStack>
          </ZStack>
          {state.showsPlacementPin && (
            // The map's centre is the camera target, so the pin marks exactly the spot that will be sent.
            // Swift: an overlay centred on the `Map`, reading `MapCameraUpdateContext.region.center` on `.onMapCameraChange`.
            <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} allowsHitTesting={false}>
              <MapReportPin label="Report spot" />
            </ZStack>
          )}
          <ZStack alignment="bottom" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} allowsHitTesting={false}>
            <AnimatePresence mode="wait" initial={false}>
              {state.report && (
                <VStack
                  key="report"
                  frame={{ maxWidth: 'infinity' }}
                  padding={{ horizontal: 'm', bottom: 'xl' }}
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: spring('reveal') }}
                  exit={{ opacity: 0, y: 10, scale: 0.98, transition: spring('snappy') }}
                >
                  <SiteReportCard
                    step={state.report.step}
                    placeTitle={state.report.placeTitle}
                    locationNote={state.report.locationNote}
                    isSpotPinned={state.report.isSpotPinned}
                    canChangeSpot={state.report.canChangeSpot}
                    problems={state.report.problems}
                    note={state.report.note}
                    noteMaxLength={state.report.noteMaxLength}
                    recipient={state.report.recipient}
                    canSend={state.report.canSend}
                    photoUrls={state.report.photoUrls}
                    canAddPhoto={state.report.canAddPhoto}
                    sentSummary={state.report.sentSummary}
                    onToggle={actions.toggleReportProblem}
                    onNoteChange={actions.setReportNote}
                    onChangeSpot={actions.changeReportSpot}
                    onConfirmSpot={actions.confirmReportSpot}
                    onCancelSpot={actions.cancelReportSpot}
                    onUseMyLocation={actions.useMyLocationForReport}
                    onAddPhoto={() => photoInput.current?.click()}
                    onRemovePhoto={actions.removeReportPhoto}
                    onSend={actions.sendReport}
                    onCancel={actions.closeReport}
                    onDone={actions.closeReport}
                  />
                </VStack>
              )}
              {state.card && (
                <VStack
                  key={state.card.pinId}
                  frame={{ maxWidth: 'infinity' }}
                  padding={{ horizontal: 'm', bottom: 'xl' }}
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: spring('reveal') }}
                  exit={{ opacity: 0, y: 10, scale: 0.98, transition: spring('snappy') }}
                >
                  <NearestPlantCard
                    eyebrow={state.card.eyebrow}
                    title={state.card.title}
                    subtitle={state.card.subtitle}
                    footnote={state.card.footnote}
                    art={state.card.art}
                    photoUrl={state.card.photoUrl}
                    primaryTitle={state.card.primaryTitle}
                    onPrimary={actions.openDetails}
                    secondaryTitle="Directions"
                    onSecondary={actions.showDirections}
                    isSecondaryEnabled={state.card.canGetDirections}
                    alertNote={state.card.alertNote}
                    openRequest={state.card.openRequest}
                    onViewRequest={actions.viewOpenRequest}
                    onRequestMaintenance={actions.requestMaintenanceForSelection}
                  />
                </VStack>
              )}
              {state.questCard && (
                <VStack
                  key={state.questCard.spotId}
                  frame={{ maxWidth: 'infinity' }}
                  padding={{ horizontal: 'm', bottom: 'xl' }}
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: spring('reveal') }}
                  exit={{ opacity: 0, y: 10, scale: 0.98, transition: spring('snappy') }}
                >
                  <QuestSpotCard
                    eyebrow={state.questCard.eyebrow}
                    title={state.questCard.title}
                    prompt={state.questCard.prompt}
                    footnote={state.questCard.footnote}
                    theme={state.questCard.theme}
                    photoUrl={state.questCard.photoUrl}
                    primaryTitle={state.questCard.primaryTitle}
                    isPrimaryEnabled={state.questCard.isPrimaryEnabled}
                    alertNote={state.questCard.alertNote}
                    onPrimary={actions.photographQuestSpot}
                    onViewQuest={actions.openSelectedQuest}
                  />
                </VStack>
              )}
              {state.questOffer && (
                <VStack
                  key={state.questOffer.questId}
                  frame={{ maxWidth: 'infinity' }}
                  padding={{ horizontal: 'm', bottom: 'xl' }}
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: spring('reveal') }}
                  exit={{ opacity: 0, y: 10, scale: 0.98, transition: spring('snappy') }}
                >
                  <QuestOfferCard
                    theme={state.questOffer.theme}
                    isEarned={state.questOffer.isEarned}
                    eyebrow={state.questOffer.eyebrow}
                    title={state.questOffer.title}
                    summary={state.questOffer.summary}
                    routeLine={state.questOffer.routeLine}
                    primaryTitle={state.questOffer.primaryTitle}
                    onPrimary={actions.continueSelectedQuest}
                    onDetails={actions.openSelectedQuestDetails}
                  />
                </VStack>
              )}
              {state.issue && (
                <VStack
                  key={state.issue.reportId}
                  frame={{ maxWidth: 'infinity' }}
                  padding={{ horizontal: 'm', bottom: 'xl' }}
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: spring('reveal') }}
                  exit={{ opacity: 0, y: 10, scale: 0.98, transition: spring('snappy') }}
                >
                  <SiteIssueCard
                    eyebrow={state.issue.eyebrow}
                    title={state.issue.title}
                    note={state.issue.note}
                    subtitle={state.issue.subtitle}
                    footnote={state.issue.footnote}
                    photoUrl={state.issue.photoUrl}
                    answer={state.issue.answer}
                    checksNote={state.issue.checksNote}
                    onAnswer={actions.answerIssue}
                  />
                </VStack>
              )}
              {state.showsReportButton && (
                <VStack
                  key="reportButton"
                  frame={{ maxWidth: 'infinity' }}
                  padding={{ horizontal: 'm', bottom: 'xl' }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0, transition: spring('reveal') }}
                  exit={{ opacity: 0, y: 10, transition: spring('snappy') }}
                >
                  <PillButton title="Request maintenance" size="large" fullWidth onTap={actions.startReport} />
                </VStack>
              )}
            </AnimatePresence>
          </ZStack>
        </ZStack>
      </VStack>
      <VStack frame={{ height: 'tabBarClearance' }} />
      {/* NATIVE: PhotosPicker / camera for report photos — see NATIVE_TODO.md. */}
      <input ref={photoInput} type="file" accept="image/*" multiple hidden onChange={() => void onPhotosPicked()} />
    </VStack>
  );
}
