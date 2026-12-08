import { HStack, SafeAreaInset, Spacer, Text, VStack, ZStack } from '../ui/primitives';
import { PillButton } from '../ui/components/PillButton';
import { IntroMosaic } from '../ui/components/IntroMosaic';
import { useLoginViewModel } from '../viewmodels/useLoginViewModel';

/** Figma: "Login/Splash". Plants centered in the open space; the promise sits right above the way in. */
export function LoginScreen() {
  const { state, actions } = useLoginViewModel();
  return (
    <ZStack alignment="top" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background">
      <VStack alignment="leading" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={{ horizontal: 'xxl' }}>
        <SafeAreaInset edge="top" />
        <HStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'l' }}>
          <Text style="footnote" tracking="brand" weight="semibold" color="accent">
            {state.brand}
          </Text>
          <Spacer />
          <Text style="footnote" color="secondary">
            {state.version}
          </Text>
        </HStack>
        <Spacer minLength="xl" />
        <VStack frame={{ maxWidth: 'infinity' }}>
          <IntroMosaic tiles={state.tiles} />
        </VStack>
        <Spacer minLength="xl" />
        <VStack alignment="leading">
          <Text style="largeTitle">{state.headline}</Text>
        </VStack>
        <VStack spacing="l" frame={{ maxWidth: 'infinity' }} padding={{ top: 'xxl', bottom: 'xl' }}>
          <PillButton title="Get started" size="large" fullWidth onTap={actions.getStarted} />
          <Text style="caption" tracking="label" onTap={actions.signIn}>
            I already have an account
          </Text>
        </VStack>
        <SafeAreaInset edge="bottom" />
      </VStack>
    </ZStack>
  );
}
