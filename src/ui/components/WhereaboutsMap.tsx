import { lazy, Suspense } from 'react';
import { Text, VStack, ZStack } from '../primitives';
import type { CampusModel, MapCamera } from '../../models/CampusMap';
import type { MapAnnotation } from './useMapCamera';
import { MapSpeciesPin } from './MapSpeciesPin';
import type { WhereaboutsPinContent } from '../../viewmodels/useWhereaboutsViewModel';

// three.js loads only when a profile's map tab is opened.
const CampusMapScene = lazy(() => import('./CampusMapScene').then((m) => ({ default: m.CampusMapScene })));

export interface WhereaboutsMapProps {
  /** Null while loading or when the campus could not be loaded; `statusText` says which. */
  model: CampusModel | null;
  statusText: string;
  camera: MapCamera;
  isCameraAnimated: boolean;
  pins: WhereaboutsPinContent[];
  selectedId: string | null;
  onSelectPin: (id: string) => void;
  onCameraChange: (camera: MapCamera) => void;
  onBackgroundTap: () => void;
}

/**
 * The campus with only one plant's or animal's pins, edge to edge where the photo grid was.
 * Swift: `Map(position: $camera) { ForEach(pins) { Annotation(…) { MapSpeciesPin(…) } } }.frame(height: 393)`.
 */
export function WhereaboutsMap({ model, statusText, camera, isCameraAnimated, pins, selectedId, onSelectPin, onCameraChange, onBackgroundTap }: WhereaboutsMapProps) {
  const annotations: MapAnnotation[] = pins.map((pin) => ({
    id: pin.id,
    position: pin.position,
    anchor: 'bottom',
    content: (
      <MapSpeciesPin
        art={pin.art}
        artScale={pin.artScale}
        tint={pin.tint}
        title={pin.label}
        showsTitle
        isSelected={pin.id === selectedId}
        onTap={() => onSelectPin(pin.id)}
      />
    ),
  }));

  return (
    <ZStack frame={{ maxWidth: 'infinity', height: 'whereaboutsMapHeight' }} background="mapGround" clipped>
      {model ? (
        <Suspense fallback={<Status text="Loading campus…" />}>
          <CampusMapScene
            model={model}
            rendering="realistic"
            camera={camera}
            isCameraAnimated={isCameraAnimated}
            annotations={annotations}
            labels={[]}
            onCameraChange={onCameraChange}
            onBackgroundTap={onBackgroundTap}
          />
        </Suspense>
      ) : (
        <Status text={statusText} />
      )}
    </ZStack>
  );
}

function Status({ text }: { text: string }) {
  return (
    <VStack>
      <Text style="caption" tracking="label" color="secondary">
        {text}
      </Text>
    </VStack>
  );
}
