import type { ReactNode } from 'react';
import { colorVar } from '../ui/theme';
import { Positioned, ScrollView, Spacer, Text, VStack, ZStack } from '../ui/primitives';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import { SectionHeader } from '../ui/components/SectionHeader';
import { FilterChipBar } from '../ui/components/FilterChipBar';
import { IllustratedMapView } from '../ui/components/IllustratedMapView';
import { QuestRouteLayer } from '../ui/components/QuestRouteLayer';
import { QuestFogLayer } from '../ui/components/QuestFogLayer';
import { ArtRingLayer } from '../ui/components/ArtRingLayer';
import { QuestTrailPin } from '../ui/components/QuestTrailPin';
import { QuestPhotoPin } from '../ui/components/QuestPhotoPin';
import { QuestBadgePin } from '../ui/components/QuestBadgePin';
import { MapInkYouDot } from '../ui/components/MapInkYouDot';
import { QuestSpotCard } from '../ui/components/QuestSpotCard';
import { QuestOfferCard } from '../ui/components/QuestOfferCard';
import { QuestArrivalCard } from '../ui/components/QuestArrivalCard';
import { QuestSpotRow } from '../ui/components/QuestSpotRow';
import { BadgePatch } from '../ui/components/BadgePatch';
import { PillButton } from '../ui/components/PillButton';
import { ProgressBar } from '../ui/components/ProgressBar';
import { useQuestMapExplorationViewModel, type QuestMapRoute, type QuestMapSpot } from '../viewmodels/useQuestMapExplorationViewModel';
import { Board, Label, Phone } from './ExplorationChrome';
import { Segmented } from './ShellControls';

/* ---------- dev chrome ---------- */

/** Header plus the 596-point map, like Figma "MAP VIEW". */
const MAP_PANEL_HEIGHT = 690;
const PAGE_PANEL_HEIGHT = 690;
const noop = () => undefined;

/** The map tab around a concept: Figma "MAP VIEW" header, then the map inset 20 from the edges. */
function MapTab({ children }: { children: ReactNode }) {
  return (
    <VStack spacing="l" padding={{ top: 'xl' }} frame={{ maxWidth: 'infinity' }}>
      <ScreenHeader title="map" actionTitle="open camera +" actionIcon="iconCamera" onAction={noop} />
      {children}
    </VStack>
  );
}

/** A card pinned to the bottom of the map, inset like Figma's "Nearest card". */
function MapCard({ children }: { children: ReactNode }) {
  return (
    <VStack padding="m" frame={{ maxWidth: 'infinity' }}>
      {children}
    </VStack>
  );
}

function Pins({ route, onTap }: { route: QuestMapRoute; onTap?: () => void }) {
  return (
    <>
      {route.spots.map((spot) => (
        <Positioned key={spot.id} x={spot.position.x} y={spot.position.y}>
          <QuestTrailPin number={spot.number} state={spot.state} tint="ink" accessibilityLabel={spot.accessibilityLabel} onTap={onTap} />
        </Positioned>
      ))}
    </>
  );
}

function You({ at }: { at: { x: number; y: number } | null }) {
  return at ? (
    <Positioned x={at.x} y={at.y}>
      <MapInkYouDot />
    </Positioned>
  ) : null;
}

/** The last spot stands in as the badge itself until it's photographed: the walk ends at the prize. */
function StitchedPins({ route }: { route: QuestMapRoute }) {
  const last = route.spots[route.spots.length - 1];
  return (
    <>
      {route.spots.map((spot: QuestMapSpot) =>
        spot === last && spot.state !== 'done' ? (
          <Positioned key={spot.id} x={spot.position.x} y={spot.position.y}>
            <BadgePatch theme={route.theme} size="badgeSmall" isDyed={false} accessibilityLabel={`${spot.accessibilityLabel}, the badge`} />
          </Positioned>
        ) : (
          <Positioned key={spot.id} x={spot.position.x} y={spot.position.y}>
            <QuestTrailPin number={spot.number} state={spot.state} tint={route.tint} accessibilityLabel={spot.accessibilityLabel} />
          </Positioned>
        ),
      )}
    </>
  );
}

