import type { ReactNode } from 'react';
import { colorVar } from '../ui/theme';

/** Dev-only chrome controls (segmented toggles) for the prototype and library pages. Not part of the app. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      style={{
        display: 'inline-flex',
        border: `1px solid ${colorVar('primary')}`,
        borderRadius: 999,
        padding: 2,
        gap: 2,
        flexWrap: 'wrap',
      }}
    >
      {options.map((option) => {
        const isOn = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            style={{
              padding: '5px 12px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 300,
              letterSpacing: '0.06em',
              background: isOn ? colorVar('primary') : 'transparent',
              color: isOn ? colorVar('background') : colorVar('primary'),
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function ShellButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: '6px 14px',
        borderRadius: 999,
        border: `1px solid ${colorVar('primary')}`,
        fontSize: 11,
        fontWeight: 300,
        letterSpacing: '0.06em',
        color: colorVar('primary'),
      }}
    >
      {children}
    </button>
  );
}
