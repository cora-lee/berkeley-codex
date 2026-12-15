import { useEffect, useState, type ReactNode } from 'react';
import { colorVar } from '../ui/theme';
import { metrics } from '../ui/tokens';
import type { AssetName } from '../ui/assets';
import { glyphTint, plantArt, stitchPlant } from '../ui/glyphs';
import type { PlantGlyph } from '../models/Species';
import type { AnalysisStepState, FocusPoint } from '../models/Camera';
import type { AppTab } from '../models/Navigation';
import type { CollectionStatus } from '../models/CodexEntry';
import { analysisSteps, easeAnalysis, ANALYSIS_DURATION_MS } from '../logic/identification';
import { codexProgress, formatCodexNumber, formatCodexTag, formatNativeStatus } from '../logic/codex';
import { CATALOG_TOTAL, seedCodex, seedPosts, seedSpecies } from '../logic/sampleData';
import { photoTagStyleNames, photoTagStyles, resolvePhotoTags } from '../logic/photoTags';
import type { PhotoTagStyle } from '../models/Photo';
import { contentNoticeMessage } from '../logic/contentNotice';
import { postCaptionLayout, postCaptionStyleNames, postCaptionStyles, postFieldLines, type PostCaptionStyle } from '../logic/postCaption';
import { plantSeasonality } from '../logic/seasonalityData';
import { invasiveStatuses } from '../logic/plantGuide';
import { monthShort } from '../logic/seasonality';
import type { MonthNumber } from '../models/Seasonality';
import { PillButton } from '../ui/components/PillButton';
import { BadgePatch } from '../ui/components/BadgePatch';
import type { QuestTheme } from '../models/Quest';
import { QuestHero } from '../ui/components/QuestHero';
import { QuestTrailEnd } from '../ui/components/QuestTrailEnd';
import { QuestStoryCircle } from '../ui/components/QuestStoryCircle';
import { QuestSpotPin } from '../ui/components/QuestSpotPin';
import { QuestSpotCard } from '../ui/components/QuestSpotCard';
import { QuestSpotRow } from '../ui/components/QuestSpotRow';
import { BadgeShelf } from '../ui/components/BadgeShelf';
import { HStack, Text, VStack } from '../ui/primitives';
import { seedBadges } from '../logic/questData';
import { Chip } from '../ui/components/Chip';
import { IconButton } from '../ui/components/IconButton';
import { ScreenHeader } from '../ui/components/ScreenHeader';
import { TabBar } from '../ui/components/TabBar';
import { PlantAvatar } from '../ui/components/PlantAvatar';
import { PostCard } from '../ui/components/PostCard';
import { ProfileHeader } from '../ui/components/ProfileHeader';
import { ProgressCard } from '../ui/components/ProgressCard';
import { ProgressBar } from '../ui/components/ProgressBar';
import { SectionHeader } from '../ui/components/SectionHeader';
import { CodexEntryTile } from '../ui/components/CodexEntryTile';
import { CodexGrid } from '../ui/components/CodexGrid';
import { SpecimenPlate } from '../ui/components/SpecimenPlate';
import { CameraViewfinder } from '../ui/components/CameraViewfinder';
import { ShutterButton } from '../ui/components/ShutterButton';
import { CameraControlButton } from '../ui/components/CameraControlButton';
import { ScanPreview } from '../ui/components/ScanPreview';
import { AnalysisStepRow } from '../ui/components/AnalysisStepRow';
import { ResultBadge } from '../ui/components/ResultBadge';
import { DetailTable } from '../ui/components/DetailTable';
import { FieldNoteCard } from '../ui/components/FieldNoteCard';
import { MapSpeciesPin } from '../ui/components/MapSpeciesPin';
import { MapMysteryPin } from '../ui/components/MapMysteryPin';
import { MapClusterPin } from '../ui/components/MapClusterPin';
import { UserLocationDot } from '../ui/components/UserLocationDot';
import { MapReportPin } from '../ui/components/MapReportPin';
import { SiteIssueCard } from '../ui/components/SiteIssueCard';
import type { SiteCheckAnswer } from '../models/SiteReport';
import { MapZoomControl } from '../ui/components/MapZoomControl';
import { NearestPlantCard } from '../ui/components/NearestPlantCard';
import { StatusBar } from '../ui/components/StatusBar';
import { HomeIndicator } from '../ui/components/HomeIndicator';
import { Segmented, ShellButton } from './ShellControls';

