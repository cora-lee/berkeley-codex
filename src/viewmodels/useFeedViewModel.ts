import { useAppStore } from './AppStore';
import { makeAnimalDetailRoute, makePlantDetailRoute, makeQuestDetailRoute, makeSunsetDetailRoute } from './useRootViewModel';
import { useSeasonalityViewModel } from './useSeasonalityViewModel';
import type { PlantGlyph } from '../models/Species';
import type { Post } from '../models/Post';
import type { PhotoTagStyle } from '../models/Photo';
import { resolvePhotoTags } from '../logic/photoTags';
import { activeCoverMessage } from '../logic/contentNotice';
import { postCaptionLayout, postFieldLines, type PostCaptionLayout, type PostCaptionStyle } from '../logic/postCaption';
import { animalSeasonality, plantSeasonality } from '../logic/seasonalityData';
import { demoFeed, demoPostedAgo, FEED_LIMIT, isoDateFor, localIsoDate, timelineConditions } from '../logic/demoTimeline';
import { invasiveStatuses } from '../logic/plantGuide';
import { alertBanner, alertHeadline, discouragesOutings } from '../logic/weatherAlert';
import { campusSeason, monthOf } from '../logic/seasonality';
import { formatProgress, formatStoryCaption, offeredQuests, questProgress } from '../logic/quests';
import type { QuestStoryData } from '../ui/components/StoriesRow';
import { assets } from '../ui/assets';
import { glyphTint, plantArt, stitchAnimal, stitchArt, stitchSunset, type GlyphArt } from '../ui/glyphs';
import type { SunsetCardAction, SunsetCardPage } from '../ui/components/SunsetEveningCard';
import type { SunsetEvening } from '../models/Sunset';
import {
  featuredSunset,
  formatPeopleCount,
  formatSunsetTime,
  hasPostedOn,
  formatPostingDeadline,
  SUNSET_HANDLE,
  postsBeforeSunset,
  sunsetCountdownLine,
} from '../logic/sunset';
import type { ColorToken } from '../ui/tokens';

/** Width of the art inside a post's avatar circle: a plant's dither art, an animal's wider stitch art. */
const PLANT_AVATAR_ART_WIDTH = 16;
const ANIMAL_AVATAR_ART_WIDTH = 24;

/** A tag on a post photo with the glyph that colours it. */
export interface FeedPhotoTag {
  tag: Post['tags'][number];
  glyph: PlantGlyph;
}

export interface FeedPostState {
  post: Post;
  /** "2h", "3d", "2w", relative to the presented date. */
  postedAgo: string;
  /** Null for an animal with no stitch art yet. */
  avatar: GlyphArt | null;
  tint: ColorToken;
  commonName: string;
  tags: FeedPhotoTag[];
  likesLine: string;
  /** The poster's words and the field-guide lines, laid out for `captionStyle`. */
  captionLayout: PostCaptionLayout;
  /** Why the photo is covered, while it is. Null once the viewer taps Show photo, and for most posts. */
  coverMessage: string | null;
}

/** The daily sunset post. It leads the feed while posting is open, and sits among the posts the rest of the day. */
export interface FeedSunsetState {
  avatar: GlyphArt;
  handle: string;
  subtitle: string;
  isLive: boolean;
  statusLine: string;
  pages: SunsetCardPage[];
  emptyMessage: string;
  action: SunsetCardAction | null;
}

function sunsetPages(evening: SunsetEvening): SunsetCardPage[] {
  return evening.photos.map((p) => ({
    id: p.id,
    photo: p.photo,
    description: `Sunset by @${p.authorHandle}, ${p.place}`,
    authorHandle: p.authorHandle,
    place: p.place,
    credit: p.photo.kind === 'remote' ? p.photo.credit : '',
  }));
}

