import { Fragment } from 'react';
import { Divider, HStack, Text, VStack } from '../primitives';
import type { DetailRowData } from '../../models/DetailRow';
import { RaisedSurface } from './RaisedSurface';

export interface DetailTableProps {
  rows: DetailRowData[];
}

/** Label / value rows with full-width rules. Figma: "Details". Swift: a grouped `Grid` / `LabeledContent` list. */
export function DetailTable({ rows }: DetailTableProps) {
  return (
    <RaisedSurface cornerRadius="l" padding={{ horizontal: 'l' }} frame={{ maxWidth: 'infinity' }}>
      <VStack frame={{ maxWidth: 'infinity' }}>
        {rows.map((row, index) => (
          <Fragment key={row.id}>
            {index > 0 && <Divider color="primary" />}
            <HStack frame={{ maxWidth: 'infinity' }} padding={{ vertical: 'l' }}>
              <VStack alignment="leading" frame={{ width: 'detailLabelWidth' }}>
                <Text style="caption2" tracking="label">
                  {row.label}
                </Text>
              </VStack>
              <Text style="subheadline">{row.value}</Text>
            </HStack>
          </Fragment>
        ))}
      </VStack>
    </RaisedSurface>
  );
}
