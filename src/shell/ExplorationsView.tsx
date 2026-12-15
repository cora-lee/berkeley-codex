import { useState, type ReactNode } from 'react';
import { colorVar } from '../ui/theme';
import { metrics } from '../ui/tokens';
import { AppStoreProvider } from '../viewmodels/AppStore';
import { useSeasonalityViewModel } from '../viewmodels/useSeasonalityViewModel';
import { demoConditions, sampleTodayInput, type DemoConditionsInput } from '../logic/seasonalityData';
import { MONTHS, monthLong, monthShort } from '../logic/seasonality';
import { headlineScenarios } from '../logic/headlineScenarios';
import type { HeadlineGridRow } from '../viewmodels/useSeasonalityViewModel';
import type { DayPhase, MonthNumber, SkyCondition } from '../models/Seasonality';
import { ScrollView, Text, VStack } from '../ui/primitives';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import { SectionHeader } from '../ui/components/SectionHeader';
import { DetailTable } from '../ui/components/DetailTable';
import { CodexGrid } from '../ui/components/CodexGrid';
import { NearestPlantCard } from '../ui/components/NearestPlantCard';
import { TodayOnCampusCard } from '../ui/components/TodayOnCampusCard';
import { SeasonCalendarCard } from '../ui/components/SeasonCalendarCard';
import { TodayStoriesHeader } from '../ui/components/TodayStoriesHeader';
import { TodayTintedCard } from '../ui/components/TodayTintedCard';
import { TodayWidgetCard } from '../ui/components/TodayWidgetCard';
import { TodayOpenHeader } from '../ui/components/TodayOpenHeader';
import { TodayListCard } from '../ui/components/TodayListCard';
import { TodayPhotoCard } from '../ui/components/TodayPhotoCard';
import { SeasonalGoalCard } from '../ui/components/SeasonalGoalCard';
import { Segmented, ShellButton } from './ShellControls';

/* ---------- dev chrome ---------- */

const PANEL_HEIGHT = 600;
const STYLE_PANEL_HEIGHT = 470;

function Board({ title, question, children }: { title: string; question: string; children: ReactNode }) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 32 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <h2 style={{ margin: 0, fontSize: 11, fontWeight: 200, letterSpacing: '0.2em' }}>{title}</h2>
        <span style={{ fontSize: 12, fontWeight: 300, color: colorVar('secondary'), maxWidth: 720, lineHeight: 1.5 }}>{question}</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>{children}</div>
    </section>
  );
}

