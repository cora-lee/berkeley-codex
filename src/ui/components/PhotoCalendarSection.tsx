import { HStack, LazyVGrid, Spacer, Text, VStack } from '../primitives';
import type { MonthNumber } from '../../models/Seasonality';
import { PhotoMonthTile } from './PhotoMonthTile';
import { PhotoGrid, type PhotoGridItem } from './PhotoGrid';

export interface PhotoCalendarMonth {
  id: MonthNumber;
  label: string;
  count: number;
  coverUrl: string | null;
  isSelected: boolean;
  isCurrent: boolean;
}

export interface PhotoCalendarSectionProps {
  months: PhotoCalendarMonth[];
  /** "Photos from every year, by the month they were taken. Seen most in April." */
  caption: string;
  /** "April" */
  monthTitle: string;
  /** "18 photos" */
  countLine: string;
  photos: PhotoGridItem[];
  /** Shown instead of the grid when the chosen month has no photos. */
  emptyLine: string;
  onSelectMonth: (month: MonthNumber) => void;
  /** A photo in the chosen month was tapped: open it as a post. */
  onSelectPhoto: (id: string) => void;
}

/**
 * The calendar tab on a plant or animal profile: the year as twelve month tiles, then the chosen month's photos
 * edge to edge. Swift: a `VStack` of a `LazyVGrid(columns: 4)` and the profile's photo grid, filtered.
 */
export function PhotoCalendarSection({ months, caption, monthTitle, countLine, photos, emptyLine, onSelectMonth, onSelectPhoto }: PhotoCalendarSectionProps) {
  return (
    <VStack alignment="leading" spacing="none" frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="m" padding={{ horizontal: 'l', top: 'm', bottom: 'l' }} frame={{ maxWidth: 'infinity' }}>
        <Text style="footnote" color="secondary">
          {caption}
        </Text>
        <LazyVGrid columns={4} spacing="m">
          {months.map((month) => (
            <PhotoMonthTile
              key={month.id}
              label={month.label}
              count={month.count}
              coverUrl={month.coverUrl}
              isSelected={month.isSelected}
              isCurrent={month.isCurrent}
              onTap={() => onSelectMonth(month.id)}
            />
          ))}
        </LazyVGrid>
        <HStack frame={{ maxWidth: 'infinity' }}>
          <Text style="headline">{monthTitle}</Text>
          <Spacer />
          <Text style="subheadline" color="secondary">
            {countLine}
          </Text>
        </HStack>
      </VStack>
      {photos.length > 0 ? (
        <PhotoGrid items={photos} onSelect={onSelectPhoto} />
      ) : (
        <VStack padding={{ horizontal: 'l', vertical: 'xxl' }} frame={{ maxWidth: 'infinity' }}>
          <Text style="subheadline" color="tertiary" multilineTextAlignment="center">
            {emptyLine}
          </Text>
        </VStack>
      )}
    </VStack>
  );
}