const glyphs: PlantGlyph[] = ['oak', 'redwood', 'palm', 'sage', 'poppy', 'oval'];
const glyphOptions = glyphs.map((g) => ({ value: g, label: g.toUpperCase() }));
const buckeye = seedSpecies.find((s) => s.number === 14) ?? seedSpecies[0]!;

/* ---------- layout chrome (dev only) ---------- */

function Specimen({
  name,
  figma,
  note,
  controls,
  wide,
  children,
}: {
  name: string;
  figma?: string;
  note?: string;
  controls?: ReactNode;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      style={{
        gridColumn: wide ? '1 / -1' : undefined,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: 16,
        borderRadius: 20,
        border: `1px solid ${colorVar('separator')}`,
        background: colorVar('background'),
        minWidth: 0,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 14, fontWeight: 300 }}>{name}</span>
        {figma && <span style={{ fontSize: 10, fontWeight: 200, color: colorVar('secondary') }}>Figma · {figma}</span>}
        {note && <span style={{ fontSize: 10, fontWeight: 200, color: colorVar('secondary') }}>{note}</span>}
      </div>
      {controls && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>{controls}</div>}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px 0',
          minHeight: 120,
          borderTop: `1px dashed ${colorVar('separator')}`,
          position: 'relative',
        }}
      >
        <div style={{ width: '100%', maxWidth: metrics.deviceWidth - 40, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {children}
        </div>
      </div>
    </section>
  );
}

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, fontWeight: 300 }}>
      {label}
      <input type="range" min={0} max={100} value={Math.round(value * 100)} onChange={(e) => onChange(Number(e.target.value) / 100)} />
      <span style={{ width: 34 }}>{Math.round(value * 100)}%</span>
    </label>
  );
}

function Readout({ children }: { children: ReactNode }) {
  return <span style={{ fontSize: 10, fontWeight: 200, color: colorVar('secondary') }}>{children}</span>;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ margin: '24px 0 0', fontSize: 11, fontWeight: 200, letterSpacing: '0.2em' }}>{title}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 360px), 1fr))', gap: 16 }}>
        {children}
      </div>
    </div>
  );
}

/* ---------- demos ---------- */

function PillButtonDemo() {
  const [variant, setVariant] = useState<'primary' | 'secondary'>('primary');
  const [size, setSize] = useState<'large' | 'regular'>('large');
  const [taps, setTaps] = useState(0);
  return (
    <Specimen
      name="PillButton"
      figma="Button / [ GET STARTED ], Button / OPEN CAMERA +"
      controls={
        <>
          <Segmented options={[{ value: 'primary', label: 'PRIMARY' }, { value: 'secondary', label: 'SECONDARY' }]} value={variant} onChange={setVariant} />
          <Segmented options={[{ value: 'large', label: 'LARGE' }, { value: 'regular', label: 'REGULAR' }]} value={size} onChange={setSize} />
          <Readout>taps: {taps}</Readout>
        </>
      }
    >
      <PillButton
        title={size === 'large' ? '[ GET STARTED ]' : 'OPEN CAMERA +'}
        variant={variant}
        size={size}
        fullWidth={size === 'large'}
        onTap={() => setTaps((n) => n + 1)}
      />
    </Specimen>
  );
}

function ChipDemo() {
  const [variant, setVariant] = useState<'filled' | 'outline'>('outline');
  const [size, setSize] = useState<'small' | 'mini'>('small');
  return (
    <Specimen
      name="Chip"
      figma="Button / #003, NEW ENTRY ✦, LEAF · DETECTED"
      controls={
        <>
          <Segmented options={[{ value: 'outline', label: 'OUTLINE' }, { value: 'filled', label: 'FILLED' }]} value={variant} onChange={setVariant} />
          <Segmented options={[{ value: 'small', label: 'SMALL' }, { value: 'mini', label: 'MINI' }]} value={size} onChange={setSize} />
        </>
      }
    >
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Chip title="#003" variant={variant} size={size} />
        <Chip title="NEW ENTRY ✦" variant={variant} size={size} />
        <Chip title="LEAF · DETECTED" variant={variant} size={size} onTap={() => {}} />
      </div>
    </Specimen>
  );
}

const icons: AssetName[] = [
  'iconBack', 'iconHeart', 'iconHeartFill', 'iconComment', 'iconShare', 'iconBookmark', 'iconBookmarkFill',
  'iconDots', 'iconFeed', 'iconMap', 'iconProfile', 'iconGallery', 'iconFlash', 'iconCheck', 'iconSpin', 'iconInfo',
];