/** A phone-width slice of a screen, so each concept is judged at real size. */
function Phone({ label, note, height = PANEL_HEIGHT, children }: { label: string; note: string; height?: number; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: metrics.deviceWidth }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontSize: 13, fontWeight: 400 }}>{label}</span>
        <span style={{ fontSize: 11, fontWeight: 200, color: colorVar('secondary'), lineHeight: 1.5 }}>{note}</span>
      </div>
      <div
        style={{
          width: metrics.deviceWidth,
          height,
          borderRadius: 32,
          outline: `1px solid ${colorVar('separator')}`,
          overflow: 'hidden',
          background: colorVar('background'),
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** Stands in for the feed posts under a header concept. */
function MorePosts() {
  return (
    <div
      style={{
        alignSelf: 'stretch',
        height: metrics.postPhotoHeight,
        border: `1px dashed ${colorVar('separator')}`,
        borderRadius: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 11,
        fontWeight: 200,
        letterSpacing: '0.2em',
        color: colorVar('tertiary'),
      }}
    >
      FEED POSTS ↓
    </div>
  );
}

/** The feed's header and first post around a today-card style. `bleed` drops the side inset for full-width headers. */
function FeedSlice({ bleed = false, children }: { bleed?: boolean; children: ReactNode }) {
  return (
    <ScrollView>
      <ScreenHeader title="Feed" actionTitle="Camera" actionIcon="iconCamera" onAction={() => undefined} />
      <VStack spacing="l" padding={{ top: 's', bottom: 'l' }}>
        <VStack padding={{ horizontal: bleed ? 'none' : 'm' }} frame={{ maxWidth: 'infinity' }}>
          {children}
        </VStack>
        <VStack padding={{ horizontal: 'm' }} frame={{ maxWidth: 'infinity' }}>
          <MorePosts />
        </VStack>
      </VStack>
    </ScrollView>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <span style={{ fontSize: 10, fontWeight: 300, letterSpacing: '0.12em', color: colorVar('secondary') }}>{children}</span>;
}

/** Dev table: one row per weather combo, the line it gets, and the scenario that wrote it. */
function HeadlineGrid({ rows }: { rows: HeadlineGridRow[] }) {
  const used = new Set(rows.map((r) => r.scenarioId));
  const phases = [...new Set(rows.map((r) => r.dayPhase))];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: '100%' }}>
      <Label>
        {`${used.size} OF ${headlineScenarios.length} SCENARIOS IN USE THIS MONTH · ${rows.length} COMBOS`}
      </Label>
      {phases.map((phase) => (
        <div key={phase} style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          <Label>{phase.toUpperCase()}</Label>
          {rows
            .filter((r) => r.dayPhase === phase)
            .map((row) => (
              <div
                key={row.id}
                style={{
                  display: 'flex',
                  gap: 16,
                  alignItems: 'baseline',
                  padding: '8px 0',
                  borderBottom: `1px solid ${colorVar('separator')}`,
                }}
              >
                <span style={{ width: 220, flexShrink: 0, fontSize: 11, fontWeight: 300, color: colorVar('secondary') }}>
                  {row.conditions}
                  {row.rainNote ? ` · ${row.rainNote.toLowerCase()}` : ''}
                </span>
                <span style={{ flex: 1, fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif', fontSize: 15, lineHeight: 1.35 }}>{row.text}</span>
                <span style={{ width: 150, flexShrink: 0, fontSize: 10, fontWeight: 300, color: colorVar('tertiary'), textAlign: 'right' }}>
                  {row.scenarioId}
                </span>
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- conditions ---------- */

const PRESETS: { label: string; input: DemoConditionsInput }[] = [
  { label: 'TODAY · DEC DRIZZLE', input: sampleTodayInput },
  { label: 'DEC DUSK, DRY WEEK', input: { month: 12, sky: 'clear', rainedRecently: false, dayPhase: 'dusk' } },
  { label: 'APRIL SUN', input: { month: 4, sky: 'clear', rainedRecently: false, dayPhase: 'day' } },
  { label: 'AUGUST FOG', input: { month: 8, sky: 'fog', rainedRecently: false, dayPhase: 'dawn' } },
];

const SKIES: SkyCondition[] = ['clear', 'cloudy', 'fog', 'drizzle', 'rain'];
const PHASES: DayPhase[] = ['dawn', 'day', 'dusk', 'night'];

/** Profiles worth flipping through: something seasonal in every part of the year. */
const FEATURED_PROFILES = ['species-25', 'species-5', 'species-14', 'species-27', 'species-17', 'animal-11', 'animal-22', 'animal-12', 'animal-24', 'animal-14'];

function ConditionsControls({ input, onChange }: { input: DemoConditionsInput; onChange: (next: DemoConditionsInput) => void }) {
  const isWet = input.sky === 'rain' || input.sky === 'drizzle';
  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 5,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        padding: 16,
        borderRadius: 20,
        border: `1px solid ${colorVar('separator')}`,
        background: colorVar('background'),
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Label>PRESETS</Label>
        {PRESETS.map((preset) => (
          <ShellButton key={preset.label} onClick={() => onChange(preset.input)}>
            {preset.label}
          </ShellButton>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Label>MONTH</Label>
        <Segmented
          options={MONTHS.map((m) => ({ value: String(m), label: monthShort(m).toUpperCase() }))}
          value={String(input.month)}
          onChange={(m) => onChange({ ...input, month: Number(m) as MonthNumber })}
        />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Label>SKY</Label>
          <Segmented options={SKIES.map((s) => ({ value: s, label: s.toUpperCase() }))} value={input.sky} onChange={(sky) => onChange({ ...input, sky })} />
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', opacity: isWet ? 0.4 : 1 }}>
          <Label>LAST RAIN</Label>
          <Segmented
            options={[
              { value: 'recent', label: 'LAST NIGHT' },
              { value: 'dry', label: 'OVER A WEEK' },
            ]}
            value={input.rainedRecently || isWet ? 'recent' : 'dry'}
            onChange={(v) => onChange({ ...input, rainedRecently: v === 'recent' })}
          />
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Label>TIME</Label>
          <Segmented options={PHASES.map((p) => ({ value: p, label: p.toUpperCase() }))} value={input.dayPhase} onChange={(dayPhase) => onChange({ ...input, dayPhase })} />
        </div>
      </div>
    </div>
  );
}

/* ---------- boards ---------- */

function SeasonalityExplorations() {
  const [input, setInput] = useState<DemoConditionsInput>(PRESETS[0]!.input);
  const [focusId, setFocusId] = useState<string | null>(null);
  const conditions = demoConditions(input);
  const { state } = useSeasonalityViewModel(conditions, focusId);

  const focus = (id: string) => {
    setFocusId(id);
    document.getElementById('board-profile')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const profileOptions = [...new Set([...(state.calendar ? [state.calendar.id] : []), ...FEATURED_PROFILES])];

  return (
    <>
      <ConditionsControls input={input} onChange={setInput} />

      <Board
        title="1 · FEED: TODAY ON CAMPUS"
        question="Give people a reason to go outside today. Weather and light decide what is worth looking for, so the header ties the two together. Tap a circle to open its calendar in board 2."
      >
        <Phone label="A · Card" note="One card above the posts: season, conditions, a headline sentence, then what is out. Strongest on why-today; costs a screen of height.">
          <ScrollView>
            <ScreenHeader title="Feed" actionTitle="Camera" actionIcon="iconCamera" onAction={() => undefined} />
            <VStack spacing="l" padding={{ horizontal: 'l', top: 'm', bottom: 'l' }}>
              <TodayOnCampusCard
                season={state.season}
                conditions={state.conditionsLine}
                headline={state.headline}
                items={state.outNowTiles}
                onSelect={focus}
              />
              <MorePosts />
            </VStack>
          </ScrollView>
        </Phone>
        <Phone label="B · Stories row" note="Instagram's stories slot, re-used for what is out now. The headline sits above the circles as the nudge to go out. In the feed.">
          <ScrollView>
            <ScreenHeader title="Feed" actionTitle="Camera" actionIcon="iconCamera" onAction={() => undefined} />
            <VStack spacing="l" padding={{ top: 'm', bottom: 'l' }}>
              <TodayStoriesHeader
                season={state.season}
                conditions={state.conditionsLine}
                sky={state.todaySky}
                actionTitle={null}
                onAction={() => undefined}
                headline={state.headline}
                quests={[]}
                items={state.outNow}
                onSelectQuest={() => undefined}
                onSelect={focus}
              />
              <VStack padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
                <MorePosts />
              </VStack>
            </VStack>
          </ScrollView>
        </Phone>
      </Board>

      <Board
        title="1B · TODAY CARD: STYLE"
        question="Same content as concept A, styled six ways. Judge on: does the weather register before the words, does the headline lead, and does the card sit well above photo posts. Change the sky in the controls above; the wash and photo variants react."
      >
        <Phone label="1 · Current" note="Hairline card, two quiet lines, title3 headline, codex tiles. Labels truncate at tile width." height={STYLE_PANEL_HEIGHT}>
          <FeedSlice>
            <TodayOnCampusCard season={state.season} conditions={state.conditionsLine} headline={state.headline} items={state.outNowTiles} onSelect={focus} />
          </FeedSlice>
        </Phone>
        <Phone label="2 · Sky wash" note="No outline. The background takes today's sky (cool when wet, warm when sunny). Eyebrow in caps, title2 headline, weather under it." height={STYLE_PANEL_HEIGHT}>
          <FeedSlice>
            <TodayTintedCard seasonEyebrow={state.seasonEyebrow} conditions={state.conditionsLine} sky={state.sky} headline={state.headline} items={state.outNowTiles} onSelect={focus} />
          </FeedSlice>
        </Phone>
        <Phone label="3 · Weather widget" note="Big light temperature like the Weather widget, so conditions read at a glance. Headline drops to body copy under a divider." height={STYLE_PANEL_HEIGHT}>
          <FeedSlice>
            <TodayWidgetCard temperature={state.temperature} skyLabel={state.skyLabel} seasonEyebrow={state.seasonEyebrow} headline={state.headline} items={state.outNowTiles} onSelect={focus} />
          </FeedSlice>
        </Phone>
        <Phone label="4 · No card" note="Editorial: green caps line, big headline straight on the feed, tiles edge to edge, divider into the posts. Lightest; least like an ad." height={STYLE_PANEL_HEIGHT}>
          <FeedSlice bleed>
            <TodayOpenHeader conditions={state.conditionsLine} headline={state.headline} items={state.outNowTiles} onSelect={focus} />
          </FeedSlice>
        </Phone>
        <Phone label="5 · Grouped list" note="Top three as rows: full names and why-now in the phase colour, nothing truncated. Feels like Settings; fewer items." height={STYLE_PANEL_HEIGHT}>
          <FeedSlice>
            <TodayListCard
              season={state.season}
              conditions={state.conditionsLine}
              headline={state.headline}
              rows={state.outNowRows}
              seeAllTitle={`See all ${state.outNowCount}`}
              onSelect={focus}
              onSeeAll={() => undefined}
            />
          </FeedSlice>
        </Phone>
        <Phone label="6 · Photo-led" note="The lead item's photo heads the card with the headline on a scrim. Matches the posts below; only as good as the photo." height={STYLE_PANEL_HEIGHT}>
          <FeedSlice>
            <TodayPhotoCard
              eyebrow={`${state.conditionsLine} · ${state.seasonEyebrow}`}
              headline={state.headline}
              photoUrl={state.leadPhotoUrl}
              photoCaption={state.leadPhotoCaption}
              sky={state.sky}
              items={state.outNowTiles}
              onSelect={focus}
            />
          </FeedSlice>
        </Phone>
      </Board>

      <Board
        title="1C · HEADLINE: EVERY WEATHER"
        question={`The encouragement line for every sky, time of day and recent rain in ${monthLong(input.month)}. Change the month above to see the other seasons. Rules live in src/logic/headlineScenarios.ts: the first scenario that matches and can fill its names wins.`}
      >
        <HeadlineGrid rows={state.headlineGrid} />
      </Board>

      <Board
        title="2 · PROFILE: WHEN TO LOOK"
        question="Today the profile says “Blooms: January – March” as free text. A month strip shows the whole year at a glance, marks this month, and covers more than flowers: berries, fall color, nesting, calling."
      >
        <Phone label="Before · Details row" note="What this profile says about timing today." height={220}>
          <VStack alignment="leading" spacing="s" padding="l">
            <SectionHeader title={state.calendar ? `DETAILS · ${state.calendar.title.toUpperCase()}` : 'DETAILS'} />
            {state.calendar?.currentBlooms ? (
              <DetailTable
                rows={[
                  { id: 'family', label: 'Family', value: state.calendar.family ?? '' },
                  { id: 'blooms', label: 'Blooms', value: state.calendar.currentBlooms },
                ]}
              />
            ) : (
              <Text style="subheadline" color="secondary">
                Nothing. Animal profiles have no seasonal information yet.
              </Text>
            )}
          </VStack>
        </Phone>
        <Phone label="After · When to look" note="Same slot in the info sheet. Status line first, the strip for the year, then today's nudge when the weather suits it." height={300}>
          <div id="board-profile" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            {state.calendar && (
              <VStack alignment="leading" spacing="m" padding="l">
                <VStack alignment="leading" spacing="xxxs">
                  <Text style="headline">{state.calendar.title}</Text>
                  <Text style="subheadline" italic color="secondary">
                    {state.calendar.subtitle}
                  </Text>
                </VStack>
                <SeasonCalendarCard
                  status={state.calendar.status}
                  detail={state.calendar.detail}
                  cells={state.calendar.cells}
                  legend={state.calendar.legend}
                />
              </VStack>
            )}
          </div>
        </Phone>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 360 }}>
          <Label>SHOW PROFILE</Label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {profileOptions.map((id) => (
              <ShellButton key={id} onClick={() => setFocusId(id)}>
                {(id === state.calendar?.id ? '● ' : '') + id.replace('species-', '#').replace('animal-', 'A')}
              </ShellButton>
            ))}
          </div>
          <span style={{ fontSize: 11, fontWeight: 200, color: colorVar('secondary'), lineHeight: 1.5 }}>
            Manzanita #25, Toyon #5, Buckeye #14, Poppy #27, Ginkgo #17, Anna's Hummingbird A11, Chorus Frog A22, Junco A12, Monarch A24, Great Horned Owl A14.
          </span>
        </div>
      </Board>

      <Board
        title="3 · CODEX: IN SEASON TO FIND"
        question="Seasons give the collection a clock. Undiscovered entries that are in season get a dot, and a card above the grid names the ones about to end."
      >
        <Phone label="Codex · plants" note="Dot = undiscovered and in season now. The card sorts by whichever window closes first." height={520}>
          <ScrollView>
            <VStack spacing="m" padding="l">
              <SeasonalGoalCard eyebrow={state.codexGoal.eyebrow} title={state.codexGoal.title} subtitle={state.codexGoal.subtitle} />
              <CodexGrid items={state.codexItems} onSelect={focus} />
            </VStack>
          </ScrollView>
        </Phone>
      </Board>

      <Board
        title="4 · MAP: NEAREST CARD"
        question="The nearest card already has an eyebrow. Lead with why now instead of only how far, so the map points at what is happening today."
      >
        <Phone label="Nearest card, seasonal eyebrow" note="Top plant and top animal from the out-now ranking. Distances are sample values." height={360}>
          <VStack spacing="m" padding="l">
            {state.nearestCards.map((card) => (
              <NearestPlantCard
                key={card.id}
                eyebrow={card.eyebrow}
                title={card.title}
                subtitle={card.subtitle}
                footnote={card.footnote}
                art={card.art}
                photoUrl={card.photoUrl}
                primaryTitle="VIEW DETAILS"
                onPrimary={() => undefined}
                secondaryTitle="DIRECTIONS →"
                onSecondary={() => undefined}
              />
            ))}
          </VStack>
        </Phone>
      </Board>
    </>
  );
}

/** Design explorations not yet in the prototype, each with its own controls. */
export function ExplorationsView() {
  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 16px 48px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 14, fontWeight: 300 }}>Seasons &amp; conditions</span>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 200, color: colorVar('secondary'), maxWidth: 720, lineHeight: 1.6 }}>
          What is in season on campus, and how today's weather and light change what is worth looking for. Seasons follow
          Berkeley's wet / dry year, not four temperate ones. Change the conditions above the boards; every concept updates.
          Weather is simulated here (NATIVE: WeatherKit). Season timing is approximate, from Bay Area field guides.
        </p>
      </div>
      <AppStoreProvider>
        <SeasonalityExplorations />
      </AppStoreProvider>
    </div>
  );
}
