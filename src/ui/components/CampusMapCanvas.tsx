import { useEffect, useRef } from 'react';
import type { CampusLabel, CampusModel, CampusRaster, CampusTileKind, MapCamera, MapPoint } from '../../models/CampusMap';
import type { ScreenRect } from '../../logic/campusLabels';
import { mapHazardEdgeOpacity, mapHazardEdgeWidth, mapHazardFillOpacity, metrics, type ColorToken } from '../tokens';
import type { MapHazardOverlay } from '../../models/WeatherAlert';
import { hazardOutline } from '../../logic/weatherAlert';
import { metersPerPoint } from '../../logic/campusMap';
import { scatterTrees, type TreeSpot } from '../../logic/campusRaster';
import { placeAnnotation, useMapCamera, type MapAnnotation } from './useMapCamera';
import { MapAnnotationLayer } from './MapAnnotationLayer';
import { annotationRect, MapLabelLayer, NO_LABEL_INSETS, updateMapLabels, type MapLabelInsets } from './MapLabelLayer';

/**
 * EXPLORATION: flat, pixel-style campus maps.
 * - `dotMatrix`: the campus as a halftone dot screen; building dots swell with height.
 * - `crossStitch`: the campus stitched onto fabric, with backstitched building outlines.
 * - `illustrated`: a game-style region map: outlined lawns, buildings drawn as standing blocks, and pixel trees,
 *   drawn at low resolution and snapped to the palette for crisp pixels.
 */
export type FlatMapRendering = 'dotMatrix' | 'crossStitch' | 'illustrated';

export interface CampusMapCanvasProps {
  model: CampusModel;
  /** Required by `dotMatrix` and `crossStitch`. */
  raster: CampusRaster | null;
  rendering: FlatMapRendering;
  camera: MapCamera;
  isCameraAnimated: boolean;
  annotations: MapAnnotation[];
  /** Building names, highest priority first. */
  labels: CampusLabel[];
  /** Map edges covered by floating controls; names stay clear of them. */
  labelInsets?: MapLabelInsets;
  /** Areas to avoid under a weather alert, shaded over the ground. */
  hazardAreas?: MapHazardOverlay[];
  onCameraChange: (camera: MapCamera) => void;
  onBackgroundTap: () => void;
}

const NO_HAZARDS: MapHazardOverlay[] = [];

/**
 * A top-down campus drawn with Canvas 2D. Swift: SwiftUI `Canvas { context, size in … }` inside a custom map view,
 * with the same camera math; the illustrated style's pixel snap becomes a `.layerEffect` palette shader.
 */
