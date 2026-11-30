import { useEffect, useMemo, useState } from 'react';
import { useAppStore } from './AppStore';
import { makePlantDetailRoute } from './useRootViewModel';
import type { CampusModel, CampusModelState, MapCamera, MapPoint, Sighting } from '../models/CampusMap';
import type { PlantGlyph } from '../models/Species';
import {
  decodeCampusModel,
  distance,
  focused,
  formatDistance,
  initialCamera,
  nearestSighting,
  zoomed,
} from '../logic/campusMap';
import { formatCodexTag } from '../logic/codex';
import { DEMO_USER_LOCATION, seedSightings } from '../logic/sampleData';

/** Swift: `enum MapPinKind { case collected(PlantGlyph), mystery }` */
export type MapPinKind = 'collected' | 'mystery';

export interface MapPinItem {
  id: string;
  speciesId: string;
  kind: MapPinKind;
  glyph: PlantGlyph;
  title: string;
  position: MapPoint;
}

export interface MapCardContent {
  sightingId: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  glyph: PlantGlyph;
  actionTitle: string;
}

// The campus model ships with the app. Swift: decoded once from the bundle (`Bundle.main.url(forResource:)`).
let campusModelRequest: Promise<CampusModel | null> | null = null;

function loadCampusModel(): Promise<CampusModel | null> {
  campusModelRequest ??= fetch('/data/campus-model.json')
    .then((response) => (response.ok ? response.json() : null))
    .then((json: unknown) => decodeCampusModel(json))
    .catch(() => null);
  return campusModelRequest;
}

/** Swift: `@Observable final class MapViewModel`. */
export function useMapViewModel() {
  const { state, dispatch } = useAppStore();
  const user = DEMO_USER_LOCATION;

  const [modelState, setModelState] = useState<CampusModelState>({ status: 'loading' });
  const [camera, setCamera] = useState<MapCamera>(() => initialCamera(user));
  const [isCameraAnimated, setCameraAnimated] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    loadCampusModel().then((model) => {
      if (isCurrent) setModelState(model ? { status: 'ready', model } : { status: 'failed' });
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  const pins: MapPinItem[] = useMemo(
    () =>
      seedSightings.flatMap((sighting): MapPinItem[] => {
        const species = state.species.find((s) => s.id === sighting.speciesId);
        const entry = state.codex.find((e) => e.speciesId === sighting.speciesId);
        if (!species) return [];
        return [
          {
            id: sighting.id,
            speciesId: species.id,
            kind: entry?.status === 'collected' ? 'collected' : 'mystery',
            glyph: species.glyph,
            title: species.commonName.toLowerCase(),
            position: sighting.position,
          },
        ];
      }),
    [state.species, state.codex],
  );

  const selected = seedSightings.find((s) => s.id === selectedId) ?? null;
  const featured: Sighting | null = selected ?? nearestSighting(seedSightings, user);
  const card = featured ? cardContent(featured, selected !== null) : null;

  function cardContent(sighting: Sighting, isSelection: boolean): MapCardContent | null {
    const species = state.species.find((s) => s.id === sighting.speciesId);
    const pin = pins.find((p) => p.id === sighting.id);
    if (!species || !pin) return null;
    const away = formatDistance(distance(sighting.position, user));
    const lead = !isSelection ? 'NEAREST' : pin.kind === 'collected' ? formatCodexTag(species.number) : '? UNKNOWN';
    return {
      sightingId: sighting.id,
      eyebrow: `${lead} · ${away}`,
      title: species.commonName,
      subtitle: species.scientificName,
      glyph: species.glyph,
      actionTitle: 'DIRECTIONS →',
    };
  }

  const moveCamera = (next: MapCamera, animated: boolean) => {
    setCameraAnimated(animated);
    setCamera(next);
  };

  return {
    state: {
      title: 'map',
      modelState,
      camera,
      isCameraAnimated,
      user,
      pins,
      selectedId,
      card,
    },
    actions: {
      openCamera: () => dispatch({ type: 'presentCamera' }),
      /** Continuous updates from map gestures. */
      setCamera: (next: MapCamera) => moveCamera(next, false),
      zoomIn: () => moveCamera(zoomed(camera, 'in'), true),
      zoomOut: () => moveCamera(zoomed(camera, 'out'), true),
      selectPin: (id: string) => {
        const pin = pins.find((p) => p.id === id);
        if (!pin) return;
        setSelectedId(id);
        moveCamera(focused(camera, pin.position), true);
      },
      clearSelection: () => setSelectedId(null),
      /** NATIVE: walking route via `MKDirections` — the prototype flies the camera to the spot. */
      showDirections: () => {
        const pin = pins.find((p) => p.id === card?.sightingId);
        if (pin) moveCamera(focused(camera, pin.position), true);
      },
      openCard: () => {
        const pin = pins.find((p) => p.id === card?.sightingId);
        if (!pin) return;
        if (pin.kind === 'collected') dispatch({ type: 'push', route: makePlantDetailRoute(pin.speciesId) });
        else dispatch({ type: 'presentCamera' });
      },
    },
  };
}
