import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { CampusLabel, CampusModel, CampusPath, MapCamera, MapPoint } from '../../models/CampusMap';
import { mapHazardEdgeOpacity, mapHazardFillOpacity, type ColorToken } from '../tokens';
import type { HazardTone, MapHazardOverlay } from '../../models/WeatherAlert';
import { hazardOutline } from '../../logic/weatherAlert';
import { FIELD_OF_VIEW, metersPerPoint } from '../../logic/campusMap';
import { scatterTrees, segments } from '../../logic/campusGeometry';
import { placeAnnotation, useMapCamera, type MapAnnotation } from './useMapCamera';
import { MapAnnotationLayer } from './MapAnnotationLayer';
import { annotationRect, MapLabelLayer, NO_LABEL_INSETS, updateMapLabels, type MapLabelInsets } from './MapLabelLayer';
import type { ScreenRect } from '../../logic/campusLabels';

export type { MapAnnotation } from './useMapCamera';

export interface CampusMapSceneProps {
  model: CampusModel;
  camera: MapCamera;
  /** When true the camera springs to `camera`; otherwise it jumps (gesture updates). */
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
 * Extruded OpenStreetMap campus rendered with three.js.
 *
 * NATIVE: MapKit `Map(position:)` with `.mapStyle(.standard(elevation: .realistic, pointsOfInterest: .excludingAll))`
 * gives real 3D buildings, gestures and annotations for free — see NATIVE_TODO.md.
 */
export function CampusMapScene({
  model,
  camera,
  isCameraAnimated,
  annotations,
  labels,
  labelInsets = NO_LABEL_INSETS,
  hazardAreas = NO_HAZARDS,
  onCameraChange,
  onBackgroundTap,
}: CampusMapSceneProps) {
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
  const hazardLayer = useRef<HazardLayer | null>(null);
  // Areas change rarely; rebuild them only when the set does, not on every render.
  const hazardKey = hazardAreas.map((area) => `${area.id}:${area.tone}`).join('|');

  const { values, metersPerPointRef } = useMapCamera({ camera, isCameraAnimated, containerRef, canvasHostRef, onCameraChange, onBackgroundTap });
  const { centerX, centerY, distance, heading, pitch } = values;

  // Build the scene once per model, and run the render loop.
  useEffect(() => {
    const host = canvasHostRef.current;
    const container = containerRef.current;
    if (!host || !container) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const view = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 6000);
    const palette = buildPalette();
    const built = buildCampus(scene, model, palette.materials);
    const hazards = createHazardLayer(scene);
    hazards.sync(hazardAreasRef.current);
    hazardLayer.current = hazards;

    const readToken = (token: ColorToken) => getComputedStyle(container).getPropertyValue(`--color-${token}`).trim() || '#888888';
    let schemeKey = '';
    const applyColors = () => {
      const key = [...paletteTokens.map(readToken), ...hazardColorTokens.map(readToken)].join('|');
      if (key === schemeKey) return;
      schemeKey = key;
      hazards.setColors(readToken('mapHazardSevere'), readToken('mapHazardCaution'));
      for (const token of paletteTokens) palette.colors[token].set(readToken(token));
      scene.background = palette.colors.mapGround;
      scene.fog = new THREE.Fog(palette.colors.mapGround.getHex(), 900, 2600);
    };
    applyColors();

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      view.aspect = w / h;
      view.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    const target = new THREE.Vector3();
    const projected = new THREE.Vector3();
    let frame = 0;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return; // Tab hidden: skip work.
      if (frame++ % 30 === 0) applyColors();

      const h = (heading.get() * Math.PI) / 180;
      const p = (pitch.get() * Math.PI) / 180;
      const d = distance.get();
      target.set(centerX.get(), 0, -centerY.get());
      // The camera sits behind the center along the heading, raised by the pitch.
      view.position.set(target.x - Math.sin(h) * Math.sin(p) * d, Math.cos(p) * d, target.z + Math.cos(h) * Math.sin(p) * d);
      view.lookAt(target);
      metersPerPointRef.current = metersPerPoint(d, height);
      built.sun.position.set(target.x - 380, 620, target.z + 160);
      built.sun.target.position.copy(target);

      renderer.render(scene, view);

      const obstacles: ScreenRect[] = [];
      for (const annotation of annotationsRef.current) {
        const node = annotationNodes.current.get(annotation.id);
        if (!node) continue;
        projected.set(annotation.position.x, 0, -annotation.position.y).project(view);
        const isVisible = projected.z < 1 && Math.abs(projected.x) < 1.3 && Math.abs(projected.y) < 1.3;
        const x = ((projected.x + 1) / 2) * width;
        const y = ((1 - projected.y) / 2) * height;
        if (isVisible) obstacles.push(annotationRect(node, x, y, annotation.anchor));
        placeAnnotation(node, x, y, annotation.anchor, isVisible, projected.z, annotation.zPriority);
      }

      // Names sit on the roof. Buildings further back look smaller, so their footprint is judged at their own depth.
      updateMapLabels({
        labels: labelsRef.current,
        nodes: labelNodes.current,
        project: (label) => {
          projected.set(label.position.x, label.elevation, -label.position.y);
          const depth = projected.distanceTo(view.position);
          projected.project(view);
          if (projected.z >= 1) return null;
          return { x: ((projected.x + 1) / 2) * width, y: ((1 - projected.y) / 2) * height, scale: d / depth };
        },
        obstacles,
        width,
        height,
        insets: labelInsetsRef.current,
        metersPerPoint: metersPerPointRef.current,
      });
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      hazards.dispose();
      hazardLayer.current = null;
      built.dispose();
      palette.dispose();
      renderer.dispose();
      host.removeChild(renderer.domElement);
    };
  }, [model, centerX, centerY, distance, heading, pitch, metersPerPointRef]);

  useEffect(() => {
    hazardLayer.current?.sync(hazardAreasRef.current);
  }, [hazardKey]);

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', flex: '1 1 0', alignSelf: 'stretch', minHeight: 0, overflow: 'hidden', touchAction: 'none' }}
    >
      <div ref={canvasHostRef} style={{ width: '100%', height: '100%' }} />
      <MapLabelLayer labels={labels} backdrop="halo" nodesRef={labelNodes} />
      <MapAnnotationLayer annotations={annotations} nodesRef={annotationNodes} />
    </div>
  );
}

