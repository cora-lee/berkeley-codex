import { Text, VStack } from '../primitives';
import type { CampusModel, MapCamera } from '../../models/CampusMap';
import type { WhereaboutsPinContent, WhereaboutsRowContent } from '../../viewmodels/useWhereaboutsViewModel';
import { WhereaboutsMap } from './WhereaboutsMap';
import { SightingRow } from './SightingRow';

export interface WhereaboutsSectionProps {
  model: CampusModel | null;
  statusText: string;
  camera: MapCamera;
  isCameraAnimated: boolean;
  pins: WhereaboutsPinContent[];
  rows: WhereaboutsRowContent[];
  selectedId: string | null;
  caption: string;
  onSelect: (id: string) => void;
  onCameraChange: (camera: MapCamera) => void;
  onBackgroundTap: () => void;
}

/**
 * A profile's map tab: the map, a caption, then every sighting as a row.
 * Swift: `VStack { WhereaboutsMap; Text(caption); LazyVStack { ForEach(rows) { SightingRow } } }`.
 */
export function WhereaboutsSection({ model, statusText, camera, isCameraAnimated, pins, rows, selectedId, caption, onSelect, onCameraChange, onBackgroundTap }: WhereaboutsSectionProps) {
  return (
    <VStack spacing="none" frame={{ maxWidth: 'infinity' }}>
      <WhereaboutsMap
        model={model}
        statusText={statusText}
        camera={camera}
        isCameraAnimated={isCameraAnimated}
        pins={pins}
        selectedId={selectedId}
        onSelectPin={onSelect}
        onCameraChange={onCameraChange}
        onBackgroundTap={onBackgroundTap}
      />
      <VStack alignment="leading" frame={{ maxWidth: 'infinity' }} padding={{ horizontal: 'l', top: 'm', bottom: 'xs' }}>
        <Text style="footnote" color="secondary">
          {caption}
        </Text>
      </VStack>
      {rows.map((row) => (
        <SightingRow
          key={row.id}
          place={row.place}
          detail={row.detail}
          badge={row.badge}
          isSelected={row.id === selectedId}
          onTap={() => onSelect(row.id)}
        />
      ))}
    </VStack>
  );
}
