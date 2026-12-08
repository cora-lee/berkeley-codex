import { HStack, VStack } from '../primitives';
import type { ColorToken } from '../tokens';
import { spring } from '../motion';
import type { PhotoReviewTone } from '../../models/PhotoReview';

export interface PageDot {
  id: string;
  tone: PhotoReviewTone;
}

export interface PageDotsProps {
  dots: PageDot[];
  selectedIndex: number;
}

const toneColor: Record<PhotoReviewTone, ColorToken> = {
  good: 'accent',
  poor: 'destructive',
};

/**
 * One dot per photo: green if it passed the quality check, red if it won't be saved. The current one is a wider capsule.
 * Swift: `HStack(spacing: 6) { ForEach(dots) { Capsule().fill(color).frame(width: isSelected ? 16 : 6, height: 6) } }`.
 */
export function PageDots({ dots, selectedIndex }: PageDotsProps) {
  return (
    <HStack spacing="xs">
      {dots.map((dot, index) => (
        <VStack
          key={dot.id}
          layout
          transition={spring('snappy')}
          frame={{ width: index === selectedIndex ? 'pageDotSelected' : 'pageDot', height: 'pageDot' }}
          background={toneColor[dot.tone]}
          cornerRadius="full"
        />
      ))}
    </HStack>
  );
}