function Controls({
  questOptions,
  questId,
  progressOptions,
  doneCount,
  onQuest,
  onProgress,
}: {
  questOptions: { value: string; label: string }[];
  questId: string;
  progressOptions: { value: string; label: string }[];
  doneCount: number;
  onQuest: (id: string) => void;
  onProgress: (n: number) => void;
}) {
  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 5,
        display: 'flex',
        flexWrap: 'wrap',
        gap: 16,
        alignItems: 'center',
        padding: 16,
        borderRadius: 20,
        border: `1px solid ${colorVar('separator')}`,
        background: colorVar('background'),
      }}
    >
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Label>QUEST</Label>
        <Segmented options={questOptions} value={questId} onChange={onQuest} />
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Label>SPOTS PHOTOGRAPHED</Label>
        <Segmented options={progressOptions} value={String(doneCount)} onChange={(v) => onProgress(Number(v))} />
      </div>
    </div>
  );
}

/* ---------- boards ---------- */

function QuestMapBoards() {
  const { state, actions } = useQuestMapExplorationViewModel();
  const { route, cameras } = state;
  const map = { width: 'questMapWidth', height: 'questMapHeight' } as const;

  const nextCard = (
    <QuestSpotCard
      key={`${route.id}-${state.doneCount}`}
      eyebrow={state.nextCard.eyebrow}
      title={state.nextCard.title}
      prompt={state.nextCard.prompt}
      footnote={state.nextCard.footnote}
      theme={route.theme}
      photoUrl={state.nextCard.photoUrl}
      primaryTitle={state.nextCard.primaryTitle}
      isPrimaryEnabled
      alertNote={null}
      onPrimary={noop}
      onViewQuest={noop}
    />
  );
  const offerCard = (
    <QuestOfferCard
      theme={route.theme}
      isEarned={state.offerCard.isEarned}
      eyebrow={state.offerCard.eyebrow}
      title={state.offerCard.title}
      summary={state.offerCard.summary}
      routeLine={state.offerCard.routeLine}
      primaryTitle={state.offerCard.primaryTitle}
      onPrimary={noop}
      onDetails={noop}
    />
  );

  return (
    <>
      <Controls
        questOptions={state.questOptions}
        questId={state.questId}
        progressOptions={state.progressOptions}
        doneCount={state.doneCount}
        onQuest={actions.selectQuest}
        onProgress={actions.setDoneCount}
      />

      <Board
        title="Q1 · FINDING A QUEST ON THE MAP"
        question="Today quests start from the feed's story circles, and the map only shows spots once you're on one. Should the map also show what's on offer, so a walk across campus turns into a quest? Tap a badge or route to pick a quest."
      >
        <Phone label="A · Badge pins" note="Each quest is pinned in the middle of its route as its own badge, undyed until earned. The picked one shows its route, faintly. The prize is the pin, so the map sells the quest." height={MAP_PANEL_HEIGHT}>
          <MapTab>
            <IllustratedMapView
              camera={cameras.offers}
              {...map}
              artLayers={[<QuestRouteLayer key="route" walked={[]} ahead={state.routePoints} style="faint" tint={route.tint} seed={route.seed} />]}
              annotations={state.allRoutes.map((r) => (
                <Positioned key={r.id} x={r.center.x} y={r.center.y} anchorHeight="badgeSmall">
                  <QuestBadgePin
                    theme={r.theme}
                    caption={r.caption}
                    isSelected={r.id === state.questId}
                    accessibilityLabel={r.accessibilityLabel}
                    onTap={() => actions.selectQuest(r.id)}
                  />
                </Positioned>
              ))}
            >
              <MapCard>{offerCard}</MapCard>
            </IllustratedMapView>
          </MapTab>
        </Phone>
        <Phone label="B · Quests layer" note="A filter chip turns on every route at once, each in its badge colour with numbered stops. Shows where quests overlap and how far each one goes; busier than A." height={MAP_PANEL_HEIGHT}>
          <MapTab>
            <IllustratedMapView
              camera={cameras.campus}
              {...map}
              artLayers={[
                ...state.allRoutes
                  .filter((r) => r.id !== state.questId)
                  .map((r) => <QuestRouteLayer key={r.id} walked={[]} ahead={r.ahead} style="faint" tint={r.tint} seed={r.seed} />),
                <QuestRouteLayer key="picked" walked={route.walked} ahead={route.ahead} style="stitch" tint={route.tint} seed={route.seed} />,
              ]}
              annotations={state.allRoutes.map((r) =>
                r.spots.map((spot) => (
                  <Positioned key={spot.id} x={spot.position.x} y={spot.position.y}>
                    <ZStack opacity={r.id === state.questId ? 1 : 0.75}>
                      <QuestTrailPin
                        number={spot.number}
                        state={r.id === state.questId ? spot.state : 'ahead'}
                        tint={r.tint}
                        accessibilityLabel={`${r.title}, ${spot.accessibilityLabel}`}
                        onTap={() => actions.selectQuest(r.id)}
                      />
                    </ZStack>
                  </Positioned>
                )),
              )}
            >
              <VStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
                <VStack padding={{ top: 'm' }} frame={{ maxWidth: 'infinity' }}>
                  <FilterChipBar
                    options={[
                      { id: 'plants', label: 'plants', isSelected: false },
                      { id: 'animals', label: 'animals', isSelected: false },
                      { id: 'quests', label: 'quests', isSelected: true },
                    ]}
                    onSelect={noop}
                  />
                </VStack>
                <Spacer />
                <MapCard>{offerCard}</MapCard>
              </VStack>
            </IllustratedMapView>
          </MapTab>
        </Phone>
      </Board>

      <Board
        title="Q2 · ON A QUEST: THE ROUTE"
        question="Once a quest is started, the map is about the walk. Four ways to draw the same route; change the quest and the spots photographed above. All four share the next-stop card."
      >
        <Phone label="A · Ink trail" note="Straight from Figma's map: ink dots for spots, a solid line where you've walked, dotted ink ahead. The next stop is bigger and breathes. Calmest, and matches the plant pins." height={MAP_PANEL_HEIGHT}>
          <MapTab>
            <IllustratedMapView
              camera={cameras.route}
              {...map}
              artLayers={[<QuestRouteLayer key="route" walked={route.walked} ahead={route.ahead} style="ink" tint="ink" seed={route.seed} />]}
              annotations={
                <>
                  <Pins route={route} />
                  <You at={state.you} />
                </>
              }
            >
              <MapCard>{nextCard}</MapCard>
            </IllustratedMapView>
          </MapTab>
        </Phone>
        <Phone label="B · Stitched trail" note="The route is sewn in the badge's colour: satin stitch where you've walked, running stitch ahead. The last stop is the badge itself, so you walk towards the prize. Ties the map to the patch." height={MAP_PANEL_HEIGHT}>
          <MapTab>
            <IllustratedMapView
              camera={cameras.route}
              {...map}
              artLayers={[<QuestRouteLayer key="route" walked={route.walked} ahead={route.ahead} style="stitch" tint={route.tint} seed={route.seed} />]}
              annotations={
                <>
                  <StitchedPins route={route} />
                  <You at={state.you} />
                </>
              }
            >
              <MapCard>{nextCard}</MapCard>
            </IllustratedMapView>
          </MapTab>
        </Phone>
        <Phone label="C · Treasure map" note="The quest's ground stays under paper until you walk it. Found spots clear the fog; a dashed ring says roughly where the next one is, never exactly. Most like a game; the prompt has to do the finding." height={MAP_PANEL_HEIGHT}>
          <MapTab>
            <IllustratedMapView
              camera={cameras.route}
              {...map}
              artLayers={[
                <QuestFogLayer key="fog" clearings={state.fog.clearings} hint={state.fog.hint} />,
                <QuestRouteLayer key="route" walked={route.walked} ahead={[]} style="ink" tint="ink" seed={route.seed} />,
              ]}
              annotations={
                <>
                  {route.spots
                    .filter((spot) => spot.state === 'done')
                    .map((spot) => (
                      <Positioned key={spot.id} x={spot.position.x} y={spot.position.y}>
                        <QuestTrailPin number={spot.number} state="done" tint="ink" accessibilityLabel={spot.accessibilityLabel} />
                      </Positioned>
                    ))}
                  <You at={state.you} />
                </>
              }
            >
              <MapCard>{nextCard}</MapCard>
            </IllustratedMapView>
          </MapTab>
        </Phone>
        <Phone label="D · Photo stamps" note="Each photographed spot becomes your photo, pinned where you took it. The map fills up with your own quest as you go; finished, it's a souvenir. Needs real photos to look good." height={MAP_PANEL_HEIGHT}>
          <MapTab>
            <IllustratedMapView
              camera={cameras.route}
              {...map}
              artLayers={[<QuestRouteLayer key="route" walked={route.walked} ahead={route.ahead} style="ink" tint="ink" seed={route.seed} />]}
              annotations={
                <>
                  {route.spots.map((spot) => (
                    <Positioned key={spot.id} x={spot.position.x} y={spot.position.y}>
                      {spot.photoUrl ? (
                        <QuestPhotoPin number={spot.number} photoUrl={spot.photoUrl} description={`Your photo of ${spot.name}`} />
                      ) : (
                        <QuestTrailPin number={spot.number} state={spot.state} tint="ink" accessibilityLabel={spot.accessibilityLabel} />
                      )}
                    </Positioned>
                  ))}
                  <You at={state.you} />
                </>
              }
            >
              <MapCard>{nextCard}</MapCard>
            </IllustratedMapView>
          </MapTab>
        </Phone>
      </Board>

      <Board
        title="Q3 · ARRIVING AT A SPOT"
        question="What happens when you walk into a spot's circle? The map zooms to it and the card rises with the prompt in full and the camera as the one big button. Natively this is a region you enter, with a haptic (see NATIVE_TODO.md)."
      >
        <Phone label="A · You're here" note={state.arrival ? 'The 30 m circle around the next spot, you inside it, and the walked route behind you. The badge on the card stays undyed: one step closer, not there yet.' : 'Every spot is photographed. Lower the spots photographed above to see an arrival.'} height={MAP_PANEL_HEIGHT}>
          <MapTab>
            <IllustratedMapView
              camera={cameras.arrival}
              {...map}
              artLayers={[
                state.arrival && <ArtRingLayer key="ring" ring={state.arrival.ring} tint="ink" />,
                <QuestRouteLayer
                  key="route"
                  walked={state.arrival?.walked ?? route.walked}
                  ahead={state.arrival?.ahead ?? route.ahead}
                  style="ink"
                  tint="ink"
                  seed={route.seed}
                />,
              ]}
              annotations={
                <>
                  <Pins route={route} />
                  <You at={state.arrival?.you ?? null} />
                </>
              }
            >
              {state.arrival && (
                <MapCard>
                  <QuestArrivalCard
                    key={`${route.id}-${state.doneCount}`}
                    theme={route.theme}
                    eyebrow={state.arrival.eyebrow}
                    title={state.arrival.title}
                    prompt={state.arrival.prompt}
                    footnote={state.arrival.footnote}
                    onOpenCamera={noop}
                  />
                </MapCard>
              )}
            </IllustratedMapView>
          </MapTab>
        </Phone>
      </Board>

      <Board
        title="Q4 · QUEST PAGE: THE ROUTE"
        question="The quest page lists the spots but never shows where they are until you tap Show on map. Two ways to put the route on the page itself."
      >
        <Phone label="A · Route strip" note="Figma's 'where it grows' strip, reused: the stitched route under the progress, with 'see map →' to open the map tab. The pixel scene stays at the top." height={PAGE_PANEL_HEIGHT}>
          <ScrollView>
            <VStack alignment="leading" spacing="xl" padding={{ horizontal: 'xl', vertical: 'xl' }} frame={{ maxWidth: 'infinity' }}>
              <PageTitle title={state.page.title} summary={state.page.summary} progressLine={state.page.progressLine} progress={state.doneCount / Math.max(1, route.spots.length)} />
              <VStack alignment="leading" spacing="s" frame={{ maxWidth: 'infinity' }}>
                <SectionHeader title="the route" actionTitle="see map →" onAction={noop} />
                <IllustratedMapView
                  camera={cameras.mini}
                  width="questMapWidth"
                  height="questMiniMapHeight"
                  cornerRadius="l"
                  artLayers={[<QuestRouteLayer key="route" walked={route.walked} ahead={route.ahead} style="stitch" tint={route.tint} seed={route.seed} />]}
                  annotations={route.spots.map((spot) => (
                    <Positioned key={spot.id} x={spot.position.x} y={spot.position.y}>
                      <QuestTrailPin number={spot.number} state={spot.state} tint={route.tint} accessibilityLabel={spot.accessibilityLabel} />
                    </Positioned>
                  ))}
                />
                <Text style="footnote" color="secondary">
                  {state.page.routeLine}
                </Text>
              </VStack>
              <SpotRows rows={state.page.rows} tint={route.tint} />
            </VStack>
          </ScrollView>
        </Phone>
        <Phone label="B · Map as the hero" note="The route replaces the pixel scene at the top of the page, with the badge sitting on the map at the finish. Says 'this is a walk' before anything else; loses the scene's charm." height={PAGE_PANEL_HEIGHT}>
          <ScrollView>
            <VStack alignment="leading" spacing="xl" padding={{ horizontal: 'xl', vertical: 'xl' }} frame={{ maxWidth: 'infinity' }}>
              <IllustratedMapView
                camera={cameras.hero}
                width="questMapWidth"
                height="questMapHeroHeight"
                cornerRadius="xl"
                artLayers={[<QuestRouteLayer key="route" walked={route.walked} ahead={route.ahead} style="stitch" tint={route.tint} seed={route.seed} />]}
                annotations={<StitchedPins route={route} />}
              >
                <VStack alignment="trailing" padding="m" frame={{ maxWidth: 'infinity' }}>
                  <Text style="caption" color="ink" halo="paper">
                    {state.page.routeLine}
                  </Text>
                </VStack>
              </IllustratedMapView>
              <PageTitle title={state.page.title} summary={state.page.summary} progressLine={state.page.progressLine} progress={state.doneCount / Math.max(1, route.spots.length)} />
              <PillButton title="Show on map" size="large" fullWidth onTap={noop} />
              <SpotRows rows={state.page.rows} tint={route.tint} />
            </VStack>
          </ScrollView>
        </Phone>
      </Board>
    </>
  );
}

