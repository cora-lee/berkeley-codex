import { SafeAreaInset, ScrollView, Text, VStack, ZStack } from '../ui/primitives';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import { ResultBadge } from '../ui/components/ResultBadge';
import { DetailTable } from '../ui/components/DetailTable';
import { FieldNoteCard } from '../ui/components/FieldNoteCard';
import { PillButton } from '../ui/components/PillButton';
import { usePlantDetailViewModel } from '../viewmodels/usePlantDetailViewModel';

/**
 * Plant entry. No dedicated Figma frame exists — composed from the "CAMERA 3" result layout.
 */
export function PlantDetailScreen({ speciesId }: { speciesId: string }) {
  const { state, actions } = usePlantDetailViewModel(speciesId);
  const { species } = state;

  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <ScrollView>
        <VStack spacing="m" padding={{ horizontal: 'xxl', bottom: 'xxl' }}>
          <SafeAreaInset edge="top" />
          <ResultBadge
            glyph={state.isRevealed ? species?.glyph : undefined}
            topLabel={state.statusBadge}
            topLabelFilled={state.isCollected}
            bottomLabel={state.codexTag}
          />
          {species && state.isRevealed ? (
            <>
              <VStack spacing="xxs">
                <Text style="caption2" tracking="title">
                  {state.eyebrow}
                </Text>
                <Text style="title" multilineTextAlignment="center">
                  {species.commonName}
                </Text>
                <Text style="subheadline" italic>
                  {species.scientificName}
                </Text>
              </VStack>
              <VStack spacing="m" frame={{ maxWidth: 'infinity' }} padding={{ top: 'xs' }}>
                <DetailTable rows={state.details} />
                <FieldNoteCard text={species.fieldNote} />
                {!state.isCollected && (
                  <PillButton title="FIND IT · OPEN CAMERA +" size="large" fullWidth onTap={actions.openCamera} />
                )}
              </VStack>
            </>
          ) : (
            <VStack spacing="l" frame={{ maxWidth: 'infinity' }}>
              <VStack spacing="xxs">
                <Text style="caption2" tracking="title">
                  UNDISCOVERED
                </Text>
                <Text style="title">Not yet found</Text>
                <Text style="subheadline" italic multilineTextAlignment="center">
                  Somewhere on campus. Photograph it to unlock this entry.
                </Text>
              </VStack>
              <PillButton title="OPEN CAMERA +" size="large" fullWidth onTap={actions.openCamera} />
            </VStack>
          )}
          <SafeAreaInset edge="bottom" />
        </VStack>
      </ScrollView>
      <VStack frame={{ maxWidth: 'infinity' }}>
        <SafeAreaInset edge="top" />
        <ScreenHeader onBack={actions.back} />
      </VStack>
    </ZStack>
  );
}