function IconButtonDemo() {
  const [last, setLast] = useState<string>('—');
  return (
    <Specimen name="IconButton" note="Template icons — tinted by color token. Filled heart/bookmark are derived from the outline paths." controls={<Readout>last tapped: {last}</Readout>}>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        {icons.map((icon) => (
          <IconButton key={icon} icon={icon} accessibilityLabel={icon} onTap={() => setLast(icon)} />
        ))}
      </div>
    </Specimen>
  );
}

function ScreenHeaderDemo() {
  const [withBack, setWithBack] = useState<'title' | 'back'>('title');
  const [log, setLog] = useState('—');
  return (
    <Specimen
      name="ScreenHeader"
      controls={
        <>
          <Segmented options={[{ value: 'title', label: 'TAB ROOT' }, { value: 'back', label: 'PUSHED' }]} value={withBack} onChange={setWithBack} />
          <Readout>{log}</Readout>
        </>
      }
    >
      <div style={{ width: metrics.deviceWidth, maxWidth: '100%', display: 'flex' }}>
        {withBack === 'title' ? (
          <ScreenHeader title="MY CODEX" actionTitle="OPEN CAMERA +" onAction={() => setLog('action')} />
        ) : (
          <ScreenHeader onBack={() => setLog('back')} actionTitle="CLOSE CAMERA ×" onAction={() => setLog('action')} />
        )}
      </div>
    </Specimen>
  );
}

function TabBarDemo() {
  const [tab, setTab] = useState<AppTab>('feed');
  return (
    <Specimen name="TabBar" figma="Tab bar" note="Selection pill slides with a spring (matchedGeometryEffect)." controls={<Readout>selection: {tab}</Readout>}>
      <TabBar selection={tab} onSelect={setTab} />
    </Specimen>
  );
}

function PlantAvatarDemo() {
  const [glyph, setGlyph] = useState<PlantGlyph>('oak');
  return (
    <Specimen
      name="PlantAvatar"
      figma="Box / Avatar"
      note="Redwood, sage and oval have no dither art in Figma, so they fall back to the stitch plant."
      controls={<Segmented options={glyphOptions} value={glyph} onChange={setGlyph} />}
    >
      <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        <PlantAvatar glyph={glyph} />
        <PlantAvatar glyph={glyph} size="large" />
      </div>
    </Specimen>
  );
}

const poppyPost = seedPosts.find((p) => p.id === 'post-2') ?? seedPosts[0]!;
/** The featured poppy is a close-up with nothing else identifiable, so the tag demo uses a poppy photo with a redbud clearly in frame. */
const taggedPoppyPost = seedPosts.find((p) => p.id === 'post-inat-412199895') ?? poppyPost;
const poppyResolvedTags = resolvePhotoTags(taggedPoppyPost.tags, seedSpecies);
const poppyTags = poppyResolvedTags.map(({ tag, species }) => ({ tag, glyph: species.glyph }));
const poppySpecies = seedSpecies.find((s) => s.id === poppyPost.subjectId);
/** Poppy blooms Feb – Sep: just starting, peak, last weeks, off season. */
const captionDemoMonths: MonthNumber[] = [2, 5, 9, 12];

