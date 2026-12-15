import { HStack, Spacer, Text } from '../primitives';

export interface FormButtonRowProps {
  title: string;
  /** `destructive` draws the title in red, for actions like Sign out. */
  role?: 'normal' | 'destructive';
  onTap: () => void;
}

/** A tappable row in a grouped form. Swift: `Button(title, role: .destructive) { … }` inside a `Form` section. */
export function FormButtonRow({ title, role = 'normal', onTap }: FormButtonRowProps) {
  return (
    <HStack frame={{ maxWidth: 'infinity' }} onTap={onTap} accessibilityLabel={title} whileTap={{ opacity: 0.5 }}>
      <Text style="body" color={role === 'destructive' ? 'destructive' : 'accent'}>
        {title}
      </Text>
      <Spacer />
    </HStack>
  );
}
