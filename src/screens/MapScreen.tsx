import { AnimatePresence } from 'framer-motion';
import { spring } from '../ui/motion';
import { lazy, Suspense, useRef } from 'react';
import { readImageFiles } from '../platform/camera';
import { SafeAreaInset, Text, VStack, ZStack } from '../ui/primitives';
import { metrics, spacing } from '../ui/tokens';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import type { MapAnnotation } from '../ui/components/useMapCamera';
import { CampusMapCanvas } from '../ui/components/CampusMapCanvas';
import { MapSpeciesPin } from '../ui/components/MapSpeciesPin';
import { MapMysteryPin } from '../ui/components/MapMysteryPin';
import { MapClusterPin } from '../ui/components/MapClusterPin';
import { UserLocationDot } from '../ui/components/UserLocationDot';
import { MapZoomControl } from '../ui/components/MapZoomControl';
import { NearestPlantCard } from '../ui/components/NearestPlantCard';
import { Chip } from '../ui/components/Chip';
import { PillButton } from '../ui/components/PillButton';
import { MapReportPin } from '../ui/components/MapReportPin';
import { QuestSpotPin } from '../ui/components/QuestSpotPin';
import { QuestSpotCard } from '../ui/components/QuestSpotCard';
import { SiteReportCard } from '../ui/components/SiteReportCard';
import { SiteIssueCard } from '../ui/components/SiteIssueCard';
import { MapHazardLabel } from '../ui/components/MapHazardLabel';
import { WeatherAlertBanner } from '../ui/components/WeatherAlertBanner';
import { useMapViewModel } from '../viewmodels/useMapViewModel';

/**
 * Figma: "MAP VIEW" (Wireframes › Section 3 — Dithered). A 3D campus with plant pins and the nearest find.
 * Swift: `Map(position:) { Annotation… UserAnnotation() }` with overlays for zoom and the card.
 */
// three.js is only needed once the map is on screen; keep it out of the first bundle.
const CampusMapScene = lazy(() => import('../ui/components/CampusMapScene').then((m) => ({ default: m.CampusMapScene })));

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
            hasOpenRequest={pin.hasOpenRequest}
            onTap={() => actions.selectPin(pin.id)}
          />
        ) : (
          <MapMysteryPin
            label={pin.kingdom === 'animals' ? 'Undiscovered animal' : 'Undiscovered plant'}
            isSelected={pin.id === state.selectedId}
            hasOpenRequest={pin.hasOpenRequest}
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
    ...state.questPins.map((pin): MapAnnotation => ({
      id: pin.id,
      position: pin.position,
      anchor: 'center',
      content: (
        <QuestSpotPin
          number={pin.number}
          tint={pin.tint}
          isDone={pin.isDone}
          isSelected={pin.id === state.selectedId}
          accessibilityLabel={pin.accessibilityLabel}
          onTap={() => actions.selectQuestSpot(pin.id)}
        />
      ),
    })),
    ...(state.reportSpotPin
      ? [{ id: 'reportSpot', position: state.reportSpotPin, anchor: 'center', content: <MapReportPin label="Report spot" /> } satisfies MapAnnotation]
      : []),
    { id: 'user', position: state.user, anchor: 'center', content: <UserLocationDot /> },
  ];

  // Building names keep clear of the controls along the top and the card along the bottom.
  const labelInsets = {
    top: spacing.l + metrics.zoomControlHeight,
    bottom: state.report
      ? state.report.step === 'placing'
        ? metrics.mapCardClearance
        : metrics.mapReportClearance
      : state.issue
        ? metrics.mapIssueClearance
        : state.card || state.questCard
          ? metrics.mapCardClearance
          : metrics.mapReportButtonClearance,
  };

  return (
    <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <SafeAreaInset edge="top" />
      <ScreenHeader title={state.title} actionTitle="Camera" actionIcon="iconCamera" onAction={actions.openCamera} />
      <VStack spacing="m" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ horizontal: 'xl', top: state.alert ? 'm' : 'xxxl' }}>
        {state.alert && (
          <WeatherAlertBanner tone={state.alert.response} title={state.alert.title} body={state.alert.body} source={state.alert.source} />
        )}
        <ZStack
          frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
          background="mapGround"
          cornerRadius="xxl"
          stroke={{ width: 'hairline' }}
          clipped
        >
          {state.modelState.status === 'ready' ? (
            state.mapStyle === 'dotMatrix' || state.mapStyle === 'crossStitch' || state.mapStyle === 'illustrated' ? (
              state.mapStyle !== 'illustrated' && !state.raster ? (
                <MapStatus text="Stitching campus…" />
              ) : (
                <CampusMapCanvas
                  model={state.modelState.model}
                  raster={state.raster}
                  rendering={state.mapStyle}
                  camera={state.camera}
                  isCameraAnimated={state.isCameraAnimated}
                  annotations={annotations}
                  labels={state.labels}
                  labelInsets={labelInsets}
                  hazardAreas={state.hazardAreas}
                  onCameraChange={actions.setCamera}
                  onBackgroundTap={actions.clearSelection}
                />
              )
            ) : (
              <Suspense fallback={<MapStatus text="LOADING CAMPUS…" />}>
                <CampusMapScene
                  model={state.modelState.model}
                  rendering={state.mapStyle === 'pixel3D' ? 'pixel' : state.mapStyle === 'inkDither' ? 'inkDither' : 'realistic'}
                  camera={state.camera}
                  isCameraAnimated={state.isCameraAnimated}
                  annotations={annotations}
                  labels={state.labels}
                  labelInsets={labelInsets}
                  hazardAreas={state.hazardAreas}
                  onCameraChange={actions.setCamera}
                  onBackgroundTap={actions.clearSelection}
                />
              </Suspense>
            )
          ) : (
            <MapStatus text={state.modelState.status === 'loading' ? 'Loading campus…' : 'Campus map unavailable'} />
          )}
          {/* The stroke sits above the scene so the rounded edge stays crisp. */}
          <VStack
            frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
            cornerRadius="xxl"
            stroke={{ width: 'hairline' }}
            allowsHitTesting={false}
          />
          <ZStack alignment="topLeading" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} allowsHitTesting={false}>
            <VStack alignment="leading" spacing="xs" padding={{ top: 'l', leading: 'm' }}>
              {/* EXPLORATION: map style switcher. Remove once a style is chosen. */}
              <Chip title={state.mapStyleLabel} size="mini" onTap={actions.cycleMapStyle} />
            </VStack>
          </ZStack>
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
                    recipient={state.report.recipient}
                    canSend={state.report.canSend}
                    photoUrls={state.report.photoUrls}
                    canAddPhoto={state.report.canAddPhoto}
                    sentSummary={state.report.sentSummary}
                    onToggle={actions.toggleReportProblem}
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

function MapStatus({ text }: { text: string }) {
  return (
    <Text style="caption" tracking="label" color="secondary">
      {text}
    </Text>
  );
}