export function CampusMapCanvas({
  model,
  raster,
  rendering,
  camera,
  isCameraAnimated,
  annotations,
  labels,
  labelInsets = NO_LABEL_INSETS,
  hazardAreas = NO_HAZARDS,
  onCameraChange,
  onBackgroundTap,
}: CampusMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const annotationNodes = useRef(new Map<string, HTMLDivElement>());
  const annotationsRef = useRef(annotations);
  annotationsRef.current = annotations;
  const labelNodes = useRef(new Map<string, HTMLDivElement>());
  const labelsRef = useRef(labels);
  labelsRef.current = labels;
  const labelInsetsRef = useRef(labelInsets);
  labelInsetsRef.current = labelInsets;
  const hazardAreasRef = useRef(hazardAreas);
  hazardAreasRef.current = hazardAreas;

  const { values, metersPerPointRef } = useMapCamera({ camera, isCameraAnimated, containerRef, canvasHostRef, onCameraChange, onBackgroundTap });
  const { centerX, centerY, distance, heading } = values;

  useEffect(() => {
    const host = canvasHostRef.current;
    const container = containerRef.current;
    if (!host || !container) return;
    const canvas = document.createElement('canvas');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.imageRendering = rendering === 'illustrated' ? 'pixelated' : 'auto';
    host.appendChild(canvas);
    const context = canvas.getContext('2d', { willReadFrequently: rendering === 'illustrated' });
    if (!context) return;

    // Backing pixels per screen point: chunky for the illustrated map, full resolution for the dot styles.
    const scale = rendering === 'illustrated' ? 1 / metrics.mapIllustratedScale : Math.min(window.devicePixelRatio, 3);
    const trees = rendering === 'illustrated' ? model.spaces.flatMap((s) => scatterTrees(s, s.kind === 'woods' ? 250 : 1200)) : [];

    let palette = readPalette(container);
    let lastKey = '';
    let frame = 0;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      if (frame++ % 30 === 0) palette = readPalette(container);

      const mpp = metersPerPoint(distance.get(), height);
      metersPerPointRef.current = mpp;
      const h = (heading.get() * Math.PI) / 180;
      const view: FlatView = { cx: centerX.get(), cy: centerY.get(), s: 1 / mpp, cos: Math.cos(h), sin: Math.sin(h), width, height, scale };

      const hazards = hazardAreasRef.current;
      const hazardKey = hazards.map((area) => `${area.id}:${area.tone}`).join(',');
      const key = [view.cx, view.cy, view.s, h, width, height, palette.key, hazardKey].join('|');
      if (key !== lastKey) {
        lastKey = key;
        const backingWidth = Math.round(width * scale);
        const backingHeight = Math.round(height * scale);
        if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
          canvas.width = backingWidth;
          canvas.height = backingHeight;
        }
        if (rendering === 'illustrated') drawIllustrated(context, view, palette, model, trees);
        else if (raster) drawRaster(context, view, palette, raster, model, rendering);
        drawHazards(context, view, palette, hazards);
      }

      const obstacles: ScreenRect[] = [];
      for (const annotation of annotationsRef.current) {
        const node = annotationNodes.current.get(annotation.id);
        if (!node) continue;
        const point = project(view, annotation.position);
        const isVisible = point.x > -width * 0.15 && point.x < width * 1.15 && point.y > -height * 0.15 && point.y < height * 1.15;
        if (isVisible) obstacles.push(annotationRect(node, point.x, point.y, annotation.anchor));
        // Lower on screen reads as nearer.
        placeAnnotation(node, point.x, point.y, annotation.anchor, isVisible, 1 - point.y / height / 2);
      }

      // The illustrated map stands buildings up, so its names sit on the lifted roof.
      const up = screenUp(view);
      const lift = rendering === 'illustrated' ? OBLIQUE : 0;
      updateMapLabels({
        labels: labelsRef.current,
        nodes: labelNodes.current,
        project: (label) => project(view, { x: label.position.x + up.x * label.elevation * lift, y: label.position.y + up.y * label.elevation * lift }),
        obstacles,
        width,
        height,
        insets: labelInsetsRef.current,
        metersPerPoint: mpp,
      });
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      host.removeChild(canvas);
    };
  }, [model, raster, rendering, centerX, centerY, distance, heading, metersPerPointRef]);

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', flex: '1 1 0', alignSelf: 'stretch', minHeight: 0, overflow: 'hidden', touchAction: 'none' }}
    >
      <div ref={canvasHostRef} style={{ width: '100%', height: '100%' }} />
      {/* The illustrated map is calm enough for a halo; the dot and stitch patterns need a solid tag. */}
      <MapLabelLayer labels={labels} backdrop={rendering === 'illustrated' ? 'halo' : 'plate'} nodesRef={labelNodes} />
      <MapAnnotationLayer annotations={annotations} nodesRef={annotationNodes} />
    </div>
  );
}

// ─── Camera math ─────────────────────────────────────────────────────────────

interface FlatView {
  cx: number;
  cy: number;
  /** Screen points per meter. */
  s: number;
  cos: number;
  sin: number;
  width: number;
  height: number;
  /** Backing pixels per screen point. */
  scale: number;
}

/** World meters → screen points. Screen right is the heading turned 90° clockwise; screen up is the heading. */
function project(view: FlatView, p: MapPoint): MapPoint {
  const dx = p.x - view.cx;
  const dy = p.y - view.cy;
  return { x: view.width / 2 + (dx * view.cos - dy * view.sin) * view.s, y: view.height / 2 - (dx * view.sin + dy * view.cos) * view.s };
}

