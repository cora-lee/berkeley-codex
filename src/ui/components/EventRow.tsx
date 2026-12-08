import { HStack, RemoteImage, Text, VStack } from '../primitives';
import type { EventCategory } from '../../models/CampusEvent';
import { eventTint } from '../eventTints';
import { RaisedSurface } from './RaisedSurface';

export interface EventRowProps {
  title: string;
  category: EventCategory;
  categoryLabel: string;
  /** `time`: "10 AM" over "2 hr". `date`: "Dec" over "12", for "Coming up". */
  leadingStyle: 'time' | 'date';
  leadingTop: string;
  leadingBottom: string;
  place: string;
  hostName: string;
  goingLine: string;
  isGoing: boolean;
  /** Thumbnail on the trailing edge; its credit shows on the event itself. */
  photoUrl: string | null;
  /** A weather alert covers it, shown under the host line. */
  alertNote?: string | null;
  onTap: () => void;
}

/** One event in a list: category colour bar, time or date, title, place and host, and a photo. Swift: a `NavigationLink` row. */
export function EventRow({
  title,
  category,
  categoryLabel,
  leadingStyle,
  leadingTop,
  leadingBottom,
  place,
  hostName,
  goingLine,
  isGoing,
  photoUrl,
  alertNote = null,
  onTap,
}: EventRowProps) {
  const tint = eventTint[category];
  return (
    <RaisedSurface cornerRadius="m" frame={{ maxWidth: 'infinity' }} onTap={onTap} accessibilityLabel={title}>
      <HStack alignment="top" spacing="m" padding="m" frame={{ maxWidth: 'infinity' }}>
        <VStack frame={{ width: 'eventCategoryBar', maxHeight: 'infinity' }} cornerRadius="full" background={tint} />
        <VStack alignment="leading" spacing="xxxs" frame={{ width: 'eventLeadingColumn' }}>
          {leadingStyle === 'time' ? (
            <>
              <Text style="subheadline" weight="semibold" lineLimit={1}>
                {leadingTop}
              </Text>
              <Text style="caption" color="secondary" lineLimit={1}>
                {leadingBottom}
              </Text>
            </>
          ) : (
            <>
              <Text style="caption2" weight="semibold" color={tint} textCase="uppercase" lineLimit={1}>
                {leadingTop}
              </Text>
              <Text style="title2" lineLimit={1}>
                {leadingBottom}
              </Text>
            </>
          )}
        </VStack>
        <VStack alignment="leading" spacing="xxs" frame={{ maxWidth: 'infinity' }}>
          <Text style="caption2" weight="semibold" color={tint}>
            {categoryLabel}
          </Text>
          <Text style="headline" lineLimit={2}>
            {title}
          </Text>
          <Text style="footnote" color="secondary" lineLimit={1}>
            {place}
          </Text>
          <Text style="caption" color={isGoing ? 'accent' : 'secondary'} weight={isGoing ? 'semibold' : undefined} lineLimit={1}>
            {hostName} · {goingLine}
          </Text>
          {alertNote && (
            <Text style="caption" weight="semibold" color="alertSevere">
              {alertNote}
            </Text>
          )}
        </VStack>
        {photoUrl && <RemoteImage url={photoUrl} frame={{ width: 'eventRowPhoto', height: 'eventRowPhoto' }} cornerRadius="s" />}
      </HStack>
    </RaisedSurface>
  );
}
