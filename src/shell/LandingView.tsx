import { Spacer, Text, VStack } from '../ui/primitives';
import { PillButton } from '../ui/components/PillButton';

/**
 * Web landing page only, not part of the app: the name, one line, and the way to get it.
 * Styled after the Figma guide "Hand-drawn Wellness — Ink Blue on Paper" (Login/Splash).
 */
const LANDING = {
  brand: 'fawn',
  headline: 'making campus nature visible, so everyone can respond with care.',
  downloadTitle: 'download on the App Store',
  androidNote: 'android coming soon',
  // TODO: swap in the real App Store listing once the app is live.
  appStoreUrl: 'https://apps.apple.com/',
} as const;

export function LandingView() {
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
          <PillButton title={LANDING.downloadTitle} size="large" fullWidth onTap={() => window.location.assign(LANDING.appStoreUrl)} />
          <Text style="caption" color="inkFaded">
            {LANDING.androidNote}
          </Text>
        </VStack>
      </VStack>
      <Spacer minLength="jumbo" />
    </VStack>
  );
}
