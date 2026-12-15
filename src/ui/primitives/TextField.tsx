import type { MotionStyle } from 'framer-motion';
import { fontFamilies, fontWeightFor, textStyles, type TextStyleToken } from '../tokens';
import { colorVar } from '../theme';
import { resolveModifiers, useAxis, type ViewModifiers } from './modifiers';

export interface TextFieldProps extends Omit<ViewModifiers, 'onTap'> {
  /** Shown while the field is empty. Swift: `TextField("Placeholder", text: $text)`. */
  placeholder: string;
  text: string;
  onChange: (text: string) => void;
  style?: TextStyleToken;
  /** `.vertical` grows onto more lines, like `TextField(_:text:axis: .vertical)`. */
  axis?: 'horizontal' | 'vertical';
  /** Lines shown for a vertical field. Swift: `.lineLimit(n, reservesSpace: true)`. */
  lineLimit?: number;
  /** Swift: `.textInputAutocapitalization(.sentences)` is the default; `.words` for names and places. */
  autocapitalization?: 'sentences' | 'words' | 'never';
  /** Swift: `.keyboardType(.emailAddress)` with `.textContentType(.emailAddress)`; turns off autocorrect too. */
  keyboardType?: 'default' | 'emailAddress';
  /** The keyboard's return key. Swift: `.onSubmit { }` with `.submitLabel(.join)`. */
  onSubmit?: () => void;
  maxLength?: number;
}

/**
 * SwiftUI `TextField`. Plain style: no border, sized by its stack; wrap it in a form row for the grouped look.
 * NATIVE: keyboard avoidance and the keyboard's return / done key come from the system — see NATIVE_TODO.md.
 */
export function TextField({
  placeholder,
  text,
  onChange,
  style = 'body',
  axis = 'horizontal',
  lineLimit = 4,
  autocapitalization = 'sentences',
  keyboardType = 'default',
  onSubmit,
  maxLength,
  accessibilityLabel,
  ...modifiers
}: TextFieldProps) {
  const parentAxis = useAxis();
  const textStyle = textStyles[style];
  const css = {
    fontFamily: fontFamilies[textStyle.design],
    fontSize: textStyle.size,
    letterSpacing: `${textStyle.tracking ?? 0}em`,
    lineHeight: textStyle.lineHeight === 'normal' ? 'normal' : `${textStyle.lineHeight}px`,
    fontWeight: fontWeightFor(textStyle.design, textStyle.weight),
    color: colorVar('primary'),
    caretColor: colorVar('accent'),
    background: 'transparent',
    border: 'none',
    outline: 'none',
    padding: 0,
    margin: 0,
    width: '100%',
    minWidth: 0,
    resize: 'none',
    ...resolveModifiers(modifiers, parentAxis),
  } as MotionStyle as React.CSSProperties;
  const shared = {
    placeholder,
    value: text,
    maxLength,
    'aria-label': accessibilityLabel ?? placeholder,
    autoCapitalize: autocapitalization === 'never' ? 'none' : autocapitalization,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    style: css,
  };
  if (axis === 'vertical') return <textarea rows={lineLimit} {...shared} />;
  const isEmail = keyboardType === 'emailAddress';
  return (
    <input
      type={isEmail ? 'email' : 'text'}
      autoComplete={isEmail ? 'email' : undefined}
      autoCorrect={isEmail ? 'off' : undefined}
      spellCheck={isEmail ? false : undefined}
      enterKeyHint={onSubmit ? 'go' : 'next'}
      onKeyDown={onSubmit ? (e) => e.key === 'Enter' && onSubmit() : undefined}
      {...shared}
    />
  );
}
