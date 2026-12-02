import { useState } from 'react';
import { motion } from 'framer-motion';
import { spring } from '../motion';
import { colorVar } from '../theme';
import { resolveModifiers, tapProps, useAxis, type ViewModifiers } from './modifiers';

export interface RemoteImageProps extends ViewModifiers {
  url: string;
  /** `.aspectRatio(contentMode:)` */
  contentMode?: 'fit' | 'fill';
  /** Read by VoiceOver; empty for decorative photos. */
  description?: string;
  /** `.aspectRatio(_:contentMode:)` on the frame: width / height. Takes the full proposed width. */
  aspectRatio?: number;
}

/**
 * A photo loaded from the network. Swift: `AsyncImage(url:) { $0.resizable().aspectRatio(contentMode:) } placeholder: { … }`.
 * Fills the frame it is given; shows the secondary background while loading or if the photo fails.
 */
export function RemoteImage({ url, contentMode = 'fill', description = '', aspectRatio, ...modifiers }: RemoteImageProps) {
  const parentAxis = useAxis();
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  return (
    <div
      {...tapProps(modifiers)}
      style={{
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: colorVar('secondaryBackground'),
        flexShrink: 0,
        ...(aspectRatio ? { width: '100%', aspectRatio: String(aspectRatio) } : {}),
        ...resolveModifiers(modifiers, parentAxis),
      }}
    >
      {state !== 'failed' && (
        <motion.img
          src={url}
          alt={description}
          loading="lazy"
          decoding="async"
          draggable={false}
          referrerPolicy="no-referrer"
          onLoad={() => setState('loaded')}
          onError={() => setState('failed')}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            objectFit: contentMode === 'fit' ? 'contain' : 'cover',
          }}
          initial={false}
          animate={{ opacity: state === 'loaded' ? 1 : 0, scale: state === 'loaded' ? 1 : 1.04 }}
          transition={spring('reveal')}
        />
      )}
    </div>
  );
}
