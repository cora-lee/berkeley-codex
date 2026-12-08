import { useState } from 'react';
import { AppStoreProvider } from '../viewmodels/AppStore';
import { RootView } from '../screens/RootView';
import { metrics } from '../ui/tokens';
import { DeviceFrame } from './DeviceFrame';
import { PresenterPanel } from './PresenterPanel';
import { ShellButton } from './ShellControls';

/** The clickable prototype, centered in an iPhone-sized frame, with the presenter panel beside it. */
export function PrototypeView() {
  const [sessionKey, setSessionKey] = useState(0);
  // On a phone the prototype runs full screen like the real app, with no dev chrome around it.
  const isPhone = window.innerWidth <= 500;
  if (isPhone) {
    return (
      <AppStoreProvider>
        <DeviceFrame>
          <RootView />
        </DeviceFrame>
      </AppStoreProvider>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '0 16px 24px' }}>
      {/* The panel shares the prototype's store, so restarting resets both. */}
      <AppStoreProvider key={sessionKey}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start', gap: 24 }}>
          <DeviceFrame>
            <RootView />
          </DeviceFrame>
          <div style={{ width: metrics.presenterPanelWidth }}>
            <PresenterPanel />
          </div>
        </div>
      </AppStoreProvider>
      <ShellButton onClick={() => setSessionKey((k) => k + 1)}>RESTART PROTOTYPE</ShellButton>
    </div>
  );
}
