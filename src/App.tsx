import { useEffect, useState } from 'react';
import type { ColorScheme } from './ui/tokens';
import { ColorSchemeScope, colorVar } from './ui/theme';
import { PrototypeView } from './shell/PrototypeView';
import { ComponentLibraryView } from './shell/ComponentLibraryView';
import { Segmented } from './shell/ShellControls';

type Page = 'prototype' | 'components';

const readPage = (): Page => (window.location.hash === '#/components' ? 'components' : 'prototype');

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
            <span style={{ fontSize: 11, fontWeight: 200, letterSpacing: '0.2em' }}>BERKELEY CODEX · PROTOTYPE</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Segmented
                options={[
                  { value: 'prototype', label: 'PROTOTYPE' },
                  { value: 'components', label: 'COMPONENTS' },
                ]}
                value={page}
                onChange={(next) => {
                  window.location.hash = next === 'components' ? '#/components' : '#/';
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
        {page === 'prototype' ? <PrototypeView /> : <ComponentLibraryView />}
      </div>
    </ColorSchemeScope>
  );
}
