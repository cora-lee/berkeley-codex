import type { ReactNode } from 'react';
import { colorVar } from '../ui/theme';
import { assets, type AssetName } from '../ui/assets';
import type { CodexIllustration, CodexListing, StitchPattern } from '../models/CodexIllustration';
import { listingDetail, type IllustrationCaption } from '../logic/codexExport';
import { stitchCount } from '../logic/stitchPattern';
import { Segmented, ShellButton } from './ShellControls';
import { useCodexLibraryViewModel, type CodexFilter, type PngScale } from './useCodexLibraryViewModel';

/* Dev shell page: the whole codex art set with downloads. Not part of the app. */

/** Stitch art is shown at one scale everywhere on this page, so stitches line up across plants and animals. */
const ART_SCALE = 4;
const THUMB_SCALE = 1.1;

const ground = `url("${assets.stitchGround.src}")`;
const groundWidth = assets.stitchGround.width * ART_SCALE;
const groundHeight = assets.stitchGround.height * ART_SCALE;

function Label({ children }: { children: ReactNode }) {
  return <span style={{ fontSize: 10, fontWeight: 300, letterSpacing: '0.12em', color: colorVar('secondary') }}>{children}</span>;
}

function SectionTitle({ title, count }: { title: string; count: number }) {
  return (
    <h2 style={{ margin: '40px 0 12px', fontSize: 11, fontWeight: 200, letterSpacing: '0.2em' }}>
      {title} · {count}
    </h2>
  );
}

function StitchArt({ name, scale }: { name: AssetName; scale: number }) {
  const asset = assets[name];
  return <img src={asset.src} alt="" width={asset.width * scale} height={asset.height * scale} style={{ display: 'block' }} />;
}

function ThreadSwatches({ pattern }: { pattern: StitchPattern }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 4, maxWidth: '50%' }}>
      {pattern.threads.map((thread) => (
        <span
          key={thread.key}
          title={thread.hex}
          aria-label={`Thread ${thread.hex}`}
          style={{ width: 12, height: 12, borderRadius: 999, background: thread.hex, outline: `1px solid ${colorVar('separator')}` }}
        />
      ))}
    </div>
  );
}

function IllustrationCard({
  illustration,
  pattern,
  caption,
  pngScale,
  onSvg,
  onPng,
  onCopy,
}: {
  illustration: CodexIllustration;
  pattern: StitchPattern | undefined;
  caption: IllustrationCaption;
  pngScale: PngScale;
  onSvg: () => void;
  onPng: () => void;
  onCopy: () => void;
}) {
  return (
    <section
      style={{
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 20,
        border: `1px solid ${colorVar('separator')}`,
        background: colorVar('background'),
        overflow: 'hidden',
        minWidth: 0,
      }}
    >
      <div
        style={{
          height: groundHeight,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          paddingBottom: 12,
          boxSizing: 'border-box',
          // One ground tile tall, drawn at the art's scale (as in the app's codex tile), repeated sideways.
          background: `${ground} center bottom / ${groundWidth}px ${groundHeight}px repeat-x, ${colorVar('surface')}`,
          borderBottom: `1px solid ${colorVar('separator')}`,
        }}
      >
        <StitchArt name={illustration.assetName as AssetName} scale={ART_SCALE} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ fontSize: 15, fontWeight: 400 }}>{illustration.title}</span>
          {pattern && <ThreadSwatches pattern={pattern} />}
        </div>
        <Label>
          {caption.kindLabel.toUpperCase()}
          {pattern ? ` · ${pattern.cols}×${pattern.rows.length} · ${stitchCount(pattern)} STITCHES` : ' · READING PATTERN…'}
        </Label>
        <span
          style={{
            fontSize: 12,
            fontWeight: 300,
            lineHeight: 1.5,
            fontStyle: caption.usedByIsScientificName ? 'italic' : 'normal',
            color: colorVar(caption.isUnused ? 'tertiary' : caption.usedByIsScientificName ? 'secondary' : 'primary'),
          }}
        >
          {caption.usedBy}
        </span>
        <span style={{ fontSize: 10, fontWeight: 200, color: colorVar('secondary'), fontFamily: 'ui-monospace, monospace' }}>
          {illustration.fileName} · {illustration.assetName}
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 4 }}>
          <ShellButton onClick={onSvg}>SVG ↓</ShellButton>
          <ShellButton onClick={onPng}>PNG @{pngScale}x ↓</ShellButton>
          <ShellButton onClick={onCopy}>COPY</ShellButton>
        </div>
      </div>
    </section>
  );
}

