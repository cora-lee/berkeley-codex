import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AnimalGlyph, Kingdom } from '../models/Animal';
import type { PlantGlyph } from '../models/Species';
import type { CodexIllustration, CodexListing, StitchPattern } from '../models/CodexIllustration';
import { CATALOG_TOTAL, seedSpecies } from '../logic/sampleData';
import { ANIMAL_CATALOG_TOTAL, seedAnimals } from '../logic/animalData';
import { parseStitchSvg } from '../logic/stitchPattern';
import {
  ASSET_CATALOG_CONTENTS,
  PACKAGE_ROOT,
  codexIllustrations,
  codexJson,
  codexListings,
  illustrationCaption,
  imagesetContents,
  imagesetPath,
  packageReadme,
  pngFileName,
  pngPath,
  stitchSwift,
  svgPath,
  type IllustrationSource,
} from '../logic/codexExport';
import { zipStore, type ZipEntry } from '../logic/zip';
import { assets, type AssetName } from '../ui/assets';
import { stitchAnimal, stitchPlant } from '../ui/glyphs';
import { copyText, downloadBlob, downloadText, svgToPng } from './fileExport';

export type CodexFilter = 'all' | Kingdom;
export type PngScale = 4 | 8 | 16;

const counts = { plantsTotal: CATALOG_TOTAL, animalsTotal: ANIMAL_CATALOG_TOTAL };

const fileNameOf = (name: AssetName) => assets[name].src.split('/').pop() ?? `${name}.svg`;

function sources<K extends string>(map: Record<K, AssetName>): Record<K, IllustrationSource> {
  const out = {} as Record<K, IllustrationSource>;
  for (const key of Object.keys(map) as K[]) out[key] = { assetName: map[key], fileName: fileNameOf(map[key]) };
  return out;
}

const illustrations = codexIllustrations(
  seedSpecies,
  seedAnimals,
  sources<PlantGlyph>(stitchPlant),
  sources<AnimalGlyph>(stitchAnimal),
);
const listings = codexListings(seedSpecies, seedAnimals);
const GROUND: AssetName = 'stitchGround';

const assetOf = (illustration: CodexIllustration) => assets[illustration.assetName as AssetName];

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}