function PostCardDemo() {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [tagStyle, setTagStyle] = useState<PhotoTagStyle>('fieldMarks');
  const [withTags, setWithTags] = useState<'tagged' | 'untagged'>('tagged');
  const [captionStyle, setCaptionStyle] = useState<PostCaptionStyle>('fieldLine');
  const [ownCaption, setOwnCaption] = useState<'written' | 'none'>('written');
  const [month, setMonth] = useState<MonthNumber>(5);
  const [log, setLog] = useState('—');
  // Covers the photo as if it were graphic, to try the cover without a graphic photo on the page.
  const [covered, setCovered] = useState<'shown' | 'covered'>('shown');
  const likes = poppyPost.likeCount + (liked ? 1 : 0);
  const fieldLines = postFieldLines({
    seasonality: plantSeasonality.find((p) => p.id === poppyPost.subjectId) ?? null,
    month,
    nearby:
      withTags === 'tagged'
        ? poppyResolvedTags.filter(({ tag }) => tag.role === 'nearby').map(({ species }) => ({ name: species.commonName, isInvasive: species.id in invasiveStatuses }))
        : [],
    fieldNote: poppySpecies?.fieldNote ?? '',
  });
  const captionLayout = postCaptionLayout(captionStyle, ownCaption === 'written' ? poppyPost.caption ?? null : null, fieldLines);
  return (
    <Specimen
      name="PostCard"
      figma="Post / @california_poppy"
      note="Tap photo → open subject. Double-tap → like. COVERED: a graphic photo (predation, a dead or injured animal) is blurred under a notice until Show photo, and can't be opened or liked until then. EXPLORATION, how the photo says it is tappable: FIELD MARKS rings the subject and dots nearby plants (tap a dot to name it, tap the name to open). TAG BUTTON hides tags behind a counter. NAME TAG names the subject only. Untagged photos fall back to the name tag. EXPLORATION, caption: FIELD LINE keeps the poster's words and adds season + neighbours (or a fact) as grey lines. AUTHOR VOICE runs the same text after their handle, as if they wrote it."
      controls={
        <>
          <Segmented options={photoTagStyles.map((s) => ({ value: s, label: photoTagStyleNames[s].toUpperCase() }))} value={tagStyle} onChange={setTagStyle} />
          <Segmented options={[{ value: 'tagged', label: 'TAGGED' }, { value: 'untagged', label: 'NO TAGS' }]} value={withTags} onChange={setWithTags} />
          <Segmented options={postCaptionStyles.map((s) => ({ value: s, label: postCaptionStyleNames[s].toUpperCase() }))} value={captionStyle} onChange={setCaptionStyle} />
          <Segmented options={[{ value: 'written', label: 'OWN CAPTION' }, { value: 'none', label: 'NO CAPTION' }]} value={ownCaption} onChange={setOwnCaption} />
          <Segmented
            options={captionDemoMonths.map((m) => ({ value: String(m), label: `TAKEN ${monthShort(m).toUpperCase()}` }))}
            value={String(month)}
            onChange={(v) => setMonth(captionDemoMonths.find((m) => String(m) === v) ?? 5)}
          />
          <Segmented options={[{ value: 'shown', label: 'SHOWN' }, { value: 'covered', label: 'COVERED' }]} value={covered} onChange={setCovered} />
          <Readout>opened: {log}</Readout>
        </>
      }
    >
      <PostCard
        key={`${tagStyle}-${withTags}`}
        avatar={plantArt('poppy', 16)}
        tint="glyphPoppy"
        handle={poppyPost.subjectHandle}
        location={poppyPost.location}
        photo={withTags === 'tagged' ? taggedPoppyPost.photo : poppyPost.photo}
        subjectName="California Poppy"
        tags={withTags === 'tagged' ? poppyTags : []}
        tagStyle={tagStyle}
        likesLine={`${likes} likes`}
        author={poppyPost.authorHandle}
        caption={captionLayout.caption}
        fieldLines={captionLayout.fieldLines}
        postedAgo={poppyPost.postedAgo}
        isLiked={liked}
        isBookmarked={saved}
        onOpen={() => setLog('California Poppy (photo)')}
        onOpenTag={(tag) => setLog(`${tag.name} (tag)`)}
        onLike={() => setLiked((v) => !v)}
        onDoubleTapLike={() => setLiked(true)}
        onBookmark={() => setSaved((v) => !v)}
        coverMessage={covered === 'covered' ? contentNoticeMessage('predation') : null}
        onRevealPhoto={() => setCovered('shown')}
      />
    </Specimen>
  );
}

function ProfileDemo() {
  const [collected, setCollected] = useState(23 / CATALOG_TOTAL);
  const count = Math.round(collected * CATALOG_TOTAL);
  return (
    <Specimen
      name="ProfileHeader · ProgressCard"
      figma="Avatar, @sproutling, Progress card"
      controls={<Slider label="collected" value={collected} onChange={setCollected} />}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: '100%' }}>
        <ProfileHeader glyph="oak" handle="sproutling" subtitle="Joined Sep 2026 · Berkeley, CA" />
        <ProgressCard
          progress={{ collectedCount: count, totalCount: CATALOG_TOTAL, postCount: 7, rareCount: 3, fraction: count / CATALOG_TOTAL }}
        />
      </div>
    </Specimen>
  );
}

function ProgressBarDemo() {
  const [value, setValue] = useState(0.62);
  return (
    <Specimen name="ProgressBar" figma="Progress + Dither fill" controls={<Slider label="value" value={value} onChange={setValue} />}>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
        <ProgressBar value={value} />
      </div>
    </Specimen>
  );
}

