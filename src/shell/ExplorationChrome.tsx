import type { ReactNode } from 'react';
import { colorVar } from '../ui/theme';
import { metrics } from '../ui/tokens';

// Dev chrome shared by the explorations boards (PROTOTYPE ONLY: not part of the app).

export const PANEL_HEIGHT = 600;

export function Board({ title, question, children }: { title: string; question: string; children: ReactNode }) {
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
export function Phone({ label, note, height = PANEL_HEIGHT, children }: { label: string; note: string; height?: number; children: ReactNode }) {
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

export function Label({ children }: { children: ReactNode }) {
  return <span style={{ fontSize: 10, fontWeight: 300, letterSpacing: '0.12em', color: colorVar('secondary') }}>{children}</span>;
}