/** The full codex page: every stitch illustration and entry, with downloads. Dev shell, not an app screen. */
export function useCodexLibraryViewModel() {
  const [filter, setFilter] = useState<CodexFilter>('all');
  const [pngScale, setPngScale] = useState<PngScale>(8);
  const [svgs, setSvgs] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isPackaging, setIsPackaging] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const messageTimer = useRef<number | undefined>(undefined);

  const say = useCallback((text: string) => {
    window.clearTimeout(messageTimer.current);
    setMessage(text);
    messageTimer.current = window.setTimeout(() => setMessage(null), 2600);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const wanted: [string, string][] = [
      ...illustrations.map((illustration): [string, string] => [illustration.id, assetOf(illustration).src]),
      [GROUND, assets[GROUND].src],
    ];
    Promise.all(wanted.map(async ([id, url]) => [id, await fetchText(url)] as const))
      .then((loaded) => {
        if (!cancelled) setSvgs(Object.fromEntries(loaded));
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : String(error));
      });
    return () => {
      cancelled = true;
      window.clearTimeout(messageTimer.current);
    };
  }, []);

  const patterns = useMemo(() => {
    const out: Record<string, StitchPattern> = {};
    for (const illustration of illustrations) {
      const svg = svgs[illustration.id];
      if (svg) out[illustration.id] = parseStitchSvg(svg);
    }
    return out;
  }, [svgs]);

  const isReady = Object.keys(patterns).length === illustrations.length;
  const matches = (kingdom: Kingdom) => filter === 'all' || filter === kingdom;

  const renderPng = useCallback(
    (illustration: CodexIllustration, scale: PngScale) => {
      const svg = svgs[illustration.id];
      if (!svg) throw new Error('Art not loaded yet');
      const asset = assetOf(illustration);
      return svgToPng(svg, asset.width, asset.height, scale);
    },
    [svgs],
  );

  const actions = {
    setFilter,
    setPngScale,

    downloadSvg(illustration: CodexIllustration) {
      const svg = svgs[illustration.id];
      if (!svg) return;
      downloadText(svg, illustration.fileName, 'image/svg+xml');
    },

    async downloadPng(illustration: CodexIllustration) {
      try {
        downloadBlob(await renderPng(illustration, pngScale), pngFileName(illustration, pngScale));
      } catch (error) {
        say(`Couldn't make the PNG: ${error instanceof Error ? error.message : String(error)}`);
      }
    },

    async copySvg(illustration: CodexIllustration) {
      const svg = svgs[illustration.id];
      if (!svg) return;
      say((await copyText(svg)) ? `Copied ${illustration.fileName}` : 'The browser blocked the clipboard. Download the SVG instead.');
    },

    downloadJson() {
      downloadText(codexJson(listings, illustrations, patterns, counts), 'codex.json', 'application/json');
    },

    downloadSwift() {
      downloadText(stitchSwift(illustrations, patterns, listings), 'CodexStitches.swift', 'text/x-swift');
    },

    async downloadPackage() {
      if (!isReady || isPackaging) return;
      setIsPackaging(true);
      setMessage(`Packaging ${illustrations.length} illustrations…`);
      try {
        const encoder = new TextEncoder();
        const text = (path: string, body: string): ZipEntry => ({ path: `${PACKAGE_ROOT}/${path}`, data: encoder.encode(body) });
        const entries: ZipEntry[] = [
          text('README.txt', packageReadme(illustrations, listings, pngScale, counts)),
          text('codex.json', codexJson(listings, illustrations, patterns, counts)),
          text('CodexStitches.swift', stitchSwift(illustrations, patterns, listings)),
          text('Assets.xcassets/Contents.json', ASSET_CATALOG_CONTENTS),
        ];
        for (const illustration of illustrations) {
          const svg = svgs[illustration.id] ?? '';
          const png = new Uint8Array(await (await renderPng(illustration, pngScale)).arrayBuffer());
          entries.push(
            text(svgPath(illustration), svg),
            { path: `${PACKAGE_ROOT}/${pngPath(illustration, pngScale)}`, data: png },
            text(`${imagesetPath(illustration)}/${illustration.fileName}`, svg),
            text(`${imagesetPath(illustration)}/Contents.json`, imagesetContents(illustration.fileName)),
          );
        }
        entries.push(text(`extras/${fileNameOf(GROUND)}`, svgs[GROUND] ?? ''));
        const zip = zipStore(entries);
        downloadBlob(new Blob([zip], { type: 'application/zip' }), `${PACKAGE_ROOT}.zip`);
        say(`Saved ${PACKAGE_ROOT}.zip · ${entries.length} files`);
      } catch (error) {
        say(`Couldn't package: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        setIsPackaging(false);
      }
    },
  };

  const state = {
    filter,
    pngScale,
    isReady,
    isPackaging,
    loadError,
    message,
    patterns,
    illustrations: illustrations.filter((illustration) => matches(illustration.kingdom)),
    listings: listings.filter((listing) => matches(listing.kingdom)),
    totals: {
      illustrations: illustrations.length,
      plantIllustrations: illustrations.filter((i) => i.kingdom === 'plants').length,
      animalIllustrations: illustrations.filter((i) => i.kingdom === 'animals').length,
      plants: listings.filter((l) => l.kingdom === 'plants').length,
      animals: listings.filter((l) => l.kingdom === 'animals').length,
      withoutArt: listings.filter((l) => l.illustrationId === null).length,
      ...counts,
    },
    illustrationById: (id: string): CodexIllustration | undefined => illustrations.find((i) => i.id === id),
    listingById: (id: string): CodexListing | undefined => listings.find((l) => l.id === id),
    captionOf: (illustration: CodexIllustration) => illustrationCaption(illustration, listings),
  };

  return { state, actions };
}
