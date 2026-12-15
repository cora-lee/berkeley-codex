import { HStack, Spacer, Text, TextField, VStack } from '../ui/primitives';
import { PillButton } from '../ui/components/PillButton';
import { useLandingViewModel } from './useLandingViewModel';

/**
 * Web landing page only, not part of the app: the name, one line, a waitlist and a way into the demo.
 * Styled after the Figma guide "Hand-drawn Wellness — Ink Blue on Paper" (Login/Splash).
 */
const LANDING = {
  brand: 'fawn',
  headline: 'making campus nature visible, so everyone can respond with care.',
  emailPlaceholder: 'your email',
  joinTitle: 'join waitlist',
  joiningTitle: 'joining…',
  joinedNote: "you're on the list. we'll write when fawn is ready.",
  failedNote: "that didn't go through. try again in a moment.",
  demoTitle: 'try the demo',
} as const;

export function LandingView() {
  const { state, actions } = useLandingViewModel();
  return (
    <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="paper" padding={{ horizontal: 'xxl' }}>
      <Spacer minLength="jumbo" />
      <VStack spacing="xxxl" frame={{ maxWidth: 'deviceWidth' }}>
        <VStack spacing="m">
          <Text style="largeTitle" color="ink">
            {LANDING.brand}
          </Text>
          <Text style="title3" color="ink" multilineTextAlignment="center">
            {LANDING.headline}
          </Text>
        </VStack>
        <VStack spacing="m" frame={{ maxWidth: 'infinity' }}>
          {state.isJoined ? (
            <Text style="body" color="ink" multilineTextAlignment="center">
              {LANDING.joinedNote}
            </Text>
          ) : (
            <>
              <HStack
                frame={{ maxWidth: 'infinity' }}
                padding={{ vertical: 'l', horizontal: 'xl' }}
                stroke={{ color: 'primary', width: 'regular' }}
                cornerRadius="m"
              >
                <TextField
                  placeholder={LANDING.emailPlaceholder}
                  text={state.email}
                  onChange={actions.setEmail}
                  style="headline"
                  keyboardType="emailAddress"
                  autocapitalization="never"
                  onSubmit={actions.joinWaitlist}
                />
              </HStack>
              <PillButton
                title={state.isSubmitting ? LANDING.joiningTitle : LANDING.joinTitle}
                size="large"
                fullWidth
                isEnabled={state.canSubmit}
                onTap={actions.joinWaitlist}
              />
              {state.didFail && (
                <Text style="caption" color="destructive" multilineTextAlignment="center">
                  {LANDING.failedNote}
                </Text>
              )}
            </>
          )}
          <PillButton title={LANDING.demoTitle} variant="secondary" size="large" fullWidth onTap={actions.openDemo} />
        </VStack>
      </VStack>
      <Spacer minLength="jumbo" />
    </VStack>
  );
}
