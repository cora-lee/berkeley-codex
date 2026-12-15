import { useState } from 'react';
import { HStack, Text, VStack } from '../primitives';
import type { GlyphArt } from '../glyphs';
import { Chip } from './Chip';
import { PageDots } from './PageDots';
import { PhotoPager, type PhotoPagerPage } from './PhotoPager';
import { PillButton } from './PillButton';
import { PostHeader } from './PostHeader';

/** One person's photo in the evening, with who posted it and from where. */
export interface SunsetCardPage extends PhotoPagerPage {
  authorHandle: string;
  place: string;
  /** Attribution that must stay visible, e.g. "Photo: Yiyi Zhang · Unsplash". */
  credit: string;
}

export interface SunsetCardAction {
  title: string;
  isEnabled: boolean;
}

export interface SunsetEveningCardProps {
  avatar: GlyphArt;
  /** "sunset" */
  handle: string;
  /** "Tonight" or "Last night": the status line carries the time. */
  subtitle: string;
  /** Shows the Live tag while posting is open. */
  isLive: boolean;
  /** e.g. "5 people posted · until 6 pm", "Next sunset at 4:52 pm". */
  statusLine: string;
  /** Everyone's photos, in the order they came in. Empty shows `emptyMessage` instead of the pager. */
  pages: SunsetCardPage[];
  emptyMessage: string;
  /** "Add your sunset" while posting is open; null when it isn't. */
  action: SunsetCardAction | null;
  onAction: () => void;
  /** Opens the sunset's profile. */
  onOpen: () => void;
}

/**
 * The daily sunset in the feed: one post that holds everyone's photo of the same evening, swiped through.
 * Swift: a `VStack` of `PostHeader`, a paging `TabView` of photos, the poster of the photo on screen, and a button,
 * with `.overlay(DrawnRoundedRectangle().stroke())` like `PostCard`.
 */
export function SunsetEveningCard({
  avatar,
  handle,
  subtitle,
  isLive,
  statusLine,
  pages,
  emptyMessage,
  action,
  onAction,
  onOpen,
}: SunsetEveningCardProps) {
  // Trivial UI state: which photo is on screen.
  const [index, setIndex] = useState(0);
  const current = pages[Math.min(index, pages.length - 1)];
  const noop = () => {};

  return (
    // Framed like a post so it sits apart from the feed, outlined in ink rather than the posts' rule: it's the day's shared post.
    <VStack frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'xl', bottom: 'm' }}>
      <VStack
        alignment="leading"
        spacing="m"
        frame={{ maxWidth: 'infinity' }}
        padding="m"
        cornerRadius="xxl"
        stroke={{ color: 'primary', width: 'regular' }}
      >
        <PostHeader avatar={avatar} handle={handle} subtitle={subtitle} onOpen={onOpen} onMore={noop} />

        {pages.length > 0 ? (
          <VStack frame={{ maxWidth: 'infinity' }} cornerRadius="l" clipped>
            <PhotoPager pages={pages} selectedIndex={Math.min(index, pages.length - 1)} onSelect={setIndex} />
          </VStack>
        ) : (
          <VStack padding="xl" background="secondaryBackground" cornerRadius="l" frame={{ maxWidth: 'infinity' }}>
            <Text style="subheadline" color="secondary" multilineTextAlignment="center">
              {emptyMessage}
            </Text>
          </VStack>
        )}

        <VStack alignment="leading" spacing="xs" frame={{ maxWidth: 'infinity' }}>
          {pages.length > 1 && (
            <HStack frame={{ maxWidth: 'infinity' }}>
              <PageDots dots={pages.map((p) => ({ id: p.id, tone: 'good' }))} selectedIndex={Math.min(index, pages.length - 1)} />
            </HStack>
          )}
          <HStack spacing="s" alignment="firstTextBaseline" frame={{ maxWidth: 'infinity' }}>
            {isLive && <Chip title="Live" variant="filled" />}
            {/* NATIVE: daily sunset reminder, a local notification 15 minutes before sunset — see NATIVE_TODO.md */}
            <Text style="subheadline" weight="semibold" frame={{ maxWidth: 'infinity' }}>
              {statusLine}
            </Text>
          </HStack>
          {current && (
            <>
              <Text style="subheadline">
                <b>@{current.authorHandle}</b> {current.place}
              </Text>
              {/* Attribution must stay visible; kept off the photo, as on other posts. */}
              <Text style="caption2" color="tertiary" lineLimit={1} frame={{ maxWidth: 'infinity' }}>
                {current.credit}
              </Text>
            </>
          )}
          {action && (
            <VStack padding={{ top: 'xs' }} frame={{ maxWidth: 'infinity' }}>
              <PillButton
                title={action.title}
                variant={action.isEnabled ? 'primary' : 'secondary'}
                isEnabled={action.isEnabled}
                fullWidth
                onTap={onAction}
              />
            </VStack>
          )}
        </VStack>
      </VStack>
    </VStack>
  );
}