function CodexDemo() {
  const [status, setStatus] = useState<CollectionStatus>('collected');
  const [glyph, setGlyph] = useState<PlantGlyph>('poppy');
  const [sort, setSort] = useState(0);
  const sortLabels = ['SORT: NO. ↓', 'SORT: NO. ↑', 'SORT: A–Z'];
  return (
    <Specimen
      name="CodexEntryTile · SectionHeader"
      figma="Entry #001, CATALOG"
      controls={
        <>
          <Segmented options={[{ value: 'collected', label: 'COLLECTED' }, { value: 'undiscovered', label: 'UNDISCOVERED' }]} value={status} onChange={setStatus} />
          <Segmented options={glyphOptions} value={glyph} onChange={setGlyph} />
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', alignItems: 'center' }}>
        <div style={{ width: '100%', display: 'flex' }}>
          <SectionHeader title="CATALOG" actionTitle={sortLabels[sort % 3]} onAction={() => setSort((n) => n + 1)} />
        </div>
        <div style={{ width: 54, display: 'flex' }}>
          <CodexEntryTile
            numberLabel="007"
            status={status}
            art={stitchPlant[glyph]}
            onTap={() => setStatus((s) => (s === 'collected' ? 'undiscovered' : 'collected'))}
          />
        </div>
      </div>
    </Specimen>
  );
}

function CodexGridDemo() {
  const [codex, setCodex] = useState(seedCodex.slice(0, 18));
  const items = codex.flatMap((entry) => {
    const species = seedSpecies.find((s) => s.id === entry.speciesId);
    return species
      ? [{ id: entry.id, targetId: species.id, numberLabel: formatCodexNumber(species.number), status: entry.status, art: stitchPlant[species.glyph] }]
      : [];
  });
  const progress = codexProgress(
    codex.flatMap((entry) => {
      const species = seedSpecies.find((s) => s.id === entry.speciesId);
      return species ? [{ entry, species }] : [];
    }),
    18,
    0,
  );
  return (
    <Specimen name="CodexGrid" note="Tap a tile to toggle it collected / undiscovered." controls={<Readout>{progress.collectedCount} / 18 collected</Readout>}>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
        <CodexGrid
          items={items}
          onSelect={(speciesId) =>
            setCodex((entries) =>
              entries.map((e) =>
                e.speciesId === speciesId ? { ...e, status: e.status === 'collected' ? 'undiscovered' : 'collected' } : e,
              ),
            )
          }
        />
      </div>
    </Specimen>
  );
}

function SpecimenPlateDemo() {
  return (
    <Specimen name="SpecimenPlate" figma="Specimen plate" note="Drag horizontally across the plate — the leaf sways and springs back.">
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
        <SpecimenPlate />
      </div>
    </Specimen>
  );
}

function CameraDemo() {
  const [focus, setFocus] = useState<FocusPoint>({ x: 0.5, y: 0.5 });
  const [flash, setFlash] = useState(false);
  const [shots, setShots] = useState(0);
  return (
    <Specimen
      name="CameraViewfinder · ShutterButton · CameraControlButton"
      figma="Viewfinder, Shutter, Library, Flash"
      note="Tap the viewfinder to move the focus ring. NATIVE: live AVCapture preview."
      controls={<Readout>shots: {shots} · flash: {flash ? 'on' : 'off'}</Readout>}
    >
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <CameraViewfinder videoRef={{ current: null }} isLive={false} hint="CENTER YOUR SUBJECT IN FRAME" exposureLabel="ISO 200  ·  1/250  ·  ƒ1.8" focusPoint={focus} onFocus={setFocus} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '0 24px' }}>
          <div style={{ paddingTop: 12 }}>
            <CameraControlButton icon="iconGallery" label="LIBRARY" onTap={() => setShots((n) => n + 1)} />
          </div>
          <ShutterButton onTap={() => setShots((n) => n + 1)} />
          <div style={{ paddingTop: 12 }}>
            <CameraControlButton icon="iconFlash" label="FLASH" isActive={flash} onTap={() => setFlash((v) => !v)} />
          </div>
        </div>
      </div>
    </Specimen>
  );
}

function ScanDemo() {
  const [progress, setProgress] = useState(0.62);
  const [isPlaying, setPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const started = Date.now();
    const id = setInterval(() => {
      const value = easeAnalysis((Date.now() - started) / ANALYSIS_DURATION_MS);
      setProgress(value);
      if (value >= 1) {
        clearInterval(id);
        setPlaying(false);
      }
    }, 50);
    return () => clearInterval(id);
  }, [isPlaying]);

  const steps = analysisSteps(progress);
  return (
    <Specimen
      name="ScanPreview · AnalysisStepRow"
      figma="Captured photo, Icon / check, Icon / spin"
      controls={
        <>
          <Slider label="progress" value={progress} onChange={setProgress} />
          <ShellButton onClick={() => { setProgress(0); setPlaying(true); }}>▶ PLAY</ShellButton>
        </>
      }
    >
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <ScanPreview photoUrl={null} progress={progress} isLeafDetected={steps[0]?.state === 'done'} />
        <ProgressBar value={progress} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {steps.map((step, i) => (
            <AnalysisStepRow key={step.id} label={step.label} state={step.state} showsDivider={i < steps.length - 1} />
          ))}
        </div>
      </div>
    </Specimen>
  );
}

