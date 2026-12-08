import { useEffect, useMemo, useState } from 'react';
import { useAppStore } from './AppStore';
import type { CampusModel, GeoCoordinate, MapCamera, MapPoint } from '../models/CampusMap';
import type { Kingdom } from '../models/Animal';
import type { AssetName } from '../ui/assets';
import { assets } from '../ui/assets';
import type { ColorToken } from '../ui/tokens';
import { glyphTint, stitchAnimal, stitchPlant } from '../ui/glyphs';
import { seedSightings } from '../logic/sampleData';
import { seedAnimalSightings } from '../logic/animalData';
import { formatSeenAgo, newestFirst } from '../logic/sightings';
import { fittedCamera, loadCampusModel } from '../logic/whereabouts';
import { focused } from '../logic/campusMap';
import { toMapPoint } from '../logic/location';

/** Animal art is wider than plant art; fit it inside the same pin ring. Matches the Map tab. */
const ANIMAL_PIN_ART_WIDTH = 30;

/** One place the plant or animal was photographed. Swift: `struct WhereaboutsPin: Identifiable`. */
export interface WhereaboutsPinContent {
  id: string;
  position: MapPoint;
  art: AssetName;
  artScale: number;
  tint: ColorToken;
  /** Under the pin: the place for plants, how long ago for animals. */
  label: string;
}

/** The same sighting as a list row under the map. */
export interface WhereaboutsRowContent {
  id: string;
  place: string;
  detail: string;
  /** "Latest" on an animal's most recent sighting. */
  badge: string | null;
}

/** Swift: `enum CampusModelState`, narrowed to what the embedded map needs. */
export type WhereaboutsModel = { status: 'loading' } | { status: 'ready'; model: CampusModel } | { status: 'failed' };

/**
 * The "map" tab on a plant or animal profile: only that one's pins, fitted into view.
 * Animals move, so each pin says when the photo was taken and the newest is picked out.
 * Swift: `@Observable final class WhereaboutsViewModel`.
 */
export function useWhereaboutsViewModel(kingdom: Kingdom, targetId: string) {
  const { state } = useAppStore();
  const movesAround = kingdom === 'animals';

  const sightings = useMemo(() => {
    // Plant and animal sightings share every field the map needs.
    const raw: { id: string; place: string; coordinate: GeoCoordinate; spottedBy: string; spottedAgo: string }[] =
      kingdom === 'plants'
        ? seedSightings.filter((s) => s.speciesId === targetId)
        : seedAnimalSightings.filter((s) => s.animalId === targetId);
    return newestFirst(raw).map((s) => ({ ...s, position: toMapPoint(s.coordinate) }));
  }, [kingdom, targetId]);

  const art = useMemo((): { name: AssetName; scale: number; tint: ColorToken } => {
    if (kingdom === 'plants') {
      const species = state.species.find((s) => s.id === targetId);
      return species ? { name: stitchPlant[species.glyph], scale: 1, tint: glyphTint[species.glyph] } : { name: 'stitchGround', scale: 1, tint: 'botanical' };
    }
    const animal = state.animals.find((a) => a.id === targetId);
    const name: AssetName = animal?.glyph ? stitchAnimal[animal.glyph] : 'stitchGround';
    return { name, scale: Math.min(ANIMAL_PIN_ART_WIDTH / assets[name].width, ANIMAL_PIN_ART_WIDTH / assets[name].height), tint: 'glyphAnimal' };
  }, [kingdom, targetId, state.species, state.animals]);

  const [model, setModel] = useState<WhereaboutsModel>({ status: 'loading' });
  useEffect(() => {
    let isCurrent = true;
    loadCampusModel().then((loaded) => {
      if (isCurrent) setModel(loaded ? { status: 'ready', model: loaded } : { status: 'failed' });
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  const overview = useMemo(() => fittedCamera(sightings.map((s) => s.position)), [sightings]);
  const [camera, setCamera] = useState<MapCamera>(overview);
  const [isCameraAnimated, setCameraAnimated] = useState(false);
  // An animal opens on where it was seen last; a plant just shows all its spots.
  const [selectedId, setSelectedId] = useState<string | null>(movesAround ? (sightings[0]?.id ?? null) : null);

  const pins: WhereaboutsPinContent[] = sightings.map((s) => ({
    id: s.id,
    position: s.position,
    art: art.name,
    artScale: art.scale,
    tint: art.tint,
    label: movesAround ? formatSeenAgo(s.spottedAgo) : s.place,
  }));

  const rows: WhereaboutsRowContent[] = sightings.map((s, index) => ({
    id: s.id,
    place: s.place,
    detail: movesAround ? `Photo taken ${formatSeenAgo(s.spottedAgo)} · @${s.spottedBy}` : `Pinned by @${s.spottedBy}`,
    badge: movesAround && index === 0 ? 'Latest' : null,
  }));

  const count = sightings.length;
  return {
    state: {
      hasSightings: count > 0,
      /** Null until the campus has loaded (or if it failed); `mapStatus` says which. */
      campus: model.status === 'ready' ? model.model : null,
      mapStatus: model.status === 'failed' ? 'Campus map unavailable' : 'Loading campus…',
      camera,
      isCameraAnimated,
      pins,
      rows,
      selectedId,
      caption: movesAround
        ? `Seen ${count} ${count === 1 ? 'time' : 'times'} on campus. It moves around, so each pin shows when the photo was taken.`
        : `Found in ${count} ${count === 1 ? 'spot' : 'spots'} on campus.`,
    },
    actions: {
      /** Gesture updates follow the finger without springing. */
      setCamera: (next: MapCamera) => {
        setCameraAnimated(false);
        setCamera(next);
      },
      select: (id: string) => {
        const sighting = sightings.find((s) => s.id === id);
        if (!sighting) return;
        setSelectedId(id);
        setCameraAnimated(true);
        setCamera((current) => focused(current, sighting.position));
      },
      clearSelection: () => setSelectedId(null),
      showAll: () => {
        setSelectedId(null);
        setCameraAnimated(true);
        setCamera(overview);
      },
    },
  };
}
