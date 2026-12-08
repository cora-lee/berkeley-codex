import type { MutableRefObject } from 'react';
import type { MapAnnotation } from './useMapCamera';

export interface MapAnnotationLayerProps {
  annotations: MapAnnotation[];
  /** Filled with each annotation's view so the renderer can move it every frame. */
  nodesRef: MutableRefObject<Map<string, HTMLDivElement>>;
}

/**
 * Annotation views laid over a map renderer. They start hidden; the renderer places them by projected coordinate.
 * This is the one place that positions views by coordinate, because that is exactly what MapKit annotations do.
 * Swift: the `Annotation { }` content inside `Map { }`.
 */
export function MapAnnotationLayer({ annotations, nodesRef }: MapAnnotationLayerProps) {
  return (
    <>
      {annotations.map((annotation) => (
        <div
          key={annotation.id}
          ref={(node) => {
            if (node) nodesRef.current.set(annotation.id, node);
            else nodesRef.current.delete(annotation.id);
          }}
          style={{ position: 'absolute', left: 0, top: 0, visibility: 'hidden', willChange: 'transform' }}
        >
          {annotation.content}
        </div>
      ))}
    </>
  );
}
