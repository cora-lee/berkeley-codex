import { TextField, VStack } from '../primitives';

export interface RequestNoteFieldProps {
  /** e.g. "Or describe it in your own words" */
  placeholder: string;
  text: string;
  maxLength: number;
  onChange: (text: string) => void;
}

/**
 * A few lines for a request in the student's own words, in a drawn ink outline.
 * Swift: `TextField(placeholder, text: $note, axis: .vertical).lineLimit(2...4)` with
 * `.padding().overlay(DrawnRoundedRectangle(cornerRadius:).stroke())`.
 * NATIVE: keyboard avoidance so the field stays above the keyboard — see NATIVE_TODO.md.
 */
export function RequestNoteField({ placeholder, text, maxLength, onChange }: RequestNoteFieldProps) {
  return (
    <VStack padding="s" frame={{ maxWidth: 'infinity' }} cornerRadius="m" stroke={{ color: 'separator', width: 'regular' }}>
      <TextField placeholder={placeholder} text={text} onChange={onChange} style="callout" axis="vertical" lineLimit={2} maxLength={maxLength} />
    </VStack>
  );
}
