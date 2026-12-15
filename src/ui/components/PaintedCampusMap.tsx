import { useEffect, useRef } from 'react';
import type { MapCamera, MapPoint } from '../../models/CampusMap';
import type { MapHazardOverlay } from '../../models/WeatherAlert';
import { colorVar } from '../theme';
import { mapHazardEdgeOpacity, mapHazardEdgeWidth, mapHazardFillOpacity, metrics, type ColorToken } from '../tokens';
import { assets } from '../assets';
import { hazardOutline } from '../../logic/weatherAlert';
import { metersPerPoint } from '../../logic/campusMap';
import {
  ART_PIXELS_PER_METER,
  artFrame,
  ILLUSTRATION_SIZE,
  mapPointToArt,
  paintedArtCamera,
  paintedPan,
} from '../../logic/illustratedMap';
import { placeAnnotation, useMapCamera, type MapAnnotation } from './useMapCamera';
import { MapAnnotationLayer } from './MapAnnotationLayer';
import { QuestRouteLayer, type QuestRouteStyle } from './QuestRouteLayer';

/** A quest route drawn on the painting, in campus-map meters. Swift: `MapPolyline`s with the route's stroke style. */
export interface MapRouteOverlay {
  id: string;
  walked: MapPoint[];
  ahead: MapPoint[];
  style: QuestRouteStyle;
  tint: ColorToken;
  /** Varies which way the legs bend, per quest. */
  seed: number;
}

export interface PaintedCampusMapProps {
  camera: MapCamera;
  isCameraAnimated: boolean;
  annotations: MapAnnotation[];
  /** Quest routes, bottom to top. */
  routes: MapRouteOverlay[];
  /** Areas to avoid under a weather alert, shaded over the painting. */
  hazardAreas: MapHazardOverlay[];
  onCameraChange: (camera: MapCamera) => void;
  onBackgroundTap: () => void;
}

/** The floating card covers the bottom of the map, so the painting may stop short under it (see `clampedCamera`). */
const UNDER_CARD = { top: 0, bottom: metrics.mapCardClearance, leading: 0, trailing: 0 };

const hazardColor: Record<MapHazardOverlay['tone'], ColorToken> = { severe: 'mapHazardSevere', caution: 'mapHazardCaution' };

/**
 * The Figma "MAP VIEW" painting as the campus map: north up, panned and pinched, with quest
 * routes and hazard areas painted on and annotations laid over it.
 * Swift: a custom map view: the painting in a `ZStack` with `.offset` / `.frame` from the camera, `Path` overlays, and
 * annotation views placed with `.position`; `MagnifyGesture` + `DragGesture` drive the camera. See NATIVE_TODO.md.
 */
export function PaintedCampusMap({ camera, isCameraAnimated, annotations, routes, hazardAreas, onCameraChange, onBackgroundTap }: PaintedCampusMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const annotationNodes = useRef(new Map<string, HTMLDivElement>());
  const annotationsRef = useRef(annotations);
  annotationsRef.current = annotations;

  const { values, metersPerPointRef } = useMapCamera({
    camera,
    isCameraAnimated,
    containerRef,
    canvasHostRef,
    onCameraChange,
    onBackgroundTap,
    panBy: (current, dx, dy) => paintedPan(current, dx, dy),
  });
  const { centerX, centerY, distance } = values;

  useEffect(() => {
    const host = canvasHostRef.current;
    const art = artRef.current;
    if (!host || !art) return;
    let lastKey = '';
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      metersPerPointRef.current = metersPerPoint(distance.get(), height);
      const viewport = { width, height };
      const view = paintedArtCamera(
        { center: { x: centerX.get(), y: centerY.get() }, distance: distance.get(), heading: 0, pitch: 0 },
        viewport,
        UNDER_CARD,
      );
      const frame = artFrame(view, viewport);
      const key = [frame.x, frame.y, frame.width].join('|');
      if (key !== lastKey) {
        lastKey = key;
        art.style.transform = `translate(${frame.x}px, ${frame.y}px)`;
        art.style.width = `${frame.width}px`;
        art.style.height = `${frame.height}px`;
      }
      for (const annotation of annotationsRef.current) {
        const node = annotationNodes.current.get(annotation.id);
        if (!node) continue;
        const point = mapPointToArt(annotation.position);
        const x = frame.x + point.x * view.zoom;
        const y = frame.y + point.y * view.zoom;
        const isVisible = x > -width * 0.15 && x < width * 1.15 && y > -height * 0.15 && y < height * 1.15;
        // Lower on screen reads as nearer.
        placeAnnotation(node, x, y, annotation.anchor, isVisible, 1 - y / height / 2, annotation.zPriority);
      }
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [centerX, centerY, distance, metersPerPointRef]);

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', flex: '1 1 0', alignSelf: 'stretch', minHeight: 0, overflow: 'hidden', touchAction: 'none', background: colorVar('paper') }}
    >
      <div ref={canvasHostRef} style={{ position: 'absolute', inset: 0 }}>
        {/* First child: a tap here is a tap on the map itself, which clears the selection. */}
        <div style={{ position: 'absolute', inset: 0 }} />
        <div ref={artRef} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', willChange: 'transform' }}>
          <img
            src={assets.campusIllustration.src}
            alt=""
            draggable={false}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', userSelect: 'none' }}
          />
          <div style={{ position: 'absolute', inset: 0 }}>
            <HazardLayer areas={hazardAreas} />
          </div>
          {routes.map((route) => (
            <div key={route.id} style={{ position: 'absolute', inset: 0 }}>
              <QuestRouteLayer
                walked={route.walked.map(mapPointToArt)}
                ahead={route.ahead.map(mapPointToArt)}
                style={route.style}
                tint={route.tint}
                seed={route.seed}
              />
            </div>
          ))}
        </div>
      </div>
      <MapAnnotationLayer annotations={annotations} nodesRef={annotationNodes} />
    </div>
  );
}

/** Weather-alert areas painted on: a translucent wash with a solid edge, so the painting reads through. */
function HazardLayer({ areas }: { areas: MapHazardOverlay[] }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${ILLUSTRATION_SIZE.width} ${ILLUSTRATION_SIZE.height}`}
      preserveAspectRatio="none"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
    >
      {areas.map((area) => {
        const points = hazardOutline(area.shape)
          .map(mapPointToArt)
          .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' ');
        const color = colorVar(hazardColor[area.tone]);
        return (
          <g key={area.id}>
            <polygon points={points} fill={color} opacity={mapHazardFillOpacity} />
            <polygon
              points={points}
              fill="none"
              stroke={color}
              strokeOpacity={mapHazardEdgeOpacity}
              strokeWidth={mapHazardEdgeWidth * ART_PIXELS_PER_METER}
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </svg>
  );
}