// ─── Scene construction ──────────────────────────────────────────────────────

const paletteTokens = [
  'mapGround',
  'mapLawn',
  'mapWoods',
  'mapRoad',
  'mapWalkway',
  'mapRoof',
  'mapWall',
  'mapWater',
] as const satisfies readonly ColorToken[];

type PaletteToken = (typeof paletteTokens)[number];

function buildPalette() {
  const colors = Object.fromEntries(paletteTokens.map((t) => [t, new THREE.Color()])) as Record<PaletteToken, THREE.Color>;
  const make = (token: PaletteToken, extra: THREE.MeshStandardMaterialParameters = {}) => {
    const material = new THREE.MeshStandardMaterial({ roughness: 1, ...extra });
    // Share the palette Color object, so recoloring `colors` re-themes the whole scene.
    material.color = colors[token];
    return material;
  };
  const offset = (order: number) => ({
    polygonOffset: true,
    polygonOffsetFactor: -order,
    polygonOffsetUnits: -order,
    side: THREE.DoubleSide,
  });
  const materials = {
    ground: make('mapGround'),
    lawn: make('mapLawn', offset(1)),
    woods: make('mapWoods', offset(1)),
    road: make('mapRoad', offset(3)),
    service: make('mapRoad', offset(3)),
    walkway: make('mapWalkway', offset(4)),
    steps: make('mapWalkway', offset(4)),
    water: make('mapWater', offset(2)),
    roof: make('mapRoof', { roughness: 0.85 }),
    wall: make('mapWall'),
    tree: make('mapWoods', { flatShading: true }),
  };
  return {
    colors,
    materials,
    dispose: () => {
      Object.values(materials).forEach((m) => m.dispose());
    },
  };
}

type Materials = ReturnType<typeof buildPalette>['materials'];

const PATH_WIDTH: Record<CampusPath['kind'], number> = { road: 8, service: 5, walkway: 2.4, steps: 3 };

function buildCampus(scene: THREE.Scene, model: CampusModel, materials: Materials) {
  const geometries: THREE.BufferGeometry[] = [];
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], setup?: (m: THREE.Mesh) => void) => {
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    setup?.(mesh);
    scene.add(mesh);
    return mesh;
  };

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9c92, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 1.25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -700, right: 700, top: 700, bottom: -700, near: 1, far: 2000 });
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);

  add(new THREE.PlaneGeometry(4000, 4000), materials.ground, (m) => {
    m.rotation.x = -Math.PI / 2;
    m.position.y = -0.5;
    m.receiveShadow = true;
  });

  for (const space of model.spaces) {
    const geometry = flatShape(space.outline);
    add(geometry, space.kind === 'woods' ? materials.woods : materials.lawn, (m) => {
      m.position.y = 0.05;
      m.receiveShadow = true;
    });
  }

  add(ribbon([model.creek], 7, 0.1), materials.water, (m) => (m.receiveShadow = true));

  for (const kind of ['road', 'service', 'walkway', 'steps'] as const) {
    const lines = model.paths.filter((p) => p.kind === kind).map((p) => p.points);
    if (lines.length) add(ribbon(lines, PATH_WIDTH[kind], 0.15), materials[kind], (m) => (m.receiveShadow = true));
  }

  for (const building of model.buildings) {
    const shape = new THREE.Shape(building.footprint.map((p) => new THREE.Vector2(p.x, p.y)));
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: Math.max(5, building.height), bevelEnabled: false, curveSegments: 1 });
    geometry.rotateX(-Math.PI / 2);
    add(geometry, [materials.roof, materials.wall], (m) => {
      m.castShadow = true;
      m.receiveShadow = true;
    });
  }

  // Trees: low-poly crowns scattered through wooded spaces and lawn edges, placed deterministically.
  const treePositions = model.spaces.flatMap((space) => scatterTrees(space, space.kind === 'woods' ? 900 : 4200));
  const crown = new THREE.IcosahedronGeometry(1, 0);
  geometries.push(crown);
  const trees = new THREE.InstancedMesh(crown, materials.tree, treePositions.length);
  const matrix = new THREE.Matrix4();
  treePositions.forEach((t, i) => {
    matrix.compose(new THREE.Vector3(t.x, t.size * 1.1, -t.y), new THREE.Quaternion(), new THREE.Vector3(t.size, t.size, t.size));
    trees.setMatrixAt(i, matrix);
  });
  trees.castShadow = true;
  scene.add(trees);

  return {
    sun,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      scene.clear();
    },
  };
}

