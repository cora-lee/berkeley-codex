import { Divider, HStack, Spacer, Text, VStack } from '../ui/primitives';
import { TopBarSpacer } from '../ui/components/TopBar';
import { TopBarScrollView } from '../ui/components/TopBarScrollView';
import { PillButton } from '../ui/components/PillButton';
import { ProfileAvatar } from '../ui/components/ProfileAvatar';
import { HighlightCircle } from '../ui/components/HighlightCircle';
import { PhotoGrid } from '../ui/components/PhotoGrid';
import { useSunsetDetailViewModel } from '../viewmodels/useSunsetDetailViewModel';

/**
 * The `sunset` account's page, the same Instagram-profile layout as Oski or a plant: photo, counts, bio,
 * recent evenings, then everyone's photos. Swift: a `ScrollView` pushed on the tab's `NavigationStack`.
 */
export function SunsetDetailScreen() {
  const { state, actions } = useSunsetDetailViewModel();

  return (
    <TopBarScrollView onBack={actions.back} title={state.handle}>
      <VStack alignment="leading" spacing="none">
        <TopBarSpacer />
        <VStack alignment="leading" spacing="m" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
          <HStack frame={{ maxWidth: 'infinity' }}>
            <ProfileAvatar photoUrl={state.avatarUrl} art={state.art} hasRing={state.isLive} onTap={actions.enlargeAvatar} />
            <Spacer />
            {state.stats.map((stat) => (
              <VStack key={stat.id} spacing="none" frame={{ width: 'profileStatWidth' }}>
                <Text style="headline" lineLimit={1}>
                  {stat.value}
                </Text>
                <Text style="subheadline">{stat.label}</Text>
              </VStack>
            ))}
          </HStack>

          <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
            <Text style="headline">{state.name}</Text>
            <Text style="subheadline" italic color="secondary">
              {state.subtitle}
            </Text>
            {/* NATIVE: daily sunset reminder, a local notification 15 minutes before sunset — see NATIVE_TODO.md */}
            <Text style="subheadline" weight="semibold" color={state.isLive ? 'accent' : 'secondary'}>
              {state.statusLine}
            </Text>
            <Text style="body">{state.bio}</Text>
          </VStack>

          {state.primaryTitle && (
            <PillButton
              title={state.primaryTitle}
              variant={state.canPost ? 'primary' : 'secondary'}
              isEnabled={state.canPost}
              fullWidth
              onTap={actions.post}
            />
          )}

          <HStack spacing="l">
            {state.highlights.map((h) => (
              <HighlightCircle key={h.id} label={h.label} photoUrl={h.photoUrl} />
            ))}
          </HStack>
        </VStack>

        <VStack frame={{ maxWidth: 'infinity' }} padding={{ top: 'l' }}>
          <Divider />
          <PhotoGrid items={state.grid} onSelect={actions.openPhoto} />
          <VStack alignment="leading" padding={{ horizontal: 'l', top: 's' }} frame={{ maxWidth: 'infinity' }}>
            <Text style="caption" color="secondary">
              {state.photoSource}
            </Text>
          </VStack>
        </VStack>
        <VStack frame={{ height: 'tabBarClearance' }} />
      </VStack>
    </TopBarScrollView>
  );
}
