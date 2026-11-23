import { HStack, Image, SafeAreaInset, Spacer, Text, VStack, ZStack } from '../ui/primitives';
import { SpecimenPlate } from '../ui/components/SpecimenPlate';
import { PillButton } from '../ui/components/PillButton';
import { useLoginViewModel } from '../viewmodels/useLoginViewModel';

/** Figma: "Login/Splash". */
export function LoginScreen() {
  const { state, actions } = useLoginViewModel();
  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <Image name="skyPixels" allowsHitTesting={false} />
      <VStack alignment="leading" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ horizontal: 'xxl' }}>
        <SafeAreaInset edge="top" />
        <HStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'l' }}>
          <Text style="footnote" tracking="brand">
            {state.brand}
          </Text>
          <Spacer />
          <Text style="footnote">{state.version}</Text>
        </HStack>
        <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'l' }}>
          <SpecimenPlate />
        </VStack>
        <Spacer minLength="xxl" />
        <VStack alignment="leading" spacing="l">
          <Text style="largeTitle">{state.headline}</Text>
          <Text style="body">{state.subheadline}</Text>
        </VStack>
        <VStack spacing="l" frame={{ maxWidth: 'infinity' }} padding={{ top: 'huge', bottom: 'xl' }}>
          <PillButton title="[ GET STARTED ]" size="large" fullWidth onTap={actions.getStarted} />
          <Text style="caption" tracking="label" onTap={actions.signIn}>
            I ALREADY HAVE AN ACCOUNT
          </Text>
        </VStack>
        <SafeAreaInset edge="bottom" />
      </VStack>
    </ZStack>
  );
}