function PageTitle({ title, summary, progressLine, progress }: { title: string; summary: string; progressLine: string; progress: number }) {
  return (
    <VStack alignment="leading" spacing="s" frame={{ maxWidth: 'infinity' }}>
      <Text style="title">{title}</Text>
      <Text style="body" color="secondary">
        {summary}
      </Text>
      <ProgressBar value={progress} />
      <Text style="footnote" color="secondary">
        {progressLine}
      </Text>
    </VStack>
  );
}

function SpotRows({ rows, tint }: { rows: ReturnType<typeof useQuestMapExplorationViewModel>['state']['page']['rows']; tint: QuestMapRoute['tint'] }) {
  return (
    <VStack alignment="leading" spacing="none" frame={{ maxWidth: 'infinity' }}>
      <Text style="title3">spots</Text>
      {rows.map((row) => (
        <QuestSpotRow
          key={row.id}
          number={row.number}
          name={row.name}
          prompt={row.prompt}
          detail={row.detail}
          tint={tint}
          photoUrl={row.photoUrl}
          canAddPhoto
          onTap={noop}
          onAddPhoto={noop}
        />
      ))}
    </VStack>
  );
}

/** Quests on the illustrated map from Figma "MAP VIEW": how they're found, walked, arrived at, and shown on their page. */
export function QuestMapExplorations() {
  return <QuestMapBoards />;
}
