import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppStore } from './AppStore';
import { makePlantDetailRoute } from './useRootViewModel';
import type { CampusModel, CampusModelState, LocationState, MapCamera, MapPoint } from '../models/CampusMap';
import type { Kingdom } from '../models/Animal';
import type { AssetName } from '../ui/assets';
import { assets } from '../ui/assets';
import type { ColorToken } from '../ui/tokens';
import { glyphTint, plantArt, stitchAnimal, stitchPlant, type GlyphArt } from '../ui/glyphs';
import { seedAnimalSightings } from '../logic/animalData';
import { decodeCampusModel, distance, focused, formatDistance, initialCamera, zoomed } from '../logic/campusMap';
import { locationLabel, toMapPoint, watchLocation } from '../logic/location';
import { formatCodexTag } from '../logic/codex';
import { guideFor, heroPhoto, photoUrl } from '../logic/plantGuide';
import { DEMO_USER_COORDINATE, seedSightings } from '../logic/sampleData';

/** Swift: `enum MapPinKind { case collected, mystery }` */
export type MapPinKind = 'collected' | 'mystery';

export interface MapPinItem {
  id: string;
  kingdom: Kingdom;
  /** Species or animal id. */
  targetId: string;
  kind: MapPinKind;
  art: AssetName;
  artScale: number;
  tint: ColorToken;
  title: string;
  position: MapPoint;
}

export interface MapCardContent {
  pinId: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  footnote: string;
  art: GlyphArt | null;
  /** Real photo, only once the plant is collected. */
  photoUrl: string | null;
  primaryTitle: string;
}

/** Pin titles show only when the camera is close enough for them not to pile up. Swift: MapKit hides them the same way. */
const TITLE_DISTANCE = 650;

/** Animal art is wider than plant art; fit it inside the same pin ring. */
const ANIMAL_PIN_ART_WIDTH = 30;

function fitScale(name: AssetName, size: number): number {
  return Math.min(size / assets[name].width, size / assets[name].height);
}

// The campus model ships with the app. Swift: decoded once from the bundle.
let campusModelRequest: Promise<CampusModel | null> | null = null;

function loadCampusModel(): Promise<CampusModel | null> {
  campusModelRequest ??= fetch(`${import.meta.env.BASE_URL}data/campus-model.json`)
    .then((response) => (response.ok ? response.json() : null))
    .then((json: unknown) => decodeCampusModel(json))
    .catch(() => null);
  return campusModelRequest;
}

