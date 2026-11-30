import { useEffect, useRef, type ReactNode } from 'react';
import { animate, useMotionValue, type MotionValue } from 'framer-motion';
import { useGesture } from '@use-gesture/react';
import * as THREE from 'three';
import type { CampusModel, CampusPath, MapCamera, MapPoint } from '../../models/CampusMap';
import type { ColorToken } from '../tokens';
import { spring } from '../motion';
import { clampCamera, panned } from '../../logic/campusMap';

/** Swift: `Annotation(coordinate:anchor:) { content }` inside `Map { }`. */
export interface MapAnnotation {
  id: string;
  position: MapPoint;
  /** Which point of the content sits on the coordinate. */
  anchor: 'bottom' | 'center';
  content: ReactNode;
}

export interface CampusMapSceneProps {
  model: CampusModel;
  camera: MapCamera;
  /** When true the camera springs to `camera`; otherwise it jumps (gesture updates). */
  isCameraAnimated: boolean;
  annotations: MapAnnotation[];
  onCameraChange: (camera: MapCamera) => void;
  onBackgroundTap: () => void;
}

const FIELD_OF_VIEW = 36;

/**
 * Extruded OpenStreetMap campus rendered with three.js.
 *
 * NATIVE: MapKit `Map(position:)` with `.mapStyle(.standard(elevation: .realistic, pointsOfInterest: .excludingAll))`
 * gives real 3D buildings, gestures and annotations for free — see NATIVE_TODO.md. Annotation layout here is the one
 * place that positions views by coordinate, because that is exactly what MapKit annotations do.
 */