function EntryRow({ listing, illustration }: { listing: CodexListing; illustration: CodexIllustration | undefined }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: 10,
        borderRadius: 14,
        border: `1px solid ${colorVar('separator')}`,
        background: colorVar('background'),
        minWidth: 0,
      }}
    >
      <div
        style={{
          width: 56,
          height: 64,
          flexShrink: 0,
          borderRadius: 10,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          paddingBottom: 4,
          boxSizing: 'border-box',
          background: illustration ? `${ground} center / cover no-repeat, ${colorVar('surface')}` : colorVar('surface'),
          border: illustration ? 'none' : `1px dashed ${colorVar('separator')}`,
        }}
      >
        {illustration ? (
          <StitchArt name={illustration.assetName as AssetName} scale={THUMB_SCALE} />
        ) : (
          <span style={{ alignSelf: 'center', fontSize: 18, fontWeight: 200, color: colorVar('tertiary') }}>?</span>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 }}>
        <Label>{listing.numberLabel}</Label>
        <span style={{ fontSize: 13, fontWeight: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{listing.commonName}</span>
        <span style={{ fontSize: 11, fontWeight: 300, fontStyle: 'italic', color: colorVar('secondary'), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {listing.scientificName}
        </span>
        <span style={{ fontSize: 10, fontWeight: 200, color: colorVar('secondary') }}>
          {listingDetail(listing)} · {illustration ? `${illustration.title} stitch` : 'No stitch yet'}
        </span>
      </div>
    </div>
  );
}

export function CodexLibraryView() {
  const { state, actions } = useCodexLibraryViewModel();
  const { totals } = state;

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '8px 16px 64px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 720 }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 200, letterSpacing: '0.02em' }}>The full codex</h1>
        <span style={{ fontSize: 13, fontWeight: 300, lineHeight: 1.6, color: colorVar('secondary') }}>
          Every stitch illustration in the app and every codex entry that uses one: {totals.plantIllustrations} plant and{' '}
          {totals.animalIllustrations} animal illustrations across {totals.plants} plants and {totals.animals} animals. The plant collection
          also holds the campus fungi, mosses, lichens and ferns.{' '}
          {totals.withoutArt > 0 ? `${totals.withoutArt} entries don't have a stitch yet. ` : 'Every entry has its own stitch. '}
          The full catalog will grow to {totals.plantsTotal} plants and {totals.animalsTotal} animals.
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          marginTop: 24,
          padding: 16,
          borderRadius: 20,
          border: `1px solid ${colorVar('separator')}`,
          background: colorVar('background'),
        }}
      >
        <Label>DOWNLOAD</Label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <ShellButton onClick={() => void actions.downloadPackage()}>
            {state.isPackaging ? 'PACKAGING…' : 'EVERYTHING · .ZIP ↓'}
          </ShellButton>
          <ShellButton onClick={actions.downloadJson}>PATTERNS + ENTRIES · JSON ↓</ShellButton>
          <ShellButton onClick={actions.downloadSwift}>SWIFTUI · .SWIFT ↓</ShellButton>
          <Segmented<`${PngScale}`>
            options={[
              { value: '4', label: 'PNG @4x' },
              { value: '8', label: '@8x' },
              { value: '16', label: '@16x' },
            ]}
            value={`${state.pngScale}`}
            onChange={(value) => actions.setPngScale(Number(value) as PngScale)}
          />
        </div>
        <span style={{ fontSize: 11, fontWeight: 200, lineHeight: 1.6, color: colorVar('secondary') }}>
          The ZIP holds every SVG, PNGs at the size picked here, a drop-in Xcode asset catalog, codex.json and CodexStitches.swift. The Swift
          file draws each pattern in a SwiftUI Canvas, so the art can live as code instead of images.
        </span>
        {(state.message || state.loadError || !state.isReady) && (
          <span style={{ fontSize: 11, fontWeight: 300, color: colorVar(state.loadError ? 'destructive' : 'primary') }}>
            {state.loadError ? `Couldn't load the art: ${state.loadError}` : state.message ?? 'Loading the art…'}
          </span>
        )}
      </div>

      <div style={{ marginTop: 24 }}>
        <Segmented<CodexFilter>
          options={[
            { value: 'all', label: 'ALL' },
            { value: 'plants', label: 'PLANTS' },
            { value: 'animals', label: 'ANIMALS' },
          ]}
          value={state.filter}
          onChange={actions.setFilter}
        />
      </div>

      <SectionTitle title="ILLUSTRATIONS" count={state.illustrations.length} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: 16 }}>
        {state.illustrations.map((illustration) => (
          <IllustrationCard
            key={illustration.id}
            illustration={illustration}
            pattern={state.patterns[illustration.id]}
            caption={state.captionOf(illustration)}
            pngScale={state.pngScale}
            onSvg={() => actions.downloadSvg(illustration)}
            onPng={() => void actions.downloadPng(illustration)}
            onCopy={() => void actions.copySvg(illustration)}
          />
        ))}
      </div>

      <SectionTitle title="ENTRIES" count={state.listings.length} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 10 }}>
        {state.listings.map((listing) => (
          <EntryRow
            key={listing.id}
            listing={listing}
            illustration={listing.illustrationId ? state.illustrationById(listing.illustrationId) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
