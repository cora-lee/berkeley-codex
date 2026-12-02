import { AnimatePresence } from 'framer-motion';
import { spring } from '../ui/motion';
import { lazy, Suspense } from 'react';
import { SafeAreaInset, Text, VStack, ZStack } from '../ui/primitives';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import type { MapAnnotation } from '../ui/components/CampusMapScene';
import { MapSpeciesPin } from '../ui/components/MapSpeciesPin';
import { MapMysteryPin } from '../ui/components/MapMysteryPin';
import { UserLocationDot } from '../ui/components/UserLocationDot';
import { MapZoomControl } from '../ui/components/MapZoomControl';
import { NearestPlantCard } from '../ui/components/NearestPlantCard';
import { Chip } from '../ui/components/Chip';
import { useMapViewModel } from '../viewmodels/useMapViewModel';

/**
 * Figma: "MAP VIEW" (Wireframes › Section 3 — Dithered). A 3D campus with plant pins and the nearest find.
 * Swift: `Map(position:) { Annotation… UserAnnotation() }` with overlays for zoom and the card.
 */
// three.js is only needed once the map is on screen; keep it out of the first bundle.
const CampusMapScene = lazy(() => import('../ui/components/CampusMapScene').then((m) => ({ default: m.CampusMapScene })));

export function MapScreen() {
  const { state, actions } = useMapViewModel();

  const annotations: MapAnnotation[] = [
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
            onTap={() => actions.selectPin(pin.id)}
          />
        ) : (
          <MapMysteryPin
            label={pin.kingdom === 'animals' ? 'Undiscovered animal' : 'Undiscovered plant'}
            isSelected={pin.id === state.selectedId}
            onTap={() => actions.selectPin(pin.id)}
          />
        ),
    })),
    { id: 'user', position: state.user, anchor: 'center', content: <UserLocationDot /> },
  ];

  return (
    <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <SafeAreaInset edge="top" />
      <ScreenHeader title={state.title} actionTitle="Camera" actionIcon="iconCamera" onAction={actions.openCamera} />
      <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ horizontal: 'xl', top: 'xxxl' }}>
        <ZStack
          frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
          background="mapGround"
          cornerRadius="xxl"
          stroke={{ width: 'hairline' }}
          clipped
        >
          {state.modelState.status === 'ready' ? (
            <Suspense fallback={<MapStatus text="LOADING CAMPUS…" />}>
              <CampusMapScene
                model={state.modelState.model}
                camera={state.camera}
                isCameraAnimated={state.isCameraAnimated}
                annotations={annotations}
                onCameraChange={actions.setCamera}
                onBackgroundTap={actions.clearSelection}
              />
            </Suspense>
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
            <VStack padding={{ top: 'l', leading: 'm' }}>
              {/* NATIVE: MapUserLocationButton() — see NATIVE_TODO.md */}
              <Chip title={state.locationLabel} variant={state.isLocationLive ? 'filled' : 'outline'} onTap={actions.recenterOnUser} />
            </VStack>
          </ZStack>
          <ZStack alignment="topTrailing" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} allowsHitTesting={false}>
            <VStack padding={{ top: 'l', trailing: 'm' }}>
              <MapZoomControl onZoomIn={actions.zoomIn} onZoomOut={actions.zoomOut} />
            </VStack>
          </ZStack>
          <ZStack alignment="bottom" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} allowsHitTesting={false}>
            <AnimatePresence mode="wait" initial={false}>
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
                  />
                </VStack>
              )}
            </AnimatePresence>
          </ZStack>
        </ZStack>
      </VStack>
      <VStack frame={{ height: 'tabBarClearance' }} />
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