/** Makes canvas drawing commands take world meters. */
function applyWorldTransform(context: CanvasRenderingContext2D, view: FlatView) {
  const k = view.scale * view.s;
  const a = k * view.cos;
  const b = -k * view.sin;
  const c = -k * view.sin;
  const d = -k * view.cos;
  const e = view.scale * (view.width / 2) - (a * view.cx + c * view.cy);
  const f = view.scale * (view.height / 2) - (b * view.cx + d * view.cy);
  context.setTransform(a, b, c, d, e, f);
}

/** The world rectangle that covers the screen, padded by `margin` meters. */
function visibleBounds(view: FlatView, margin: number) {
  const corners = (
    [
      [0, 0],
      [view.width, 0],
      [0, view.height],
      [view.width, view.height],
    ] as const
  ).map(([sx, sy]) => {
    const u = (sx - view.width / 2) / view.s;
    const v = (view.height / 2 - sy) / view.s;
    return { x: view.cx + u * view.cos + v * view.sin, y: view.cy - u * view.sin + v * view.cos };
  });
  return {
    minX: Math.min(...corners.map((p) => p.x)) - margin,
    maxX: Math.max(...corners.map((p) => p.x)) + margin,
    minY: Math.min(...corners.map((p) => p.y)) - margin,
    maxY: Math.max(...corners.map((p) => p.y)) + margin,
  };
}

/** Unit vector, in world meters, that points up the screen. */
const screenUp = (view: FlatView): MapPoint => ({ x: view.sin, y: view.cos });

// ─── Palette ─────────────────────────────────────────────────────────────────

const paletteTokens = [
  'mapGround',
  'mapLawn',
  'mapWoods',
  'mapRoad',
  'mapWalkway',
  'mapRoof',
  'mapWall',
  'mapWater',
  'mapOutline',
  'mapLawnInk',
  'mapBuildingInk',
  'mapStitch',
  'botanical',
  'tertiary',
  'background',
  'mapHazardSevere',
  'mapHazardCaution',
] as const satisfies readonly ColorToken[];

type PaletteToken = (typeof paletteTokens)[number];

interface Palette {
  colors: Record<PaletteToken, string>;
  key: string;
}

function readPalette(element: Element): Palette {
  const style = getComputedStyle(element);
  const colors = Object.fromEntries(
    paletteTokens.map((token) => [token, style.getPropertyValue(`--color-${token}`).trim() || '#888888']),
  ) as Record<PaletteToken, string>;
  return { colors, key: paletteTokens.map((t) => colors[t]).join('|') };
}

// ─── Weather-alert areas ─────────────────────────────────────────────────────

/** Translucent fill with a solid edge, laid over whichever style is drawn. */
function drawHazards(context: CanvasRenderingContext2D, view: FlatView, palette: Palette, areas: MapHazardOverlay[]) {
  if (areas.length === 0) return;
  applyWorldTransform(context, view);
  context.lineJoin = 'round';
  for (const area of areas) {
    const outline = hazardOutline(area.shape);
    const path = new Path2D();
    outline.forEach((p, i) => (i === 0 ? path.moveTo(p.x, p.y) : path.lineTo(p.x, p.y)));
    path.closePath();
    const color = palette.colors[area.tone === 'severe' ? 'mapHazardSevere' : 'mapHazardCaution'];
    context.fillStyle = color;
    context.strokeStyle = color;
    context.globalAlpha = mapHazardFillOpacity;
    context.fill(path);
    context.globalAlpha = mapHazardEdgeOpacity;
    context.lineWidth = mapHazardEdgeWidth;
    context.stroke(path);
  }
  context.globalAlpha = 1;
}

// ─── Dot matrix and cross-stitch ─────────────────────────────────────────────

interface TileInk {
  token: PaletteToken;
  opacity: number;
}

