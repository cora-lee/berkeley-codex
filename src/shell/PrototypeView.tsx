import { useState } from 'react';
import { AppStoreProvider } from '../viewmodels/AppStore';
import { RootView } from '../screens/RootView';
import { DeviceFrame } from './DeviceFrame';
import { ShellButton } from './ShellControls';

/** The clickable prototype, centered in an iPhone-sized frame. */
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
      <AppStoreProvider key={sessionKey}>
        <DeviceFrame>
          <RootView />
        </DeviceFrame>
      </AppStoreProvider>
      <ShellButton onClick={() => setSessionKey((k) => k + 1)}>RESTART PROTOTYPE</ShellButton>
    </div>
  );
}