// ─── Weather-alert areas ─────────────────────────────────────────────────────

const hazardColorTokens = ['mapHazardSevere', 'mapHazardCaution'] as const satisfies readonly ColorToken[];

/** Just above the paths, so the shading lies over them rather than under. */
const HAZARD_HEIGHT = 0.3;

interface HazardLayer {
  sync: (areas: MapHazardOverlay[]) => void;
  setColors: (severe: string, caution: string) => void;
  dispose: () => void;
}

/** Translucent fills with a solid edge, kept in their own group so they can change without rebuilding the campus. */
function createHazardLayer(scene: THREE.Scene): HazardLayer {
  const group = new THREE.Group();
  scene.add(group);
  const fill = (tone: HazardTone) =>
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: mapHazardFillOpacity,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -6,
      name: tone,
    });
  const edge = () => new THREE.LineBasicMaterial({ transparent: true, opacity: mapHazardEdgeOpacity, depthWrite: false });
  const fills: Record<HazardTone, THREE.MeshBasicMaterial> = { severe: fill('severe'), caution: fill('caution') };
  const edges: Record<HazardTone, THREE.LineBasicMaterial> = { severe: edge(), caution: edge() };
  let geometries: THREE.BufferGeometry[] = [];

  const clear = () => {
    group.clear();
    geometries.forEach((g) => g.dispose());
    geometries = [];
  };

  return {
    sync: (areas) => {
      clear();
      for (const area of areas) {
        const outline = hazardOutline(area.shape);
        const surface = flatShape(outline);
        const rim = new THREE.BufferGeometry().setFromPoints(outline.map((p) => new THREE.Vector3(p.x, HAZARD_HEIGHT, -p.y)));
        geometries.push(surface, rim);
        const mesh = new THREE.Mesh(surface, fills[area.tone]);
        mesh.position.y = HAZARD_HEIGHT;
        mesh.renderOrder = 1;
        const line = new THREE.LineLoop(rim, edges[area.tone]);
        line.renderOrder = 2;
        group.add(mesh, line);
      }
    },
    setColors: (severe, caution) => {
      fills.severe.color.set(severe);
      edges.severe.color.set(severe);
      fills.caution.color.set(caution);
      edges.caution.color.set(caution);
    },
    dispose: () => {
      clear();
      scene.remove(group);
      [...Object.values(fills), ...Object.values(edges)].forEach((m) => m.dispose());
    },
  };
}

/** Polygon lying on the ground. World x = east, world z = −north. */
function flatShape(outline: MapPoint[]): THREE.BufferGeometry {
  const geometry = new THREE.ShapeGeometry(new THREE.Shape(outline.map((p) => new THREE.Vector2(p.x, p.y))));
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/** Flat strips along polylines (paths, the creek). */
function ribbon(lines: MapPoint[][], width: number, y: number): THREE.BufferGeometry {
  const positions: number[] = [];
  for (const line of lines) {
    for (const [a, b] of segments(line, false)) {
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      if (length < 0.5) continue;
      const nx = (-(b.y - a.y) / length) * (width / 2);
      const ny = ((b.x - a.x) / length) * (width / 2);
      const quad: MapPoint[] = [
        { x: a.x + nx, y: a.y + ny },
        { x: a.x - nx, y: a.y - ny },
        { x: b.x - nx, y: b.y - ny },
        { x: a.x + nx, y: a.y + ny },
        { x: b.x - nx, y: b.y - ny },
        { x: b.x + nx, y: b.y + ny },
      ];
      for (const corner of quad) positions.push(corner.x, y, -corner.y);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  // Strips are flat on the ground, so every normal points straight up.
  const normals = new Float32Array(positions.length);
  for (let i = 1; i < normals.length; i += 3) normals[i] = 1;
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  return geometry;
}