/** Dot styles: thread / ink per tile kind. `null` leaves the tile bare. */
const TILE_INK: Record<CampusTileKind, TileInk | null> = {
  ground: { token: 'tertiary', opacity: 0.35 },
  lawn: { token: 'mapLawnInk', opacity: 1 },
  woods: { token: 'botanical', opacity: 1 },
  water: { token: 'mapWater', opacity: 1 },
  walkway: { token: 'mapBuildingInk', opacity: 0.45 },
  road: null,
  building: { token: 'mapBuildingInk', opacity: 1 },
};

/** Dot radius as a fraction of the tile. Buildings grow with height, like a halftone of their shadow. */
function dotRadius(kind: CampusTileKind, height: number): number {
  switch (kind) {
    case 'ground':
      return 0.11;
    case 'walkway':
      return 0.15;
    case 'lawn':
      return 0.3;
    case 'woods':
      return 0.42;
    case 'water':
      return 0.4;
    case 'building':
      return 0.24 + 0.22 * Math.min(height / 40, 1);
    case 'road':
      return 0;
  }
}

/** Cross-stitch leaves ground and paths as bare fabric. */
const STITCHED: ReadonlySet<CampusTileKind> = new Set(['lawn', 'woods', 'water', 'building']);

function drawRaster(
  context: CanvasRenderingContext2D,
  view: FlatView,
  palette: Palette,
  raster: CampusRaster,
  model: CampusModel,
  rendering: 'dotMatrix' | 'crossStitch',
) {
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.globalAlpha = 1;
  context.fillStyle = palette.colors.mapGround;
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  applyWorldTransform(context, view);

  const { cellSize, origin, columns, rows, tiles, heights } = raster;
  const bounds = visibleBounds(view, cellSize);
  const c0 = Math.max(0, Math.floor((bounds.minX - origin.x) / cellSize));
  const c1 = Math.min(columns - 1, Math.floor((bounds.maxX - origin.x) / cellSize));
  const r0 = Math.max(0, Math.floor((bounds.minY - origin.y) / cellSize));
  const r1 = Math.min(rows - 1, Math.floor((bounds.maxY - origin.y) / cellSize));
  const cellPoints = cellSize * view.s;

  const batches = new Map<CampusTileKind, Path2D>();
  const batch = (kind: CampusTileKind) => {
    let path = batches.get(kind);
    if (!path) batches.set(kind, (path = new Path2D()));
    return path;
  };

  // Fabric holes between stitches, once they are big enough to see.
  const holes = rendering === 'crossStitch' && cellPoints >= 4 ? new Path2D() : null;

  for (let row = r0; row <= r1; row++) {
    for (let column = c0; column <= c1; column++) {
      const index = row * columns + column;
      const kind = tiles[index] ?? 'ground';
      const x = origin.x + (column + 0.5) * cellSize;
      const y = origin.y + (row + 0.5) * cellSize;
      if (rendering === 'dotMatrix') {
        const radius = dotRadius(kind, heights[index] ?? 0) * cellSize;
        if (radius <= 0 || !TILE_INK[kind]) continue;
        const path = batch(kind);
        path.moveTo(x + radius, y);
        path.arc(x, y, radius, 0, Math.PI * 2);
      } else {
        if (holes) {
          const hole = cellSize * 0.06;
          holes.moveTo(x - cellSize / 2 + hole, y - cellSize / 2);
          holes.arc(x - cellSize / 2, y - cellSize / 2, hole, 0, Math.PI * 2);
        }
        if (!STITCHED.has(kind)) continue;
        const inset = cellSize * 0.32;
        const path = batch(kind);
        path.moveTo(x - inset, y - inset);
        path.lineTo(x + inset, y + inset);
        path.moveTo(x - inset, y + inset);
        path.lineTo(x + inset, y - inset);
      }
    }
  }

  if (holes) {
    context.globalAlpha = 0.3;
    context.fillStyle = palette.colors.tertiary;
    context.fill(holes);
  }
  context.lineCap = 'round';
  context.lineWidth = cellSize * 0.22;
  for (const [kind, path] of batches) {
    const ink = TILE_INK[kind];
    if (!ink) continue;
    context.globalAlpha = ink.opacity;
    if (rendering === 'dotMatrix') {
      context.fillStyle = palette.colors[ink.token];
      context.fill(path);
    } else {
      context.strokeStyle = palette.colors[ink.token];
      context.stroke(path);
    }
  }

  // Backstitch: a dark running outline around each building, once the stitches are big enough to read.
  if (rendering === 'crossStitch' && cellPoints >= 4) {
    const outline = new Path2D();
    for (const building of model.buildings) {
      building.footprint.forEach((p, i) => (i === 0 ? outline.moveTo(p.x, p.y) : outline.lineTo(p.x, p.y)));
      outline.closePath();
    }
    context.globalAlpha = 0.8;
    context.strokeStyle = palette.colors.mapStitch;
    context.lineWidth = cellSize * 0.1;
    context.setLineDash([cellSize * 0.8, cellSize * 0.2]);
    context.stroke(outline);
    context.setLineDash([]);
  }
  context.globalAlpha = 1;
}

