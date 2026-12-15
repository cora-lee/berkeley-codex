import { useEffect, useState } from 'react';
import type { ColorScheme } from './ui/tokens';
import { ColorSchemeScope, colorVar } from './ui/theme';
import { PrototypeView } from './shell/PrototypeView';
import { ComponentLibraryView } from './shell/ComponentLibraryView';
import { ExplorationsView } from './shell/ExplorationsView';
import { CodexLibraryView } from './shell/CodexLibraryView';
import { LandingView } from './shell/LandingView';
import { Segmented } from './shell/ShellControls';

type Page = 'landing' | 'prototype' | 'components' | 'explorations' | 'codex';

/** `#/` is the public landing page; the prototype and its libraries live under `#/ui`. */
const PAGE_HASH: Record<Page, string> = {
  landing: '#/',
  prototype: '#/ui',
  components: '#/ui/components',
  explorations: '#/ui/explorations',
  codex: '#/ui/codex',
};

/** Links from before the move to `#/ui` still land on the same page. */
const LEGACY_HASH: Record<string, Page> = {
  '#/components': 'components',
  '#/explorations': 'explorations',
  '#/codex': 'codex',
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

const prefersDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;

export function App() {
  const [page, setPage] = useState<Page>(readPage);
  const [scheme, setScheme] = useState<ColorScheme>(() => (prefersDark() ? 'dark' : 'light'));

  useEffect(() => {
    const onHash = () => setPage(readPage());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const isPhone = window.innerWidth <= 500;

  if (page === 'landing') {
    return (
      // Always ink on paper: the Figma guide's first rule is "blue on white", and it has no dark version yet.
      <ColorSchemeScope scheme="light">
        {/* Full-height column so the landing view's spacers can center it, like a SwiftUI root view. */}
        <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
          <LandingView />
        </div>
      </ColorSchemeScope>
    );
  }

  return (
    <ColorSchemeScope scheme={scheme}>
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
            <span style={{ fontSize: 11, fontWeight: 200, letterSpacing: '0.2em' }}>FAWN · PROTOTYPE</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Segmented
                options={[
                  { value: 'prototype', label: 'PROTOTYPE' },
                  { value: 'components', label: 'COMPONENTS' },
                  { value: 'explorations', label: 'EXPLORATIONS' },
                  { value: 'codex', label: 'CODEX' },
                ]}
                value={page}
                onChange={(next) => {
                  window.location.hash = PAGE_HASH[next];
                }}
              />
              <Segmented
                options={[
                  { value: 'light', label: 'LIGHT' },
                  { value: 'dark', label: 'DARK' },
                ]}
                value={scheme}
                onChange={setScheme}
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
    </ColorSchemeScope>
  );
}