function StepRowDemo() {
  const [state, setState] = useState<AnalysisStepState>('active');
  return (
    <Specimen
      name="AnalysisStepRow (states)"
      controls={
        <Segmented
          options={[{ value: 'pending', label: 'PENDING' }, { value: 'active', label: 'ACTIVE' }, { value: 'done', label: 'DONE' }]}
          value={state}
          onChange={setState}
        />
      }
    >
      <div style={{ width: '100%', display: 'flex' }}>
        <AnalysisStepRow label="Comparing to codex entries…" state={state} showsDivider={false} />
      </div>
    </Specimen>
  );
}

function ResultBadgeDemo() {
  const [glyph, setGlyph] = useState<PlantGlyph | 'unknown'>('palm');
  const [replay, setReplay] = useState(0);
  return (
    <Specimen
      name="ResultBadge"
      figma="Halo dither, Result ring, Result icon"
      controls={
        <>
          <Segmented options={[...glyphOptions, { value: 'unknown' as const, label: '?' }]} value={glyph} onChange={setGlyph} />
          <ShellButton onClick={() => setReplay((n) => n + 1)}>↻ REPLAY</ShellButton>
        </>
      }
    >
      <ResultBadge
        key={replay}
        glyph={glyph === 'unknown' ? undefined : glyph}
        topLabel={glyph === 'unknown' ? 'UNDISCOVERED' : 'NEW ENTRY ✦'}
        topLabelFilled={glyph !== 'unknown'}
        bottomLabel="#014"
      />
    </Specimen>
  );
}

function DetailDemo() {
  return (
    <Specimen name="DetailTable · FieldNoteCard" figma="Details, Field note">
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <DetailTable
          rows={[
            { id: 'family', label: 'FAMILY', value: buckeye.family },
            { id: 'native', label: 'NATIVE', value: formatNativeStatus(buckeye.nativeStatus) },
            { id: 'blooms', label: 'BLOOMS', value: buckeye.blooms },
            { id: 'found', label: 'FOUND', value: 'Memorial Glade · now' },
          ]}
        />
        <FieldNoteCard text={buckeye.fieldNote} />
        <Readout>{formatCodexTag(buckeye.number)} · {buckeye.commonName}</Readout>
      </div>
    </Specimen>
  );
}

function MapDemo() {
  const [selected, setSelected] = useState<'pin' | 'mystery' | null>(null);
  const [zoomTaps, setZoomTaps] = useState(0);
  return (
    <Specimen
      name="MapSpeciesPin · MapMysteryPin · MapClusterPin · UserLocationDot · MapZoomControl · NearestPlantCard"
      figma="pin/toyon, mystery, You, Zoom, Nearest card"
      note="Annotations for CampusMapScene (3D campus, see the Map tab). Tap a pin to select it. NATIVE: MapKit Annotation / UserAnnotation."
    >
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 24 }}>
          <MapSpeciesPin art={stitchPlant.sage} artScale={1} tint={glyphTint.sage} title="black sage" showsTitle isSelected={selected === 'pin'} onTap={() => setSelected(selected === 'pin' ? null : 'pin')} />
          <MapMysteryPin label="Undiscovered plant" isSelected={selected === 'mystery'} onTap={() => setSelected(selected === 'mystery' ? null : 'mystery')} />
          <MapClusterPin count={5} tints={[glyphTint.sage, 'glyphAnimal', 'mystery']} label="5 sightings. Zoom in to see them." onTap={() => setZoomTaps((n) => n + 1)} />
          <UserLocationDot />
          <MapZoomControl onZoomIn={() => setZoomTaps((n) => n + 1)} onZoomOut={() => setZoomTaps((n) => n - 1)} />
        </div>
        <NearestPlantCard
          eyebrow="NEAREST · 40 M"
          title="California Buckeye"
          subtitle="Aesculus californica"
          footnote="@glade_walker · Memorial Glade · 20m"
          art={plantArt('palm', 40)}
          primaryTitle="VIEW DETAILS"
          onPrimary={() => undefined}
          secondaryTitle="DIRECTIONS →"
          onSecondary={() => undefined}
          onRequestMaintenance={() => undefined}
        />
        <Readout>zoom steps: {zoomTaps}</Readout>
      </div>
    </Specimen>
  );
}

