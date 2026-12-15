import type { Animal, AnimalGlyph } from '../models/Animal';
import type { PlantGlyph, Species } from '../models/Species';
import type { CodexIllustration, CodexListing, StitchPattern } from '../models/CodexIllustration';
import { formatCodexTag } from './codex';
import { showsGroup, speciesGroupLabel } from './speciesGroup';

/** Where an illustration's art lives: its Xcode asset name and its file in `public/assets`. */
export interface IllustrationSource {
  assetName: string;
  fileName: string;
}

/** Shared art is named for its glyph ("Oak"); art drawn for one entry is named for that entry. */
function title(glyph: string, users: { commonName: string }[]): string {
  const only = users.length === 1 ? users[0] : undefined;
  return only ? only.commonName : glyph.charAt(0).toUpperCase() + glyph.slice(1);
}

/** Every stitch illustration, plants then animals, in the order of the source maps. */
export function codexIllustrations(
  species: Species[],
  animals: Animal[],
  plantSources: Record<PlantGlyph, IllustrationSource>,
  animalSources: Record<AnimalGlyph, IllustrationSource>,
): CodexIllustration[] {
  const plants = (Object.keys(plantSources) as PlantGlyph[]).map((glyph) => {
    const users = species.filter((s) => s.glyph === glyph);
    return {
      id: `plant-${glyph}`,
      kingdom: 'plants' as const,
      glyph,
      title: title(glyph, users),
      ...plantSources[glyph],
      usedByIds: users.map((s) => s.id),
    };
  });
  const fauna = (Object.keys(animalSources) as AnimalGlyph[]).map((glyph) => {
    const users = animals.filter((a) => a.glyph === glyph);
    return {
      id: `animal-${glyph}`,
      kingdom: 'animals' as const,
      glyph,
      title: title(glyph, users),
      ...animalSources[glyph],
      usedByIds: users.map((a) => a.id),
    };
  });
  return [...plants, ...fauna];
}

/** Every seeded codex entry, plants then animals, by number. */
export function codexListings(species: Species[], animals: Animal[]): CodexListing[] {
  const plants: CodexListing[] = [...species]
    .sort((a, b) => a.number - b.number)
    .map((s) => ({
      id: s.id,
      kingdom: 'plants',
      number: s.number,
      numberLabel: formatCodexTag(s.number),
      commonName: s.commonName,
      scientificName: s.scientificName,
      family: s.family,
      group: s.group,
      nativeStatus: s.nativeStatus,
      isRare: s.isRare,
      illustrationId: `plant-${s.glyph}`,
    }));
  const fauna: CodexListing[] = [...animals]
    .sort((a, b) => a.number - b.number)
    .map((a) => ({
      id: a.id,
      kingdom: 'animals',
      number: a.number,
      numberLabel: formatCodexTag(a.number),
      commonName: a.commonName,
      scientificName: a.scientificName,
      family: null,
      group: null,
      nativeStatus: a.nativeStatus,
      isRare: a.isRare,
      illustrationId: a.glyph ? `animal-${a.glyph}` : null,
    }));
  return [...plants, ...fauna];
}

const shortStatus: Record<CodexListing['nativeStatus'], string> = {
  endemic: 'CA endemic',
  native: 'Native',
  introduced: 'Introduced',
};

/** One line under an entry's name, e.g. "Fagaceae · CA endemic · Rare" or "Fungus · Amanitaceae · Native". */
export function listingDetail(listing: CodexListing): string {
  const group = listing.group && showsGroup(listing.group) ? speciesGroupLabel(listing.group) : null;
  return [group, listing.family, shortStatus[listing.nativeStatus], listing.isRare ? 'Rare' : null].filter(Boolean).join(' · ');
}

/** The words under an illustration on the codex page. */
export interface IllustrationCaption {
  /** "Plant", "Fungus", "Animal"… */
  kindLabel: string;
  /** Who uses the art, or the species' scientific name when the art is named after its only user. */
  usedBy: string;
  usedByIsScientificName: boolean;
  isUnused: boolean;
}

