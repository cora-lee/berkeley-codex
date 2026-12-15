import { useEffect, useState } from 'react';
import { ThemeScope, colorVar } from './ui/theme';
import { PrototypeView } from './shell/PrototypeView';
import { ComponentLibraryView } from './shell/ComponentLibraryView';
import { ExplorationsView } from './shell/ExplorationsView';
import { CodexLibraryView } from './shell/CodexLibraryView';
import { LandingView } from './shell/LandingView';
import { Segmented } from './shell/ShellControls';

type Page = 'landing' | 'prototype' | 'components' | 'explorations' | 'codex';

/**
 * `#/` is the public landing page. The prototype and the codex live under `#/ui`; the component library and the
 * design explorations are a separate section under `#/design`.
 */
const PAGE_HASH: Record<Page, string> = {
  landing: '#/',
  prototype: '#/ui',
  codex: '#/ui/codex',
  components: '#/design',
  explorations: '#/design/explorations',
};

type Section = 'ui' | 'design';

/** Each section's header: its name and the pages it switches between. */
const SECTIONS: Record<Section, { label: string; pages: { value: Page; label: string }[] }> = {
  ui: {
    label: 'FAWN · PROTOTYPE',
    pages: [
      { value: 'prototype', label: 'PROTOTYPE' },
      { value: 'codex', label: 'CODEX' },
    ],
  },
  design: {
    label: 'FAWN · DESIGN',
    pages: [
      { value: 'components', label: 'COMPONENTS' },
      { value: 'explorations', label: 'EXPLORATIONS' },
    ],
  },
};

const sectionOf = (page: Exclude<Page, 'landing'>): Section => (page === 'components' || page === 'explorations' ? 'design' : 'ui');

/** Older links still land on the same page. */
const LEGACY_HASH: Record<string, Page> = {
  '#/components': 'components',
  '#/explorations': 'explorations',
  '#/codex': 'codex',
  '#/ui/components': 'components',
  '#/ui/explorations': 'explorations',
  '#/design/components': 'components',
};

const readPage = (): Page => {
  const hash = window.location.hash.replace(/\/$/, '').toLowerCase();
  const legacy = LEGACY_HASH[hash];
  if (legacy) {
    window.history.replaceState(null, '', PAGE_HASH[legacy]);
    return legacy;
  }
  const match = (Object.keys(PAGE_HASH) as Page[]).find((page) => page !== 'landing' && PAGE_HASH[page] === hash);
  return match ?? 'landing';
};

export function App() {
  const [page, setPage] = useState<Page>(readPage);

  useEffect(() => {
    const onHash = () => setPage(readPage());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const isPhone = window.innerWidth <= 500;

  if (page === 'landing') {
    return (
      <ThemeScope>
        {/* Full-height column so the landing view's spacers can center it, like a SwiftUI root view. */}
        <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
          <LandingView />
        </div>
      </ThemeScope>
    );
  }

  const section = SECTIONS[sectionOf(page)];

  return (
    // Light only: ink on paper, the Figma guide's first rule.
    <ThemeScope>
      <div style={{ minHeight: '100%', background: colorVar('secondaryBackground'), color: colorVar('primary') }}>
        {!(isPhone && page === 'prototype') && (
          <header
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '16px 16px',
              maxWidth: 1280,
              margin: '0 auto',
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 200, letterSpacing: '0.2em' }}>{section.label}</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Segmented
                options={section.pages}
                value={page}
                onChange={(next) => {
                  window.location.hash = PAGE_HASH[next];
                }}
              />
            </div>
          </header>
        )}
        {page === 'prototype' ? (
          <PrototypeView />
        ) : page === 'components' ? (
          <ComponentLibraryView />
        ) : page === 'explorations' ? (
          <ExplorationsView />
        ) : (
          <CodexLibraryView />
        )}
      </div>
    </ThemeScope>
  );
}