function SiteIssueDemo() {
  const [answer, setAnswer] = useState<SiteCheckAnswer | null>(null);
  return (
    <Specimen
      name="MapReportPin · SiteIssueCard"
      note="Maintenance requests on the map: open (!) and likely fixed (✓). Tap Yes or No to answer; tap the other to change it. NATIVE: MapKit Annotation + a card in .safeAreaInset."
    >
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
          <MapReportPin label="Maintenance request: Litter" isSelected={answer !== null} onTap={() => setAnswer(null)} />
          <MapReportPin label="Likely fixed: Fallen branch" state="likelyFixed" onTap={() => setAnswer(null)} />
        </div>
        <SiteIssueCard
          eyebrow="Maintenance · 2h ago"
          title="Litter"
          note="“Overflowing bin by the steps”"
          subtitle="Near Sproul Plaza · 120 M"
          footnote="@sproul_sam · Sent to grounds team"
          photoUrl={null}
          answer={answer}
          checksNote={answer ? 'Thanks. The grounds team will see your answer.' : "2 say it's still there · last checked 20m ago"}
          onAnswer={setAnswer}
        />
      </div>
    </Specimen>
  );
}

function SystemChromeDemo() {
  return (
    <Specimen name="StatusBar · HomeIndicator" note="NATIVE: drawn by iOS. Used only by the prototype device frame.">
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
        <div style={{ width: '100%', display: 'flex' }}>
          <StatusBar />
        </div>
        <HomeIndicator />
      </div>
    </Specimen>
  );
}

function BadgePatchDemo() {
  const [isEarned, setEarned] = useState(true);
  return (
    <Specimen
      name="BadgePatch"
      note="One embroidered patch per quest theme: rim, running stitch, cream field, stitch art. Undyed until earned."
      wide
      controls={<Chip title={isEarned ? 'EARNED' : 'NOT EARNED'} size="mini" onTap={() => setEarned((v) => !v)} />}
    >
      <VStack spacing="xl">
        <HStack alignment="bottom" spacing="l">
          {seedBadges.map((badge) => (
            <VStack key={badge.id} spacing="xs">
              <BadgePatch theme={badge.theme} size="badgeShelf" isDyed={isEarned} />
              <Text style="caption" weight="semibold">
                {badge.name}
              </Text>
            </VStack>
          ))}
        </HStack>
        <HStack alignment="bottom" spacing="l">
          <BadgePatch theme="creek" size="badgeAward" isDyed={isEarned} />
          <BadgePatch theme="oak" size="badgeHero" isDyed={isEarned} />
          <BadgePatch theme="pollinator" size="badgeStory" isDyed={isEarned} />
          <BadgePatch theme="dusk" size="badgeSmall" isDyed={isEarned} />
        </HStack>
      </VStack>
    </Specimen>
  );
}

function QuestSceneDemo() {
  const themes: QuestTheme[] = ['creek', 'rain', 'oak', 'pollinator', 'dusk'];
  const [index, setIndex] = useState(0);
  const theme = themes[index] ?? 'creek';
  return (
    <Specimen
      name="QuestHero · QuestTrailEnd · PixelScene"
      note="Each quest's little pixel world, ticking at 8 frames a second: the top of its page with the badge floating in it, and the ground again at the end. Holds still under Reduce Motion."
      wide
      controls={<Chip title={theme.toUpperCase()} size="mini" onTap={() => setIndex((i) => (i + 1) % themes.length)} />}
    >
      <VStack spacing="l" frame={{ maxWidth: 'infinity' }}>
        <QuestHero theme={theme} badgeAccessibilityLabel="Badge" onBadgeTap={() => {}} />
        <QuestTrailEnd theme={theme} line="2 more spots to go for the badge." />
      </VStack>
    </Specimen>
  );
}

