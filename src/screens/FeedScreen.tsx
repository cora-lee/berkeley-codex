import { VStack } from '../ui/primitives';
import { TopBarSpacer } from '../ui/components/TopBar';
import { TopBarScrollView } from '../ui/components/TopBarScrollView';
import { PostCard } from '../ui/components/PostCard';
import { SunsetEveningCard } from '../ui/components/SunsetEveningCard';
import { SunsetBanner } from '../ui/components/SunsetBanner';
import { TodayStoriesHeader } from '../ui/components/TodayStoriesHeader';
import { WeatherAlertBanner } from '../ui/components/WeatherAlertBanner';
import { useFeedViewModel, type FeedPostState } from '../viewmodels/useFeedViewModel';

/** Figma: "FEED VIEW". */
export function FeedScreen() {
  const { state, actions } = useFeedViewModel();

  // One post, rendered above or below the sunset post. Swift: a `PostCard` inside each `ForEach`.
  const renderPost = ({ post, postedAgo, avatar, tint, commonName, tags, likesLine, captionLayout, coverMessage }: FeedPostState) => (
    <PostCard
      key={post.id}
      avatar={avatar}
      tint={tint}
      handle={post.subjectHandle}
      location={post.location}
      photo={post.photo}
      subjectName={commonName}
      tags={tags}
      tagStyle={state.tagStyle}
      likesLine={likesLine}
      author={post.authorHandle}
      caption={captionLayout.caption}
      fieldLines={captionLayout.fieldLines}
      postedAgo={postedAgo}
      isLiked={post.isLiked}
      isBookmarked={post.isBookmarked}
      onOpen={() => actions.openPost(post)}
      onOpenTag={(tag) => actions.openEntry(tag.speciesId)}
      onLike={() => actions.toggleLike(post.id)}
      onDoubleTapLike={() => actions.likeIfNeeded(post.id)}
      onBookmark={() => actions.toggleBookmark(post.id)}
      coverMessage={coverMessage}
      onRevealPhoto={() => actions.revealPhoto(post.id)}
    />
  );

  return (
    <TopBarScrollView title={state.title} actionTitle="Camera" actionIcon="iconCamera" onAction={actions.openCamera}>
      <VStack spacing="none">
        <TopBarSpacer />
        {state.alert && (
          <VStack padding={{ horizontal: 'l', top: 's' }} frame={{ maxWidth: 'infinity' }}>
            <WeatherAlertBanner tone={state.alert.response} title={state.alert.title} body={state.alert.body} source={state.alert.source} />
          </VStack>
        )}
        {state.sunsetBanner && (
          <VStack padding={{ horizontal: 'l', top: state.alert ? 'm' : 's' }} frame={{ maxWidth: 'infinity' }}>
            <SunsetBanner
              photoUrl={state.sunsetBanner.photoUrl}
              title={state.sunsetBanner.title}
              body={state.sunsetBanner.body}
              actionTitle={state.sunsetBanner.actionTitle}
              onAdd={actions.postSunset}
            />
          </VStack>
        )}
        <VStack padding={{ top: state.alert || state.sunsetBanner ? 'm' : 's', bottom: 'l' }} frame={{ maxWidth: 'infinity' }}>
          <TodayStoriesHeader
            season={state.today.season}
            conditions={state.today.conditions}
            headline={state.today.headline}
            quests={state.quests}
            items={state.today.outNow}
            onSelectQuest={actions.openQuest}
            onSelect={actions.openOutNow}
          />
        </VStack>
        {state.posts.slice(0, state.postsBeforeSunset).map(renderPost)}
        {/* The daily sunset: everyone's photo of the same evening, together. It leads while posting is open. */}
        <SunsetEveningCard
          avatar={state.sunset.avatar}
          handle={state.sunset.handle}
          subtitle={state.sunset.subtitle}
          isLive={state.sunset.isLive}
          statusLine={state.sunset.statusLine}
          pages={state.sunset.pages}
          emptyMessage={state.sunset.emptyMessage}
          action={state.sunset.action}
          onAction={actions.postSunset}
          onOpen={actions.openSunset}
        />
        {state.posts.slice(state.postsBeforeSunset).map(renderPost)}
        <VStack frame={{ height: 'tabBarClearance' }} />
      </VStack>
    </TopBarScrollView>
  );
}
