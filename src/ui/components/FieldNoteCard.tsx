import { HStack, Image, Text } from '../primitives';
import { RaisedSurface } from './RaisedSurface';

export interface FieldNoteCardProps {
  text: string;
}

/** Dashed card with an info glyph. Figma: "Field note". */
export function FieldNoteCard({ text }: FieldNoteCardProps) {
  return (
    <RaisedSurface cornerRadius="l" dashed padding={{ horizontal: 'm', top: 'm', bottom: 'xxl' }} frame={{ maxWidth: 'infinity' }}>
      <HStack alignment="top" spacing="s" frame={{ maxWidth: 'infinity' }}>
        <Image name="iconInfo" />
        <Text style="caption" frame={{ maxWidth: 'infinity' }}>
          {text}
        </Text>
      </HStack>
    </RaisedSurface>
  );
}
