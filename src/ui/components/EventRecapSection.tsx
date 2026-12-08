import { HStack, LazyVGrid, RemoteImage, Spacer, Text, VStack } from '../primitives';
import { PillButton } from './PillButton';

export interface EventRecapPhoto {
  id: string;
  url: string;
  description: string;
}

export interface EventRecapSectionProps {
  photos: EventRecapPhoto[];
  /** "12 photos from 4 people", or "" when there are none. */
  countLine: string;
  /** Shown instead of the grid when there are no photos yet. */
  emptyLine: string;
  /** Attribution for licensed photos in the grid; the tiles are too small to carry it. */
  creditLine: string | null;
  canAdd: boolean;
  onAdd: () => void;
}

/**
 * Photos from an event once it has started, added by the host and the people who went.
 * Swift: `Section { LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 2), count: 3)) { … }; PhotosPicker { … } } header: { … }`.
 */
export function EventRecapSection({ photos, countLine, emptyLine, creditLine, canAdd, onAdd }: EventRecapSectionProps) {
  return (
    <VStack alignment="leading" spacing="s" frame={{ maxWidth: 'infinity' }}>
      <HStack alignment="firstTextBaseline" frame={{ maxWidth: 'infinity' }}>
        <Text style="headline">From the event</Text>
        <Spacer />
        <Text style="footnote" color="secondary">
          {countLine}
        </Text>
      </HStack>
      {photos.length > 0 ? (
        <>
          <LazyVGrid columns={3} spacing="xxxs" cornerRadius="s" clipped>
            {/* NATIVE: context menu with Save / Remove (Remove on your own photos) — see NATIVE_TODO.md */}
            {photos.map((photo) => (
              <RemoteImage key={photo.id} url={photo.url} aspectRatio={1} description={photo.description} />
            ))}
          </LazyVGrid>
          {creditLine && (
            <Text style="caption2" color="secondary">
              {creditLine}
            </Text>
          )}
        </>
      ) : (
        <Text style="subheadline" color="secondary">
          {emptyLine}
        </Text>
      )}
      {canAdd && <PillButton title={photos.length > 0 ? 'Add more photos' : 'Add photos'} variant="secondary" fullWidth onTap={onAdd} />}
    </VStack>
  );
}
