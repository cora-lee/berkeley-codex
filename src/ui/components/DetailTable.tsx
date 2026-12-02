import { Fragment } from 'react';
import { Divider, HStack, Text, VStack } from '../primitives';
import type { DetailRowData } from '../../models/DetailRow';

export interface DetailTableProps {
  rows: DetailRowData[];
}

/** Label / value rows with hairline rules. Figma: "Details". Swift: `LabeledContent` rows in a `VStack` with `Divider()`s. */
export function DetailTable({ rows }: DetailTableProps) {
  return (
    <VStack frame={{ maxWidth: 'infinity' }}>
      {rows.map((row, index) => (
        <Fragment key={row.id}>
          {index > 0 && <Divider />}
          <HStack alignment="top" frame={{ maxWidth: 'infinity' }} padding={{ vertical: 's' }}>
            <VStack alignment="leading" frame={{ width: 'detailLabelWidth' }}>
              <Text style="subheadline" color="secondary">
                {row.label}
              </Text>
            </VStack>
            <VStack alignment="leading" frame={{ maxWidth: 'infinity' }}>
              <Text style="subheadline">{row.value}</Text>
            </VStack>
          </HStack>
        </Fragment>
      ))}
    </VStack>
  );
}