export function CampusMapScene({
  model,
  camera,
  isCameraAnimated,
  annotations,
  onCameraChange,
  onBackgroundTap,
}: CampusMapSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const annotationRefs = useRef(new Map<string, HTMLDivElement>());
  const annotationsRef = useRef(annotations);
  annotationsRef.current = annotations;
  const metersPerPointRef = useRef(1);

  // Camera fields as motion values, so programmatic changes spring and gestures stay direct.
  const centerX = useMotionValue(camera.center.x);
  const centerY = useMotionValue(camera.center.y);
  const distance = useMotionValue(camera.distance);
  const heading = useMotionValue(camera.heading);
  const pitch = useMotionValue(camera.pitch);

  useEffect(() => {
    const targets: [MotionValue<number>, number][] = [
      [centerX, camera.center.x],
      [centerY, camera.center.y],
      [distance, camera.distance],
      [heading, nearestAngle(heading.get(), camera.heading)],
      [pitch, camera.pitch],
    ];
    if (!isCameraAnimated) {
      targets.forEach(([value, target]) => value.jump(target));
      return;
    }
    const controls = targets.map(([value, target]) => animate(value, target, spring('smooth')));
    return () => controls.forEach((c) => c.stop());
  }, [camera, isCameraAnimated, centerX, centerY, distance, heading, pitch]);

  // Build the scene once per model and run the render loop.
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

    let schemeKey = '';
    const applyColors = () => {
      const read = (token: ColorToken) => getComputedStyle(container).getPropertyValue(`--color-${token}`).trim() || '#888888';
      const key = paletteTokens.map(read).join('|');
      if (key === schemeKey) return;
      schemeKey = key;
      for (const token of paletteTokens) palette.colors[token].set(read(token));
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
      metersPerPointRef.current = (2 * d * Math.tan((FIELD_OF_VIEW * Math.PI) / 360)) / height;
      built.sun.position.set(target.x - 380, 620, target.z + 160);
      built.sun.target.position.copy(target);

      renderer.render(scene, view);

      for (const annotation of annotationsRef.current) {
        const node = annotationRefs.current.get(annotation.id);
        if (!node) continue;
        projected.set(annotation.position.x, 0, -annotation.position.y).project(view);
        const visible = projected.z < 1 && Math.abs(projected.x) < 1.3 && Math.abs(projected.y) < 1.3;
        const sx = ((projected.x + 1) / 2) * width;
        const sy = ((1 - projected.y) / 2) * height;
        node.style.visibility = visible ? 'visible' : 'hidden';
        node.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, ${annotation.anchor === 'bottom' ? '-100%' : '-50%'})`;
        // Nearer annotations draw on top.
        node.style.zIndex = String(Math.round((1 - projected.z) * 100000));
      }
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      built.dispose();
      palette.dispose();
      renderer.dispose();
      host.removeChild(renderer.domElement);
    };
  }, [model, centerX, centerY, distance, heading, pitch]);

  const current = (): MapCamera => ({
    center: { x: centerX.get(), y: centerY.get() },
    distance: distance.get(),
    heading: heading.get(),
    pitch: pitch.get(),
  });

  useGesture(
    {
      onDrag: ({ delta: [dx, dy], pinching, tap, event, last, shiftKey }) => {
        if (tap) {
          if (event.target === canvasHostRef.current?.firstChild) onBackgroundTap();
          return;
        }
        if (pinching || last) return;
        // Shift-drag on desktop stands in for the two-finger rotate / tilt of the native map.
        if (shiftKey) {
          onCameraChange(clampCamera({ ...current(), heading: heading.get() - dx * 0.4, pitch: pitch.get() + dy * 0.25 }));
          return;
        }
        onCameraChange(panned(current(), dx, dy, metersPerPointRef.current));
      },
      onPinch: ({ da: [d, a], first, memo }) => {
        const start = first || !memo ? { camera: current(), d, a } : (memo as { camera: MapCamera; d: number; a: number });
        onCameraChange(
          clampCamera({
            ...start.camera,
            distance: (start.camera.distance * start.d) / Math.max(d, 1),
            heading: start.camera.heading - (a - start.a),
          }),
        );
        return start;
      },
      onWheel: ({ delta: [, dy], ctrlKey }) => {
        onCameraChange(clampCamera({ ...current(), distance: distance.get() * Math.exp(dy * (ctrlKey ? 0.01 : 0.0015)) }));
      },
    },
    {
      target: containerRef,
      eventOptions: { passive: false },
      // No pointer capture, so a tap on an annotation still lands on the annotation.
      drag: { filterTaps: true, pointer: { touch: true, capture: false } },
      wheel: { preventDefault: true },
      pinch: { preventDefault: true },
    },
  );

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', flex: '1 1 0', alignSelf: 'stretch', minHeight: 0, overflow: 'hidden', touchAction: 'none' }}
    >
      <div ref={canvasHostRef} style={{ width: '100%', height: '100%' }} />
      {annotations.map((annotation) => (
        <div
          key={annotation.id}
          ref={(node) => {
            if (node) annotationRefs.current.set(annotation.id, node);
            else annotationRefs.current.delete(annotation.id);
          }}
          style={{ position: 'absolute', left: 0, top: 0, visibility: 'hidden', willChange: 'transform' }}
        >
          {annotation.content}
        </div>
      ))}
    </div>
  );
}

/** Keeps heading animations on the short way round. */
function nearestAngle(from: number, to: number): number {
  const delta = ((((to - from) % 360) + 540) % 360) - 180;
  return from + delta;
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
  const standard = (token: PaletteToken, extra: THREE.MeshStandardMaterialParameters = {}) => {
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
    ground: standard('mapGround'),
    lawn: standard('mapLawn', offset(1)),
    woods: standard('mapWoods', offset(1)),
    road: standard('mapRoad', offset(3)),
    service: standard('mapRoad', offset(3)),
    walkway: standard('mapWalkway', offset(4)),
    steps: standard('mapWalkway', offset(4)),
    water: standard('mapWater', offset(2)),
    roof: standard('mapRoof', { roughness: 0.85 }),
    wall: standard('mapWall'),
    tree: standard('mapWoods', { flatShading: true }),
  };
  return {
    colors,
    materials,
    dispose: () => Object.values(materials).forEach((m) => m.dispose()),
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
  const treePositions = model.spaces.flatMap((space) => scatter(space.outline, space.kind === 'woods' ? 900 : 4200, space.id));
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

/** Polygon lying on the ground. World x = east, world z = −north. */
function flatShape(outline: MapPoint[]): THREE.BufferGeometry {
  const geometry = new THREE.ShapeGeometry(new THREE.Shape(outline.map((p) => new THREE.Vector2(p.x, p.y))));
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/** Consecutive point pairs: segments of a polyline, or edges of a closed polygon. */
function segments(points: MapPoint[], closed: boolean): [MapPoint, MapPoint][] {
  const pairs: [MapPoint, MapPoint][] = [];
  points.forEach((point, i) => {
    const next = points[i + 1] ?? (closed ? points[0] : undefined);
    if (next) pairs.push([point, next]);
  });
  return pairs;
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

interface TreeSpot extends MapPoint {
  size: number;
}

/** Deterministic points inside a polygon, one per `areaPerTree` square meters. */
function scatter(outline: MapPoint[], areaPerTree: number, seed: string): TreeSpot[] {
  const xs = outline.map((p) => p.x);
  const ys = outline.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const count = Math.min(40, Math.floor(polygonArea(outline) / areaPerTree));
  let state = [...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const random = () => ((state = (state * 1664525 + 1013904223) >>> 0) / 4294967296);
  const spots: TreeSpot[] = [];
  for (let attempt = 0; spots.length < count && attempt < count * 8; attempt++) {
    const point = { x: minX + random() * (maxX - minX), y: minY + random() * (maxY - minY) };
    if (contains(outline, point)) spots.push({ ...point, size: 4 + random() * 4 });
  }
  return spots;
}

function polygonArea(points: MapPoint[]): number {
  const sum = segments(points, true).reduce((total, [a, b]) => total + a.x * b.y - b.x * a.y, 0);
  return Math.abs(sum / 2);
}

function contains(points: MapPoint[], p: MapPoint): boolean {
  return segments(points, true).reduce((inside, [a, b]) => {
    const crosses = a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x;
    return crosses ? !inside : inside;
  }, false);
}