export function useFeedViewModel() {
  const { state, dispatch } = useAppStore();
  // Post photos use field marks: a sprout button reveals every tagged plant.
  const tagStyle: PhotoTagStyle = 'fieldMarks';
  // Generated lines sit apart from the poster's words. The component library offers 'authorVoice' to compare.
  const captionStyle: PostCaptionStyle = 'fieldLine';
  // Today on campus at the presenter's date, time and weather. NATIVE: WeatherKit `CampusConditions`, see NATIVE_TODO.md.
  const { state: seasonal } = useSeasonalityViewModel(timelineConditions(state.demoTimeline), null);
  const realToday = localIsoDate(new Date());

  // Quests lead the stories row: ones under way first. They go quiet under a warning, like everything else that invites a walk.
  const presentedSeason = campusSeason(monthOf(isoDateFor(state.demoTimeline.dayOfYear)));
  const quests: QuestStoryData[] = discouragesOutings(state.campusAlert)
    ? []
    : offeredQuests(state.quests, state.questPhotos, presentedSeason).map((quest) => {
        const progress = questProgress(quest, state.questPhotos);
        return {
          id: quest.id,
          title: quest.shortTitle,
          caption: formatStoryCaption(progress),
          theme: quest.theme,
          isNew: progress.done === 0,
          accessibilityLabel: `Quest: ${quest.title}, ${formatProgress(progress)}`,
        };
      });

  // Tonight's sunset once the reminder has gone out; last night's until then.
  const { tonight, featured } = featuredSunset(state.demoTimeline.dayOfYear, state.demoTimeline.minuteOfDay, state.ownSunsetPhotos);
  const tonightTime = formatSunsetTime(tonight.sunsetTime);
  const people = formatPeopleCount(featured.photos.length);
  const hasPostedTonight = hasPostedOn(tonight.date, state.ownSunsetPhotos);
  // Under a warning the app stops inviting people outside, sunset included. See weatherAlert.ts.
  const isSunsetHeld = discouragesOutings(state.campusAlert);
  const sunsetStatus = (): string => {
    if (isSunsetHeld) return 'Paused for the weather alert';
    switch (tonight.phase) {
      case 'upcoming':
        return `Next sunset at ${tonightTime}`;
      case 'live':
        return `${featured.photos.length === 0 ? 'Be the first to post' : `${people} posted`} · until ${formatPostingDeadline(tonight.sunsetTime)}`;
      case 'over':
        return `${people} posted`;
    }
  };
  const sunset: FeedSunsetState = {
    avatar: stitchArt(stitchSunset, ANIMAL_AVATAR_ART_WIDTH),
    handle: SUNSET_HANDLE,
    // One time per card: the status line carries it, so the header only says which evening.
    subtitle: featured === tonight ? 'Tonight' : 'Last night',
    isLive: tonight.phase === 'live' && !isSunsetHeld,
    statusLine: sunsetStatus(),
    pages: sunsetPages(featured),
    emptyMessage: 'Nobody has posted yet.',
    action:
      tonight.phase !== 'live' || isSunsetHeld
        ? null
        : hasPostedTonight
          ? { title: 'You posted tonight', isEnabled: false }
          : { title: 'Add your sunset', isEnabled: true },
  };

  // One status card at the top of the feed. While sunset posting is open, the scene turns to sunset and its label
  // carries the call to post; the rest of the day it shows the season and weather.
  const isSunsetCall = tonight.phase === 'live' && !isSunsetHeld;
  // Under a weather alert the headline stops inviting a walk; under a warning the out-now row goes too.
  const today = {
    season: isSunsetCall ? sunsetCountdownLine(state.demoTimeline.minuteOfDay, tonight.sunsetTime) : seasonal.season,
    conditions: isSunsetCall
      ? hasPostedTonight
        ? 'You posted tonight'
        : `Post yours before ${formatPostingDeadline(tonight.sunsetTime)}`
      : seasonal.conditionsLine,
    sky: isSunsetCall ? { ...seasonal.todaySky, dayPhase: 'dusk' as const } : seasonal.todaySky,
    actionTitle: isSunsetCall && !hasPostedTonight ? 'add yours' : null,
    headline: alertHeadline(state.campusAlert) ?? seasonal.headline,
    outNow: discouragesOutings(state.campusAlert) ? [] : seasonal.outNow,
  };

  const posts: FeedPostState[] = demoFeed(state.posts, state.demoTimeline.dayOfYear, FEED_LIMIT).flatMap((feedPost): FeedPostState[] => {
    const { post } = feedPost;
    const month = monthOf(post.observedOn);
    const shared = {
      post,
      postedAgo: demoPostedAgo(feedPost, realToday),
      likesLine: `${post.likeCount.toLocaleString('en-US')} likes`,
      coverMessage: activeCoverMessage(post.contentNotice, state.revealedPostIds.includes(post.id), state.settings.coverGraphicPhotos),
    };

    if (post.kingdom === 'animals') {
      const animal = state.animals.find((a) => a.id === post.subjectId);
      if (!animal) return [];
      const fieldLines = postFieldLines({
        seasonality: animalSeasonality.find((s) => s.id === animal.id) ?? null,
        month,
        nearby: [],
        fieldNote: animal.fieldNote,
      });
      const art = animal.glyph ? stitchAnimal[animal.glyph] : null;
      return [
        {
          ...shared,
          avatar: art ? { name: art, scale: ANIMAL_AVATAR_ART_WIDTH / assets[art].width } : null,
          tint: 'glyphAnimal',
          commonName: animal.commonName,
          tags: [],
          captionLayout: postCaptionLayout(captionStyle, post.caption ?? null, fieldLines),
        },
      ];
    }

    const species = state.species.find((s) => s.id === post.subjectId);
    if (!species) return [];
    const tags = resolvePhotoTags(post.tags, state.species);
    const fieldLines = postFieldLines({
      seasonality: plantSeasonality.find((s) => s.id === species.id) ?? null,
      month,
      nearby: tags
        .filter(({ tag }) => tag.role === 'nearby')
        .map(({ species: s }) => ({ name: s.commonName, isInvasive: s.id in invasiveStatuses })),
      fieldNote: species.fieldNote,
    });
    return [
      {
        ...shared,
        avatar: plantArt(species.glyph, PLANT_AVATAR_ART_WIDTH),
        tint: glyphTint[species.glyph],
        commonName: species.commonName,
        tags: tags.map(({ tag, species: s }) => ({ tag, glyph: s.glyph })),
        captionLayout: postCaptionLayout(captionStyle, post.caption ?? null, fieldLines),
      },
    ];
  });

  return {
    state: {
      title: 'Feed',
      alert: alertBanner(state.campusAlert),
      today,
      quests,
      sunset,
      posts,
      /** Swift: `ForEach(posts.prefix(n))`, the sunset post, then `ForEach(posts.dropFirst(n))`. */
      postsBeforeSunset: postsBeforeSunset(tonight.phase, isSunsetHeld, posts.length),
      tagStyle,
      captionStyle,
    },
    actions: {
      openCamera: () => dispatch({ type: 'presentCamera' }),
      /** The camera, posting straight to tonight's sunset. */
      postSunset: () => dispatch({ type: 'presentCamera', purpose: 'sunset' }),
      openSunset: () => dispatch({ type: 'push', route: makeSunsetDetailRoute() }),
      toggleLike: (postId: string) => dispatch({ type: 'toggleLike', postId }),
      /** Double-tap only ever likes, never unlikes (Instagram behaviour). */
      likeIfNeeded: (postId: string) => {
        const post = state.posts.find((p) => p.id === postId);
        if (post && !post.isLiked) dispatch({ type: 'toggleLike', postId });
      },
      toggleBookmark: (postId: string) => dispatch({ type: 'toggleBookmark', postId }),
      /** Uncovers a graphic photo for the rest of the session. */
      revealPhoto: (postId: string) => dispatch({ type: 'revealPostPhoto', postId }),
      /** Opens the plant's or animal's profile. */
      openPost: (post: Post) =>
        dispatch({ type: 'push', route: post.kingdom === 'animals' ? makeAnimalDetailRoute(post.subjectId) : makePlantDetailRoute(post.subjectId) }),
      /** A tagged plant on a photo. */
      openEntry: (speciesId: string) => dispatch({ type: 'push', route: makePlantDetailRoute(speciesId) }),
      openQuest: (questId: string) => dispatch({ type: 'push', route: makeQuestDetailRoute(questId) }),
      /** An out-now circle can be a plant or an animal. */
      openOutNow: (targetId: string) =>
        dispatch({
          type: 'push',
          route: state.species.some((s) => s.id === targetId) ? makePlantDetailRoute(targetId) : makeAnimalDetailRoute(targetId),
        }),
    },
  };
}
