import type { ReactNode } from 'react';
import { Text, VStack } from '../primitives';
import { RaisedSurface } from './RaisedSurface';

export interface FormSectionProps {
  title: string;
  /** Small print under the section. */
  footer?: string;
  children: ReactNode;
}

/** One group of a grouped form. Swift: `Section { … } header: { Text(title) } footer: { Text(footer) }` in a `Form`. */
export function FormSection({ title, footer, children }: FormSectionProps) {
  return (
    <VStack alignment="leading" spacing="xs" frame={{ maxWidth: 'infinity' }}>
      <Text style="footnote" weight="semibold" color="secondary" padding={{ horizontal: 'xxs' }}>
        {title}
      </Text>
      <RaisedSurface cornerRadius="m" frame={{ maxWidth: 'infinity' }}>
        <VStack alignment="leading" spacing="m" padding="m" frame={{ maxWidth: 'infinity' }}>
          {children}
        </VStack>
      </RaisedSurface>
      {footer && (
        <Text style="footnote" color="secondary" padding={{ horizontal: 'xxs' }}>
          {footer}
        </Text>
      )}
    </VStack>
  );
}
