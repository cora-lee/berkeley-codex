import { AnimatePresence, motion } from 'framer-motion';
import { SafeAreaInset, VStack, ZStack } from '../ui/primitives';
import { NavigationStack } from '../ui/navigation/NavigationStack';
import { FullScreenCover } from '../ui/navigation/FullScreenCover';
import { TabBar } from '../ui/components/TabBar';
import { spring } from '../ui/motion';
import { metrics } from '../ui/tokens';
import type { AppTab, Route } from '../models/Navigation';
import { useRootViewModel } from '../viewmodels/useRootViewModel';
import { LoginScreen } from './LoginScreen';
import { FeedScreen } from './FeedScreen';
import { MapScreen } from './MapScreen';
import { CodexScreen } from './CodexScreen';
import { CameraScreen } from './CameraScreen';
import { AnimalDetailScreen } from './AnimalDetailScreen';
import { PlantDetailScreen } from './PlantDetailScreen';
import { CollectibleCardScreen } from './CollectibleCardScreen';
import { ProfilePhotoScreen } from './ProfilePhotoScreen';
import { EventsScreen } from './EventsScreen';
import { EventDetailScreen } from './EventDetailScreen';
import { SunsetDetailScreen } from './SunsetDetailScreen';
import { EventComposerScreen } from './EventComposerScreen';
import { PhotoPostScreen } from './PhotoPostScreen';
import { QuestDetailScreen } from './QuestDetailScreen';
import { BadgeScreen } from './BadgeScreen';
import { SettingsScreen } from './SettingsScreen';

const tabs: AppTab[] = ['feed', 'map', 'events', 'codex'];

const tabRoots: Record<AppTab, () => JSX.Element> = {
  feed: FeedScreen,
  map: MapScreen,
  events: EventsScreen,
  codex: CodexScreen,
};

function destination(route: Route) {
  switch (route.kind) {
    case 'plantDetail':
      return <PlantDetailScreen speciesId={route.speciesId} />;
    case 'animalDetail':
      return <AnimalDetailScreen animalId={route.animalId} />;
    case 'eventDetail':
      return <EventDetailScreen eventId={route.eventId} />;
    case 'sunsetDetail':
      return <SunsetDetailScreen />;
    case 'photoPost':
      return <PhotoPostScreen profile={route.profile} photoId={route.photoId} />;
    case 'questDetail':
      return <QuestDetailScreen questId={route.questId} />;
    case 'settings':
      return <SettingsScreen />;
  }
}

/**
 * App root. Swift:
 * ```
 * if session == .signedOut { LoginView() } else {
 *   TabView(selection:) { NavigationStack(path:) { … } }  // custom tab bar overlay
 *     .fullScreenCover(isPresented:) { CameraView() }
 * }
 * ```
 */
/** Swift: `TabView` content swaps with `.transition(.opacity.combined(with: .offset(y: 8)))`. Hidden tabs stay mounted. */
const tabContentVariants = {
  shown: { opacity: 1, y: 0, display: 'flex', transition: spring('reveal') },
  hidden: { opacity: 0, y: 8, transition: { duration: 0 }, transitionEnd: { display: 'none' } },
};

export function RootView() {
  const { state, actions } = useRootViewModel();
  const isTabBarHidden = state.paths[state.selectedTab].length > 0;

  return (
    <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background="background" clipped>
      <AnimatePresence mode="wait" initial={false}>
        {state.session === 'signedOut' ? (
          <motion.div
            key="login"
            exit={{ opacity: 0, scale: 0.96 }}
            transition={spring('smooth')}
            style={{ display: 'flex', flexDirection: 'column', flex: '1 1 0', alignSelf: 'stretch', minHeight: 0 }}
          >
            <LoginScreen />
          </motion.div>
        ) : (
          <motion.div
            key="app"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={spring('smooth')}
            style={{ display: 'flex', flexDirection: 'column', flex: '1 1 0', alignSelf: 'stretch', minHeight: 0 }}
          >
            <ZStack alignment="bottom" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
              {tabs.map((tab) => {
                const Root = tabRoots[tab];
                // Every tab stays mounted so scroll position and stack survive tab switches.
                return (
                  <VStack
                    key={tab}
                    frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
                    initial={false}
                    variants={tabContentVariants}
                    animate={tab === state.selectedTab ? 'shown' : 'hidden'}
                  >
                    <NavigationStack root={<Root />} path={state.paths[tab]} destination={destination} onPop={actions.pop} />
                  </VStack>
                );
              })}
              <VStack
                frame={{ maxWidth: 'infinity' }}
                initial={false}
                animate={{ y: isTabBarHidden ? metrics.tabBarClearance : 0 }}
                transition={spring('navigation')}
              >
                {/* Figma: the drawn tab bar floats over the content, centred above the home indicator. */}
                <VStack frame={{ maxWidth: 'infinity' }} padding={{ bottom: 's' }} allowsHitTesting={false}>
                  <TabBar tabs={tabs} selection={state.selectedTab} onSelect={actions.selectTab} />
                  <SafeAreaInset edge="bottom" />
                </VStack>
              </VStack>
            </ZStack>
          </motion.div>
        )}
      </AnimatePresence>
      <CollectibleCardScreen />
      <ProfilePhotoScreen />
      <FullScreenCover isPresented={state.isCameraPresented}>
        <CameraScreen />
      </FullScreenCover>
      {/* NATIVE: `.sheet(item:)` with `.presentationDetents([.large])` — see NATIVE_TODO.md */}
      <FullScreenCover isPresented={state.isEventComposerPresented}>
        <EventComposerScreen />
      </FullScreenCover>
      {/* Above the camera: a badge is awarded the moment the camera closes on a quest's last spot. */}
      <BadgeScreen />
    </ZStack>
  );
}
