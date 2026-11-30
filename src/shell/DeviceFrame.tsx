import { useEffect, useState, type ReactNode } from 'react';
import { metrics, radii } from '../ui/tokens';
import { colorVar } from '../ui/theme';
import { StatusBar } from '../ui/components/StatusBar';
import { HomeIndicator } from '../ui/components/HomeIndicator';

const FULL_BLEED_MAX_WIDTH = 500;
const CHROME_HEIGHT = 120;

function useViewport() {
  const read = () => ({ width: window.innerWidth, height: window.innerHeight });
  const [viewport, setViewport] = useState(read);
  useEffect(() => {
    const onResize = () => setViewport(read());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return viewport;
}

/**
 * Dev chrome, not part of the app: an iPhone-sized frame (393×852) scaled to fit the window.
 * On a real phone (narrow viewport) it goes full-bleed so the prototype can be tested in mobile Safari.
 */
export function DeviceFrame({ children }: { children: ReactNode }) {
  const viewport = useViewport();
  const isFullBleed = viewport.width <= FULL_BLEED_MAX_WIDTH;
  const scale = Math.min(1, (viewport.height - CHROME_HEIGHT) / metrics.deviceHeight);

  const screen = (
    <div
      style={{
        position: 'relative',
        width: isFullBleed ? '100vw' : metrics.deviceWidth,
        height: isFullBleed ? '100dvh' : metrics.deviceHeight,
        borderRadius: isFullBleed ? 0 : radii.device,
        outline: isFullBleed ? 'none' : `1px solid ${colorVar('primary')}`,
        overflow: 'hidden',
        backgroundColor: colorVar('background'),
        display: 'flex',
        flexDirection: 'column',
        isolation: 'isolate',
        // On a real phone the OS draws the status bar and home indicator; reserve its actual safe areas instead.
        ['--safe-area-top' as string]: isFullBleed ? 'max(env(safe-area-inset-top), 16px)' : `${metrics.safeAreaTop}px`,
        ['--safe-area-bottom' as string]: isFullBleed ? 'env(safe-area-inset-bottom)' : `${metrics.safeAreaBottom}px`,
      }}
    >
      {children}
      {!isFullBleed && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20, pointerEvents: 'none' }}>
          <StatusBar />
        </div>
      )}
      {!isFullBleed && (
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 20,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <HomeIndicator />
        </div>
      )}
    </div>
  );

  if (isFullBleed) return screen;

  return (
    <div
      style={{
        width: metrics.deviceWidth * scale,
        height: metrics.deviceHeight * scale,
        flexShrink: 0,
      }}
    >
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>{screen}</div>
    </div>
  );
}
