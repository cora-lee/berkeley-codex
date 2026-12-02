import { useEffect, useState, type ReactNode } from 'react';
import { colorVar } from '../ui/theme';
import { metrics } from '../ui/tokens';
import type { AssetName } from '../ui/assets';
import type { PlantGlyph } from '../models/Species';
import type { AnalysisStepState, FocusPoint } from '../models/Camera';
import type { AppTab } from '../models/Navigation';
import type { CollectionStatus } from '../models/CodexEntry';
import { analysisSteps, easeAnalysis, ANALYSIS_DURATION_MS } from '../logic/identification';
import { codexProgress, formatCodexTag, formatNativeStatus } from '../logic/codex';
import { CATALOG_TOTAL, seedCodex, seedSpecies } from '../logic/sampleData';
import { PillButton } from '../ui/components/PillButton';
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
import { UserLocationDot } from '../ui/components/UserLocationDot';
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

function PostCardDemo() {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [opened, setOpened] = useState(0);
  const likes = 214 + (liked ? 1 : 0);
  return (
    <Specimen
      name="PostCard"
      figma="Post / @coast_live_oak"
      note="Tap photo → open entry. Double-tap photo → like with heart burst. Composed of PostHeader + PostPhoto + PostActionBar."
      controls={<Readout>opened entry: {opened}×</Readout>}
    >
      <PostCard
        glyph="oak"
        handle="coast_live_oak"
        subtitle="Quercus agrifolia · Faculty Glade"
        photo={{ kind: 'asset', name: 'photoCoastLiveOak' }}
        codexTag="#003"
        statsLine={`${likes} likes · collected by 41`}
        captionLine="Spotted by @oski · 2h"
        isLiked={liked}
        isBookmarked={saved}
        onOpen={() => setOpened((n) => n + 1)}
        onLike={() => setLiked((v) => !v)}
        onDoubleTapLike={() => setLiked(true)}
        onBookmark={() => setSaved((v) => !v)}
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
      figma="Avatar, @oski, Progress card"
      controls={<Slider label="collected" value={collected} onChange={setCollected} />}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: '100%' }}>
        <ProfileHeader
          glyph="oak"
          handle="oski"
          stats={[
            { id: "collected", value: `${count}/${CATALOG_TOTAL}`, label: "collected" },
            { id: "posts", value: "7", label: "posts" },
            { id: "rare", value: "3", label: "rare" },
          ]}
        />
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
            glyph={glyph}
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
      ? [{ id: entry.id, speciesId: species.id, name: species.commonName, photo: null, glyph: species.glyph, isCollected: entry.status === 'collected', isRare: species.isRare }]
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
        <CameraViewfinder hint="CENTER THE LEAF IN FRAME" exposureLabel="ISO 200  ·  1/250  ·  ƒ1.8" focusPoint={focus} onFocus={setFocus} />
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
        <ScanPreview progress={progress} isLeafDetected={steps[0]?.state === 'done'} />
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
      name="MapSpeciesPin · MapMysteryPin · UserLocationDot · MapZoomControl · NearestPlantCard"
      figma="pin/toyon, mystery, You, Zoom, Nearest card"
      note="Annotations for CampusMapScene (3D campus, see the Map tab). Tap a pin to select it. NATIVE: MapKit Annotation / UserAnnotation."
    >
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 24 }}>
          <MapSpeciesPin glyph="sage" title="black sage" showsTitle isSelected={selected === 'pin'} onTap={() => setSelected(selected === 'pin' ? null : 'pin')} />
          <MapMysteryPin isSelected={selected === 'mystery'} onTap={() => setSelected(selected === 'mystery' ? null : 'mystery')} />
          <UserLocationDot />
          <MapZoomControl onZoomIn={() => setZoomTaps((n) => n + 1)} onZoomOut={() => setZoomTaps((n) => n - 1)} />
        </div>
        <NearestPlantCard
          eyebrow="NEAREST · 40 M"
          title="California Buckeye"
          subtitle="Aesculus californica"
          footnote="@glade_walker · Memorial Glade · 20m"
          glyph="palm"
          primaryTitle="VIEW DETAILS"
          onPrimary={() => undefined}
          secondaryTitle="DIRECTIONS →"
          onSecondary={() => undefined}
        />
        <Readout>zoom steps: {zoomTaps}</Readout>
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
      <Group title="SYSTEM & PLACEHOLDERS">
        <MapDemo />
        <SystemChromeDemo />
      </Group>
    </div>
  );
}
