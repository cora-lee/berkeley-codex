import { SafeAreaInset, Spacer, Text, VStack } from '../ui/primitives';
import { PillButton } from '../ui/components/PillButton';
import { useLoginViewModel } from '../viewmodels/useLoginViewModel';

/** Figma "Login/Splash": the name alone on paper, and the way in at the bottom. */
export function LoginScreen() {
  const { state, actions } = useLoginViewModel();
  return (
    <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background" padding={{ horizontal: 'xxl' }}>
      <SafeAreaInset edge="top" />
      <Spacer />
      <Text style="largeTitle" textCase="lowercase">
        {state.brand}
      </Text>
      <Spacer />
      <VStack spacing="l" frame={{ maxWidth: 'infinity' }} padding={{ bottom: 'xl' }}>
        <PillButton title="Get started" size="large" fullWidth onTap={actions.getStarted} />
        <Text style="caption" textCase="lowercase" onTap={actions.signIn}>
          I already have an account
        </Text>
      </VStack>
      <SafeAreaInset edge="bottom" />
    </VStack>
  );
}