/** Swift: `@Observable final class MapViewModel`. */
export function useMapViewModel() {
  const { state, dispatch } = useAppStore();

  const [modelState, setModelState] = useState<CampusModelState>({ status: 'loading' });
  const [location, setLocation] = useState<LocationState>({ status: 'idle' });
  const demoPosition = useMemo(() => toMapPoint(DEMO_USER_COORDINATE), []);
  const user = location.status === 'live' ? location.position : demoPosition;

  const [camera, setCamera] = useState<MapCamera>(() => initialCamera(demoPosition));
  const [isCameraAnimated, setCameraAnimated] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const hasCenteredOnFix = useRef(false);

  const moveCamera = (next: MapCamera, animated: boolean) => {
    setCameraAnimated(animated);
    setCamera(next);
  };

  useEffect(() => {
    let isCurrent = true;
    loadCampusModel().then((model) => {
      if (isCurrent) setModelState(model ? { status: 'ready', model } : { status: 'failed' });
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  // Ask for location only once the map is actually opened, not at sign-in.
  const isMapVisible = state.selectedTab === 'map';
  const [hasOpenedMap, setHasOpenedMap] = useState(false);
  useEffect(() => {
    if (isMapVisible) setHasOpenedMap(true);
  }, [isMapVisible]);
  useEffect(() => (hasOpenedMap ? watchLocation(setLocation) : undefined), [hasOpenedMap]);

  // The first real fix on campus brings the camera to the user.
  useEffect(() => {
    if (location.status !== 'live' || hasCenteredOnFix.current) return;
    hasCenteredOnFix.current = true;
    moveCamera(initialCamera(location.position), true);
  }, [location]);

  const pins: MapPinItem[] = useMemo(() => {
    const plantPins = seedSightings.flatMap((sighting): MapPinItem[] => {
      const species = state.species.find((s) => s.id === sighting.speciesId);
      const entry = state.codex.find((e) => e.speciesId === sighting.speciesId);
      if (!species) return [];
      return [
        {
          id: sighting.id,
          kingdom: 'plants',
          targetId: species.id,
          kind: entry?.status === 'collected' ? 'collected' : 'mystery',
          art: stitchPlant[species.glyph],
          artScale: 1,
          tint: glyphTint[species.glyph],
          title: species.commonName.toLowerCase(),
          position: toMapPoint(sighting.coordinate),
        },
      ];
    });
    const animalPins = seedAnimalSightings.flatMap((sighting): MapPinItem[] => {
      const animal = state.animals.find((a) => a.id === sighting.animalId);
      const entry = state.animalCodex.find((e) => e.animalId === sighting.animalId);
      if (!animal) return [];
      const isCollected = entry?.status === 'collected' && animal.glyph !== null;
      const art = animal.glyph ? stitchAnimal[animal.glyph] : 'stitchGround';
      return [
        {
          id: sighting.id,
          kingdom: 'animals',
          targetId: animal.id,
          kind: isCollected ? 'collected' : 'mystery',
          art,
          artScale: fitScale(art, ANIMAL_PIN_ART_WIDTH),
          tint: 'glyphAnimal',
          title: animal.commonName.toLowerCase(),
          position: toMapPoint(sighting.coordinate),
        },
      ];
    });
    return [...plantPins, ...animalPins];
  }, [state.species, state.codex, state.animals, state.animalCodex]);

  const selectedPin = pins.find((p) => p.id === selectedId) ?? null;
  const nearestPin = pins.reduce<MapPinItem | null>(
    (best, pin) => (best === null || distance(pin.position, user) < distance(best.position, user) ? pin : best),
    null,
  );
  const featuredPin = selectedPin ?? nearestPin;

  function cardContent(pin: MapPinItem, isSelection: boolean): MapCardContent | null {
    if (pin.kingdom === 'animals') return animalCardContent(pin, isSelection);
    const species = state.species.find((s) => s.id === pin.targetId);
    const sighting = seedSightings.find((s) => s.id === pin.id);
    if (!species || !sighting) return null;
    const away = formatDistance(distance(pin.position, user));
    const photo = pin.kind === 'collected' ? heroPhoto(guideFor(pin.targetId), new Date()) : null;
    const lead = !isSelection ? 'Nearest' : pin.kind === 'collected' ? formatCodexTag(species.number) : 'Unknown';
    return {
      pinId: pin.id,
      eyebrow: `${lead} · ${away}`,
      title: species.commonName,
      subtitle: species.scientificName,
      footnote: `@${sighting.spottedBy} · ${sighting.place} · ${sighting.spottedAgo}`,
      art: plantArt(species.glyph, 40),
      photoUrl: photo ? photoUrl(photo, 'small') : null,
      primaryTitle: 'View profile',
    };
  }

  function animalCardContent(pin: MapPinItem, isSelection: boolean): MapCardContent | null {
    const animal = state.animals.find((a) => a.id === pin.targetId);
    const sighting = seedAnimalSightings.find((s) => s.id === pin.id);
    if (!animal || !sighting) return null;
    const away = formatDistance(distance(pin.position, user));
    const isCollected = pin.kind === 'collected';
    const lead = !isSelection ? 'Nearest' : isCollected ? formatCodexTag(animal.number) : 'Unknown';
    return {
      pinId: pin.id,
      eyebrow: `${lead} · ${away}`,
      title: animal.commonName,
      subtitle: animal.scientificName,
      footnote: `@${sighting.spottedBy} · ${sighting.place} · ${sighting.spottedAgo}`,
      art: isCollected ? { name: pin.art, scale: fitScale(pin.art, 40) } : null,
      photoUrl: null,
      primaryTitle: isCollected ? 'View card' : 'Find it',
    };
  }

  return {
    state: {
      title: 'Map',
      modelState,
      camera,
      isCameraAnimated,
      user,
      locationLabel: locationLabel(location),
      isLocationLive: location.status === 'live',
      pins,
      showsPinTitles: camera.distance < TITLE_DISTANCE,
      selectedId,
      card: featuredPin ? cardContent(featuredPin, selectedPin !== null) : null,
    },
    actions: {
      openCamera: () => dispatch({ type: 'presentCamera' }),
      /** Continuous updates from map gestures. */
      setCamera: (next: MapCamera) => moveCamera(next, false),
      zoomIn: () => moveCamera(zoomed(camera, 'in'), true),
      zoomOut: () => moveCamera(zoomed(camera, 'out'), true),
      recenterOnUser: () => moveCamera(focused(camera, user), true),
      selectPin: (id: string) => {
        const pin = pins.find((p) => p.id === id);
        if (!pin) return;
        setSelectedId(id);
        moveCamera(focused(camera, pin.position), true);
      },
      clearSelection: () => setSelectedId(null),
      /** NATIVE: walking route via `MKDirections` — the prototype flies the camera to the spot. */
      showDirections: () => {
        if (featuredPin) moveCamera(focused(camera, featuredPin.position), true);
      },
      openDetails: () => {
        if (!featuredPin) return;
        if (featuredPin.kingdom === 'plants') {
          dispatch({ type: 'push', route: makePlantDetailRoute(featuredPin.targetId) });
        } else if (featuredPin.kind === 'collected') {
          dispatch({ type: 'presentCard', card: { kingdom: 'animals', id: featuredPin.targetId } });
        } else {
          moveCamera(focused(camera, featuredPin.position), true);
        }
      },
    },
  };
}