export function illustrationCaption(illustration: CodexIllustration, listings: CodexListing[]): IllustrationCaption {
  const users = illustration.usedByIds.flatMap((id) => listings.filter((l) => l.id === id));
  const groups = [...new Set(users.map((u) => u.group))];
  const onlyGroup = groups.length === 1 ? groups[0] : null;
  const kindLabel =
    illustration.kingdom === 'animals' ? 'Animal' : onlyGroup && showsGroup(onlyGroup) ? speciesGroupLabel(onlyGroup) : 'Plant';
  const only = users.length === 1 ? users[0] : undefined;
  if (users.length === 0) return { kindLabel, usedBy: 'Not used by a seeded entry yet', usedByIsScientificName: false, isUnused: true };
  if (only && only.commonName === illustration.title) {
    return { kindLabel, usedBy: only.scientificName, usedByIsScientificName: true, isUnused: false };
  }
  return { kindLabel, usedBy: users.map((u) => u.commonName).join(', '), usedByIsScientificName: false, isUnused: false };
}

/* ---------- package layout ---------- */

export const PACKAGE_ROOT = 'fawn-codex';

const kingdomFolder = (illustration: CodexIllustration) => illustration.kingdom;

export function svgPath(illustration: CodexIllustration): string {
  return `svg/${kingdomFolder(illustration)}/${illustration.fileName}`;
}

export function pngFileName(illustration: CodexIllustration, scale: number): string {
  return illustration.fileName.replace(/\.svg$/, `@${scale}x.png`);
}

export function pngPath(illustration: CodexIllustration, scale: number): string {
  return `png/${kingdomFolder(illustration)}/${pngFileName(illustration, scale)}`;
}

export function imagesetPath(illustration: CodexIllustration): string {
  return `Assets.xcassets/${illustration.assetName}.imageset`;
}

/** `Contents.json` for one vector image set. Swift: `Image("stitchPlantOak")`. */
export function imagesetContents(fileName: string): string {
  return `${JSON.stringify(
    {
      images: [{ filename: fileName, idiom: 'universal' }],
      info: { author: 'xcode', version: 1 },
      properties: { 'preserves-vector-representation': true },
    },
    null,
    2,
  )}\n`;
}

export const ASSET_CATALOG_CONTENTS = `${JSON.stringify({ info: { author: 'xcode', version: 1 } }, null, 2)}\n`;

/* ---------- codex.json ---------- */

export interface CatalogCounts {
  plantsTotal: number;
  animalsTotal: number;
}

export function codexJson(
  listings: CodexListing[],
  illustrations: CodexIllustration[],
  patterns: Record<string, StitchPattern>,
  counts: CatalogCounts,
): string {
  const seeded = (kingdom: CodexListing['kingdom']) => listings.filter((l) => l.kingdom === kingdom).length;
  return `${JSON.stringify(
    {
      name: 'Fawn campus codex',
      catalog: {
        plants: { seeded: seeded('plants'), total: counts.plantsTotal },
        animals: { seeded: seeded('animals'), total: counts.animalsTotal },
      },
      stitch: {
        description: 'Each cell holds one "+" stitch. Rows are top to bottom, one character per cell; "." is bare cloth.',
        cellSize: 2,
        barInset: 0.64,
        barThickness: 0.71,
      },
      illustrations: illustrations.map((illustration) => {
        const pattern = patterns[illustration.id];
        return {
          id: illustration.id,
          kingdom: illustration.kingdom,
          glyph: illustration.glyph,
          title: illustration.title,
          svg: svgPath(illustration),
          xcassetName: illustration.assetName,
          usedBy: illustration.usedByIds,
          pattern: pattern ? { cols: pattern.cols, rows: pattern.rows, threads: pattern.threads } : null,
        };
      }),
      entries: listings.map((l) => ({
        id: l.id,
        kingdom: l.kingdom,
        number: l.number,
        numberLabel: l.numberLabel,
        commonName: l.commonName,
        scientificName: l.scientificName,
        family: l.family,
        group: l.group,
        nativeStatus: l.nativeStatus,
        isRare: l.isRare,
        illustration: l.illustrationId,
      })),
    },
    null,
    2,
  )}\n`;
}

/* ---------- SwiftUI ---------- */

const swiftComponent = (hex: string, at: number) => (parseInt(hex.slice(at, at + 2), 16) / 255).toFixed(3);

function swiftColor(hex: string): string {
  return `Color(red: ${swiftComponent(hex, 1)}, green: ${swiftComponent(hex, 3)}, blue: ${swiftComponent(hex, 5)})`;
}