function QuestPiecesDemo() {
  const [selected, setSelected] = useState<number | null>(2);
  return (
    <Specimen name="QuestStoryCircle · QuestSpotPin" note="A quest in the feed's stories row, and its numbered spots on the map (a check once photographed).">
      <VStack spacing="xl">
        <HStack alignment="top" spacing="xs">
          <QuestStoryCircle title="Creek Walk" caption="2 of 4" theme="creek" isNew={false} accessibilityLabel="Quest" onTap={() => {}} />
          <QuestStoryCircle title="After the Rain" caption="New quest" theme="rain" isNew accessibilityLabel="Quest" onTap={() => {}} />
          <QuestStoryCircle title="Dusk Watch" caption="New quest" theme="dusk" isNew accessibilityLabel="Quest" onTap={() => {}} />
        </HStack>
        <HStack spacing="l">
          {[1, 2, 3, 4].map((n) => (
            <QuestSpotPin
              key={n}
              number={n}
              tint="badgeCreek"
              isDone={n === 1}
              isSelected={selected === n}
              accessibilityLabel={`Spot ${n}`}
              onTap={() => setSelected(selected === n ? null : n)}
            />
          ))}
        </HStack>
      </VStack>
    </Specimen>
  );
}

function QuestSpotDemo() {
  const [isPaused, setPaused] = useState(false);
  return (
    <Specimen
      name="QuestSpotCard · QuestSpotRow"
      note="The map card for a tapped spot, and a spot on the quest page. A weather warning turns the camera off."
      controls={<Chip title={isPaused ? 'WARNING ON' : 'NO ALERT'} size="mini" onTap={() => setPaused((v) => !v)} />}
    >
      <VStack spacing="l" frame={{ maxWidth: 'infinity' }}>
        <QuestSpotCard
          eyebrow="Quest · Spot 3 of 4 · 310 M"
          title="Wickson Natural Area"
          prompt="Look for a sycamore leaning over the water. Its bark peels in patches."
          footnote="Follow Strawberry Creek · 2 of 4 spots"
          theme="creek"
          photoUrl={null}
          primaryTitle="Add photo"
          isPrimaryEnabled={!isPaused}
          alertNote={isPaused ? 'Flash Flood Warning. No new photos until it ends.' : null}
          onPrimary={() => {}}
          onViewQuest={() => {}}
        />
        <QuestSpotRow
          number={3}
          name="Wickson Natural Area"
          prompt="Look for a sycamore leaning over the water."
          detail="Strawberry Creek · 310 M"
          tint="badgeCreek"
          photoUrl={null}
          canAddPhoto={!isPaused}
          onTap={() => {}}
          onAddPhoto={() => {}}
        />
      </VStack>
    </Specimen>
  );
}

function BadgeShelfDemo() {
  return (
    <Specimen name="BadgeShelf" note="Profile: earned badges first, newest leading; the rest undyed with their progress.">
      <VStack frame={{ maxWidth: 'infinity' }}>
        <BadgeShelf
          title="Badges"
          countLine="2 of 5 earned"
          inset="none"
          onSelect={() => {}}
          items={seedBadges.map((badge, index) => ({
            id: badge.id,
            name: badge.name,
            theme: badge.theme,
            isEarned: index === 0 || index === 4,
            caption: index === 0 ? 'Dec 2026' : index === 4 ? 'Oct 2026' : index === 2 ? '1 of 4' : 'Not started',
          }))}
        />
      </VStack>
    </Specimen>
  );
}

/** Every presentational component, live and interactive, each with its own controls. */
export function ComponentLibraryView() {
  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 16px 48px' }}>
      <p style={{ margin: 0, fontSize: 11, fontWeight: 200, color: colorVar('secondary'), maxWidth: 640, lineHeight: 1.6 }}>
        One card per SwiftUI view. Components are presentational: every state shown here is driven by props, toggled by the controls above each preview.
      </p>
      <Group title="CONTROLS">
        <PillButtonDemo />
        <ChipDemo />
        <IconButtonDemo />
        <ScreenHeaderDemo />
        <TabBarDemo />
      </Group>
      <Group title="FEED">
        <PlantAvatarDemo />
        <PostCardDemo />
      </Group>
      <Group title="CODEX">
        <ProfileDemo />
        <ProgressBarDemo />
        <CodexDemo />
        <CodexGridDemo />
      </Group>
      <Group title="LOGIN">
        <SpecimenPlateDemo />
      </Group>
      <Group title="CAMERA">
        <CameraDemo />
        <ScanDemo />
        <StepRowDemo />
      </Group>
      <Group title="PLANT DETAIL">
        <ResultBadgeDemo />
        <DetailDemo />
      </Group>
      <Group title="QUESTS & BADGES">
        <BadgePatchDemo />
        <QuestSceneDemo />
        <QuestPiecesDemo />
        <QuestSpotDemo />
        <BadgeShelfDemo />
      </Group>
      <Group title="SYSTEM & PLACEHOLDERS">
        <MapDemo />
        <SiteIssueDemo />
        <SystemChromeDemo />
      </Group>
    </div>
  );
}