// ─── Illustrated ─────────────────────────────────────────────────────────────

/** Building height drawn as this many meters of screen-up offset: a flat "standing block" look. */
const OBLIQUE = 0.6;
const ROAD_WIDTH = { road: 9, service: 5, walkway: 2.4, steps: 3 } as const;

type Sprite = { kind: 'building'; footprint: MapPoint[]; height: number; depth: number } | { kind: 'tree'; tree: TreeSpot; depth: number };

function drawIllustrated(
  context: CanvasRenderingContext2D,
  view: FlatView,
  palette: Palette,
  model: CampusModel,
  trees: TreeSpot[],
) {
  const c = palette.colors;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.globalAlpha = 1;
  context.fillStyle = c.mapGround;
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  applyWorldTransform(context, view);

  /** One art pixel, in meters. */
  const px = 1 / (view.s * view.scale);
  const up = screenUp(view);
  const bounds = visibleBounds(view, 80);
  const isVisible = (p: MapPoint) => p.x > bounds.minX && p.x < bounds.maxX && p.y > bounds.minY && p.y < bounds.maxY;
  const polygon = (points: MapPoint[], dx = 0, dy = 0) => {
    const path = new Path2D();
    points.forEach((p, i) => (i === 0 ? path.moveTo(p.x + dx, p.y + dy) : path.lineTo(p.x + dx, p.y + dy)));
    path.closePath();
    return path;
  };
  const polyline = (lines: MapPoint[][]) => {
    const path = new Path2D();
    for (const line of lines) line.forEach((p, i) => (i === 0 ? path.moveTo(p.x, p.y) : path.lineTo(p.x, p.y)));
    return path;
  };
  context.lineJoin = 'round';
  context.lineCap = 'round';

  // Grounds: lawns and woods with a darker rim.
  for (const kind of ['lawn', 'woods'] as const) {
    const path = new Path2D();
    for (const space of model.spaces) if (space.kind === kind) path.addPath(polygon(space.outline));
    context.fillStyle = kind === 'lawn' ? c.mapLawnInk : c.mapWoods;
    context.fill(path);
    context.strokeStyle = c.botanical;
    context.lineWidth = px;
    context.stroke(path);
  }

  // The creek: an outlined band.
  const creek = polyline([model.creek]);
  context.strokeStyle = c.mapOutline;
  context.lineWidth = 7 + 2 * px;
  context.stroke(creek);
  context.strokeStyle = c.mapWater;
  context.lineWidth = 7;
  context.stroke(creek);

  // Paths: roads get a tan edge, walkways are a single light line.
  const roads = polyline(model.paths.filter((p) => p.kind === 'road' || p.kind === 'service').map((p) => p.points));
  const walkways = polyline(model.paths.filter((p) => p.kind === 'walkway' || p.kind === 'steps').map((p) => p.points));
  context.strokeStyle = c.mapWalkway;
  context.lineWidth = Math.max(ROAD_WIDTH.walkway, px);
  context.stroke(walkways);
  context.strokeStyle = c.mapWall;
  context.lineWidth = Math.max(ROAD_WIDTH.road, 2 * px) + 2 * px;
  context.stroke(roads);
  context.strokeStyle = c.mapRoad;
  context.lineWidth = Math.max(ROAD_WIDTH.road, 2 * px);
  context.stroke(roads);

  // Buildings and trees stand up out of the page; draw back to front.
  const depthOf = (p: MapPoint) => p.x * up.x + p.y * up.y;
  const sprites: Sprite[] = [
    ...model.buildings
      .filter((b) => b.footprint.some(isVisible))
      .map((b): Sprite => ({ kind: 'building', footprint: b.footprint, height: Math.max(5, b.height), depth: Math.min(...b.footprint.map(depthOf)) })),
    ...trees.filter(isVisible).map((tree): Sprite => ({ kind: 'tree', tree, depth: depthOf(tree) - tree.size })),
  ].sort((a, b) => b.depth - a.depth);

  context.lineWidth = px;
  for (const sprite of sprites) {
    if (sprite.kind === 'building') {
      const lift = { x: up.x * sprite.height * OBLIQUE, y: up.y * sprite.height * OBLIQUE };
      const { footprint } = sprite;
      // Ground outline first; the walls cover its hidden back half, leaving a crisp base line in front.
      context.strokeStyle = c.mapOutline;
      context.stroke(polygon(footprint));
      // Walls: one quad per edge, from the ground up to the roof, filled without seams.
      const walls = new Path2D();
      footprint.forEach((a, i) => {
        const b = footprint[(i + 1) % footprint.length] ?? a;
        walls.addPath(polygon([a, b, { x: b.x + lift.x, y: b.y + lift.y }, { x: a.x + lift.x, y: a.y + lift.y }]));
      });
      context.fillStyle = c.mapWall;
      context.fill(walls, 'nonzero');
      const roof = polygon(footprint, lift.x, lift.y);
      context.fillStyle = c.mapRoof;
      context.fill(roof);
      context.strokeStyle = c.mapOutline;
      context.stroke(roof);
    } else {
      const { tree } = sprite;
      const r = Math.max(tree.size * 0.75, 3 * px);
      const crown = { x: tree.x + up.x * r * 1.4, y: tree.y + up.y * r * 1.4 };
      // Trunk.
      context.strokeStyle = c.mapOutline;
      context.lineWidth = Math.max(px, r * 0.3);
      context.beginPath();
      context.moveTo(tree.x, tree.y);
      context.lineTo(crown.x, crown.y);
      context.stroke();
      // Crown with a light top-left highlight.
      context.lineWidth = px;
      context.fillStyle = c.botanical;
      context.beginPath();
      context.arc(crown.x, crown.y, r, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      const left = { x: -up.y, y: up.x };
      context.fillStyle = c.mapLawnInk;
      context.beginPath();
      context.arc(crown.x + (up.x * 0.35 + left.x * 0.3) * r, crown.y + (up.y * 0.35 + left.y * 0.3) * r, r * 0.4, 0, Math.PI * 2);
      context.fill();
    }
  }

  snapToPalette(context, paletteTokens.map((t) => c[t]));
}

/** Replaces every anti-aliased pixel with the nearest palette colour, so edges stay hard when scaled up. */
function snapToPalette(context: CanvasRenderingContext2D, swatches: string[]) {
  const rgb = swatches.flatMap((hex): [number, number, number][] => {
    const match = /^#([0-9a-f]{6})$/i.exec(hex);
    if (!match?.[1]) return [];
    const n = parseInt(match[1], 16);
    return [[(n >> 16) & 255, (n >> 8) & 255, n & 255]];
  });
  const fallback = rgb[0];
  if (!fallback) return;
  const { width, height } = context.canvas;
  const image = context.getImageData(0, 0, width, height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    let best = fallback;
    let bestDistance = Infinity;
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const bl = data[i + 2] ?? 0;
    for (const color of rgb) {
      const dr = r - color[0];
      const dg = g - color[1];
      const db = bl - color[2];
      const d = dr * dr + dg * dg + db * db;
      if (d < bestDistance) {
        bestDistance = d;
        best = color;
      }
    }
    data[i] = best[0];
    data[i + 1] = best[1];
    data[i + 2] = best[2];
  }
  context.putImageData(image, 0, 0);
}