/** `plant-oak` → `plantOak` */
function swiftName(id: string): string {
  return id.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

/** A SwiftUI source file with every pattern and a `StitchView` that draws one in a `Canvas`. */
export function stitchSwift(illustrations: CodexIllustration[], patterns: Record<string, StitchPattern>, listings: CodexListing[]): string {
  const nameOf = new Map(listings.map((l) => [l.id, l.commonName]));
  const drawn = illustrations.filter((illustration) => patterns[illustration.id]);
  const declarations = drawn.map((illustration) => {
    const pattern = patterns[illustration.id]!;
    const names = illustration.usedByIds.map((id) => nameOf.get(id) ?? id);
    const usedBy = names.length === 1 && names[0] === illustration.title ? '' : names.join(', ');
    return [
      `    /// ${illustration.title}${usedBy ? `: ${usedBy}` : ''}`,
      `    static let ${swiftName(illustration.id)} = StitchPattern(`,
      `        id: "${illustration.id}",`,
      `        cols: ${pattern.cols},`,
      `        rows: [`,
      ...pattern.rows.map((row) => `            "${row}",`),
      `        ],`,
      `        threads: [`,
      ...pattern.threads.map((thread) => `            StitchThread(key: "${thread.key}", color: ${swiftColor(thread.hex)}), // ${thread.hex}`),
      `        ]`,
      `    )`,
    ].join('\n');
  });

  return `// CodexStitches.swift
// Generated from the Fawn prototype's full codex page (#/ui/codex). Regenerate there rather than editing by hand.
//
// Each pattern is a cross-stitch grid: one character per cell, "." is bare cloth.
// StitchView draws it the way the prototype's SVGs do: a "+" in each cell, one fill per thread.

import SwiftUI

struct StitchThread: Hashable, Sendable {
    let key: Character
    let color: Color
}

struct StitchPattern: Identifiable, Sendable {
    let id: String
    let cols: Int
    let rows: [String]
    let threads: [StitchThread]
}

extension StitchPattern {
${declarations.join('\n\n')}

    static let all: [StitchPattern] = [
${drawn.map((illustration) => `        .${swiftName(illustration.id)},`).join('\n')}
    ]
}

/// Draws a stitch pattern scaled to fit, keeping cells square.
struct StitchView: View {
    let pattern: StitchPattern

    var body: some View {
        Canvas { context, size in
            let cell = min(size.width / CGFloat(pattern.cols), size.height / CGFloat(pattern.rows.count))
            let inset = cell * 0.32
            let bar = cell * 0.355
            for thread in pattern.threads {
                var path = Path()
                for (r, row) in pattern.rows.enumerated() {
                    for (c, key) in row.enumerated() where key == thread.key {
                        let x = CGFloat(c) * cell
                        let y = CGFloat(r) * cell
                        path.addRect(CGRect(x: x, y: y + inset, width: cell, height: bar))
                        path.addRect(CGRect(x: x + inset, y: y, width: bar, height: cell))
                    }
                }
                context.fill(path, with: .color(thread.color))
            }
        }
        .aspectRatio(CGFloat(pattern.cols) / CGFloat(pattern.rows.count), contentMode: .fit)
        .accessibilityHidden(true)
    }
}

#Preview {
    ScrollView {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 72))], spacing: 16) {
            ForEach(StitchPattern.all) { pattern in
                StitchView(pattern: pattern).frame(height: 72)
            }
        }
        .padding()
    }
}
`;
}

/* ---------- README ---------- */

export function packageReadme(illustrations: CodexIllustration[], listings: CodexListing[], pngScale: number, counts: CatalogCounts): string {
  const count = (kingdom: CodexListing['kingdom']) => illustrations.filter((i) => i.kingdom === kingdom).length;
  const entries = (kingdom: CodexListing['kingdom']) => listings.filter((l) => l.kingdom === kingdom).length;
  return `Fawn campus codex: stitch illustrations
=======================================

${count('plants')} plant and ${count('animals')} animal illustrations, used by ${entries('plants')} plants and ${entries('animals')} animals
(of ${counts.plantsTotal} plants and ${counts.animalsTotal} animals planned for the full catalog).

svg/                Vector art, exactly as the prototype draws it.
png/                The same art at @${pngScale}x, transparent background.
Assets.xcassets/    Drop-in Xcode asset catalog (vector, preserves representation). Image("stitchPlantOak").
CodexStitches.swift Every illustration as a stitch pattern plus StitchView, which draws one in a SwiftUI Canvas.
codex.json          Every codex entry, which illustration it uses, and each illustration's pattern as a cell grid.
extras/             The stitch "cloth" texture codex tiles sit on.

Plant art is drawn on a 16 x 21 cell grid, animal art on 22 x 18. One cell = 2 units, one "+" stitch.
`;
}
