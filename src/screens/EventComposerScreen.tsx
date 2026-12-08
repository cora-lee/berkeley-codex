import { useRef } from 'react';
import { readImageFiles } from '../platform/camera';
import { Divider, HStack, SafeAreaInset, ScrollView, Spacer, Text, TextField, VStack, ZStack } from '../ui/primitives';
import { FormSection } from '../ui/components/FormSection';
import { ChoiceChips } from '../ui/components/ChoiceChips';
import { MonthCalendar } from '../ui/components/MonthCalendar';
import { StepperRow } from '../ui/components/StepperRow';
import { PillButton } from '../ui/components/PillButton';
import { ReportPhotoStrip } from '../ui/components/ReportPhotoStrip';
import { useEventComposerViewModel } from '../viewmodels/useEventComposerViewModel';

/**
 * Form for posting a nature or restoration event to the campus calendar.
 * NATIVE: present as `.sheet` with `.presentationDetents([.large])` and `.interactiveDismissDisabled(hasChanges)`,
 * with keyboard avoidance and focus moving field to field (`@FocusState`) — see NATIVE_TODO.md.
 * Swift: `NavigationStack { Form { Section … } }` with Cancel / Post in `.toolbar`.
 */
export function EventComposerScreen() {
  const { state, actions } = useEventComposerViewModel();
  const { draft } = state;
  // Hidden file input for promo photos. On iPhone it offers Take Photo or Photo Library.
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
    <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <SafeAreaInset edge="top" />
      <ZStack frame={{ maxWidth: 'infinity', height: 'topBarHeight' }}>
        <Text style="headline">{state.title}</Text>
        <HStack padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
          <Text style="callout" onTap={actions.cancel}>
            Cancel
          </Text>
          <Spacer />
          <Text
            style="callout"
            weight="semibold"
            color={state.canPost ? 'accent' : 'tertiary'}
            onTap={state.canPost ? actions.post : undefined}
            accessibilityLabel="Post event"
          >
            Post
          </Text>
        </HStack>
      </ZStack>
      <Divider />
      <ScrollView frame={{ maxWidth: 'infinity' }}>
        <VStack spacing="xl" padding={{ horizontal: 'l', vertical: 'l' }} frame={{ maxWidth: 'infinity' }}>
          <FormSection title="What">
            <TextField placeholder="Event name" text={draft.title} onChange={actions.setTitle} style="headline" maxLength={state.titleMaxLength} />
            <Divider />
            <ChoiceChips options={state.categories} perRow={3} onSelect={actions.setCategory} />
          </FormSection>

          <FormSection title="Who's hosting">
            <ChoiceChips options={state.hostKinds} perRow={3} onSelect={actions.setHostKind} />
            {state.showsHostName ? (
              <>
                <Divider />
                <TextField placeholder={state.hostNamePlaceholder} text={draft.hostName} onChange={actions.setHostName} autocapitalization="words" />
              </>
            ) : (
              <Text style="footnote" color="secondary">
                {state.postingAsLine}
              </Text>
            )}
          </FormSection>

          <FormSection title="When" footer={`${state.dateLine}, ${state.startLine} for ${state.durationLine}`}>
            <MonthCalendar
              {...state.calendar}
              onSelect={actions.selectDate}
              onPrevious={actions.showPreviousMonth}
              onNext={actions.showNextMonth}
            />
            <Divider />
            <StepperRow
              label="Starts"
              value={state.startLine}
              canDecrement={state.canEarlier}
              canIncrement={state.canLater}
              decrementLabel="Start 30 minutes earlier"
              incrementLabel="Start 30 minutes later"
              onDecrement={actions.startEarlier}
              onIncrement={actions.startLater}
            />
            <Divider />
            <StepperRow
              label="Length"
              value={state.durationLine}
              canDecrement={state.canShorter}
              canIncrement={state.canLonger}
              decrementLabel="30 minutes shorter"
              incrementLabel="30 minutes longer"
              onDecrement={actions.shorter}
              onIncrement={actions.longer}
            />
          </FormSection>

          <FormSection title="Where">
            <TextField
              placeholder="e.g. Grinnell Natural Area, by the footbridge"
              text={draft.place}
              onChange={actions.setPlace}
              autocapitalization="words"
            />
          </FormSection>

          <FormSection title="Details" footer="What you'll do, who it's for, and anything to bring.">
            <TextField placeholder="Tell people what to expect" text={draft.details} onChange={actions.setDetails} axis="vertical" lineLimit={4} />
          </FormSection>

          <FormSection title="Photos" footer="Optional. Show people what to expect; you can add more until it starts.">
            <ReportPhotoStrip
              photoUrls={draft.photoUrls}
              photoLabel="Event photo"
              canAdd={state.canAddPhoto}
              onAdd={() => photoInput.current?.click()}
              onRemove={actions.removePhoto}
            />
          </FormSection>

          {state.canPost ? (
            <PillButton title="Post event" size="large" fullWidth onTap={actions.post} />
          ) : (
            state.hint && (
              <Text style="footnote" color="secondary" multilineTextAlignment="center" frame={{ maxWidth: 'infinity' }}>
                {state.hint}
              </Text>
            )
          )}
        </VStack>
        <SafeAreaInset edge="bottom" />
      </ScrollView>
      {/* NATIVE: PhotosPicker / camera for event photos — see NATIVE_TODO.md. */}
      <input ref={photoInput} type="file" accept="image/*" multiple hidden onChange={() => void onPhotosPicked()} />
    </VStack>
  );
}
