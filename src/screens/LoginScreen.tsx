import { HStack, SafeAreaInset, Spacer, Text, VStack, ZStack } from '../ui/primitives';
import { PillButton } from '../ui/components/PillButton';
import { IntroMosaic } from '../ui/components/IntroMosaic';
import { useLoginViewModel } from '../viewmodels/useLoginViewModel';

/** Figma: "Login/Splash". Real campus plants up top, the promise and the way in below. */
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
        <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'xl' }}>
          <IntroMosaic tiles={state.tiles} />
        </VStack>
        <Spacer minLength="xl" />
        <VStack alignment="leading" spacing="m">
          <Text style="caption2" tracking="label" color="accent">
            {state.stats}
          </Text>
          <Text style="largeTitle">{state.headline}</Text>
          <Text style="body" color="secondary">
            {state.subheadline}
          </Text>
        </VStack>
        <VStack spacing="l" frame={{ maxWidth: 'infinity' }} padding={{ top: 'xxl', bottom: 'xl' }}>
          <PillButton title="GET STARTED" size="large" fullWidth onTap={actions.getStarted} />
          <Text style="caption" tracking="label" onTap={actions.signIn}>
            I ALREADY HAVE AN ACCOUNT
          </Text>
        </VStack>
        <SafeAreaInset edge="bottom" />
      </VStack>
    </ZStack>
  );
}
