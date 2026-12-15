import type { CSSProperties, ReactNode } from 'react';
import { colors, type ColorToken } from './tokens';

export const colorVar = (token: ColorToken): string => `var(--color-${token})`;

function paletteVariables(): CSSProperties {
  const vars: Record<string, string> = { colorScheme: 'light' };
  for (const [token, value] of Object.entries(colors)) {
    vars[`--color-${token}`] = value;
  }
  return vars as CSSProperties;
}

/**
 * Sets the palette for everything inside. The app is light only: ink on paper.
 * Swift: `.preferredColorScheme(.light)` on the root view.
 */
export function ThemeScope({ children }: { children: ReactNode }) {
  return <div style={{ display: 'contents', ...paletteVariables() }}>{children}</div>;
}
