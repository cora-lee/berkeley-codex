import { LazyVGrid, RemoteImage } from '../primitives';

export interface PhotoGridItem {
  id: string;
  photoUrl: string;
  credit: string;
  /** Graphic (predation, a dead or injured animal): stays blurred in the grid. */
  isObscured: boolean;
}

export interface PhotoGridProps {
  items: PhotoGridItem[];
  /** A tile was tapped: open it as a post. */
  onSelect: (id: string) => void;
}

/**
 * Edge-to-edge square photo grid with hairline gaps, like an Instagram profile. Tapping a tile opens it as a post.
 * Swift: `LazyVGrid` of 3 flexible columns, spacing 2, each tile a `NavigationLink(value: Route.photoPost)`.
 */
export function PhotoGrid({ items, onSelect }: PhotoGridProps) {
  return (
    <LazyVGrid columns={3} spacing="xxxs">
      {items.map((item) => (
        <RemoteImage
          key={item.id}
          url={item.photoUrl}
          aspectRatio={1}
          description={item.isObscured ? `Sensitive photo. ${item.credit}` : item.credit}
          blur={item.isObscured ? 'sensitive' : 'none'}
          onTap={() => onSelect(item.id)}
        />
      ))}
    </LazyVGrid>
  );
}
