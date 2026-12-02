import { LazyVGrid, RemoteImage } from '../primitives';

export interface PhotoGridItem {
  id: string;
  photoUrl: string;
  credit: string;
}

export interface PhotoGridProps {
  items: PhotoGridItem[];
}

/** Edge-to-edge square photo grid with hairline gaps, like an Instagram profile. Swift: `LazyVGrid` of 3 flexible columns, spacing 2. */
export function PhotoGrid({ items }: PhotoGridProps) {
  return (
    <LazyVGrid columns={3} spacing="xxxs">
      {items.map((item) => (
        <RemoteImage key={item.id} url={item.photoUrl} aspectRatio={1} description={item.credit} />
      ))}
    </LazyVGrid>
  );
}
