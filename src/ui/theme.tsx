import type { CSSProperties, ReactNode } from 'react';
import { colors, type ColorScheme, type ColorToken } from './tokens';

export const colorVar = (token: ColorToken): string => `var(--color-${token})`;

export const artFilter = 'var(--art-filter)';

function schemeVariables(scheme: ColorScheme): CSSProperties {
  // Black-on-white dither art is inverted in dark mode. Swift: a dark-appearance variant in the asset catalog.
  const vars: Record<string, string> = { colorScheme: scheme, '--art-filter': scheme === 'dark' ? 'invert(1)' : 'none' };
  for (const [token, value] of Object.entries(colors[scheme])) {
    vars[`--color-${token}`] = value;
  }
  return vars as CSSProperties;
}

interface ColorSchemeScopeProps {
  scheme: ColorScheme;
  children: ReactNode;
}

/** SwiftUI `.preferredColorScheme(_:)` / `.environment(\.colorScheme, _)`. */
export function ColorSchemeScope({ scheme, children }: ColorSchemeScopeProps) {
  return <div style={{ display: 'contents', ...schemeVariables(scheme) }}>{children}</div>;
}
