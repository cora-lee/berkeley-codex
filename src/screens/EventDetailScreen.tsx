import { useRef } from 'react';
import { readImageFiles } from '../platform/camera';
import { SafeAreaInset, Text, VStack } from '../ui/primitives';
import { TopBarSpacer } from '../ui/components/TopBar';
import { TopBarScrollView } from '../ui/components/TopBarScrollView';
import { EventDetailHeader } from '../ui/components/EventDetailHeader';
import { WeatherAlertBanner } from '../ui/components/WeatherAlertBanner';
import { DetailTable } from '../ui/components/DetailTable';
import { PillButton } from '../ui/components/PillButton';
import { EventPhotoStrip } from '../ui/components/EventPhotoStrip';
import { EventRecapSection } from '../ui/components/EventRecapSection';
import { useEventDetailViewModel } from '../viewmodels/useEventDetailViewModel';

/** One event, pushed from the Events tab. Swift: `EventDetailView(event:)` as a `navigationDestination`. */
export function EventDetailScreen({ eventId }: { eventId: string }) {
  const { state, actions } = useEventDetailViewModel(eventId);
  const event = state.event;
  // Hidden file input for event photos. On iPhone it offers Take Photo or Photo Library.
  const photoInput = useRef<HTMLInputElement | null>(null);
  const onPhotosPicked = async () => {
    const input = photoInput.current;
    const files = Array.from(input?.files ?? []);
    if (!input || files.length === 0) return;
    input.value = '';
    const photos = await readImageFiles(files);
    actions.addPhotos(photos.map((photo) => photo.url));
  };
  return (
    <TopBarScrollView title={state.title} onBack={actions.back}>
      <VStack spacing="none">
        <TopBarSpacer />
        {event && (
          // The photo strip scrolls edge to edge, so horizontal padding sits on each block instead of the whole column.
          <VStack alignment="leading" spacing="xl" padding={{ top: 's', bottom: 'xxxl' }} frame={{ maxWidth: 'infinity' }}>
            <VStack alignment="leading" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
              <EventDetailHeader category={event.category} categoryLabel={event.categoryLabel} title={event.title} hostLine={event.hostLine} />
            </VStack>
            {(event.promoPhotos.length > 0 || event.canAddPromo) && (
              <EventPhotoStrip photos={event.promoPhotos} canAdd={event.canAddPromo} inset="l" onAdd={() => photoInput.current?.click()} />
            )}
            <VStack alignment="leading" spacing="xl" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
              {state.alert && (
                <WeatherAlertBanner tone={state.alert.response} title={state.alert.title} body={state.alert.body} source={state.alert.source} />
              )}
              <DetailTable rows={event.rows} />
              <Text style="body">{event.details}</Text>
              {event.isPast ? (
                <Text style="footnote" color="secondary">
                  This event is over.
                </Text>
              ) : (
                <VStack spacing="xs" frame={{ maxWidth: 'infinity' }}>
                  {/* NATIVE: selection haptic on RSVP — see NATIVE_TODO.md */}
                  <PillButton
                    title={event.isGoing ? "You're going" : "I'm going"}
                    variant={event.isGoing ? 'secondary' : 'primary'}
                    size="large"
                    fullWidth
                    onTap={actions.toggleGoing}
                  />
                  <Text style="footnote" color="secondary">
                    {event.goingLine}
                  </Text>
                </VStack>
              )}
              {/* NATIVE: "Add to Calendar" via EventKit (EKEventEditViewController) and a reminder notification — see NATIVE_TODO.md */}
              {/* NATIVE: ShareLink for the event — see NATIVE_TODO.md */}
              {event.showsRecap && (
                <EventRecapSection
                  photos={event.recapPhotos}
                  countLine={event.recapCountLine}
                  emptyLine={event.recapEmptyLine}
                  creditLine={event.recapCreditLine}
                  canAdd={event.canAddRecap}
                  onAdd={() => photoInput.current?.click()}
                />
              )}
              {event.canDelete && (
                <Text style="subheadline" weight="semibold" color="destructive" onTap={actions.deleteEvent} accessibilityLabel="Delete event">
                  Delete event
                </Text>
              )}
            </VStack>
          </VStack>
        )}
        {/* NATIVE: PhotosPicker / camera for event photos — see NATIVE_TODO.md. */}
        <input ref={photoInput} type="file" accept="image/*" multiple hidden onChange={() => void onPhotosPicked()} />
        <SafeAreaInset edge="bottom" />
      </VStack>
    </TopBarScrollView>
  );
}
