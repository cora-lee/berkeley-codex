import { useState } from 'react';
import { isValidEmail, normalizeEmail, type WaitlistStatus } from '../logic/waitlist';

/**
 * Where sign-ups are POSTed as JSON `{ email }`. Null keeps them in this browser only.
 * TODO: point this at the real waitlist (a form service or our own endpoint) before sharing the page.
 */
const WAITLIST_ENDPOINT: string | null = null;
const LOCAL_KEY = 'fawn.waitlist';
const DEMO_HASH = '#/ui';

async function submit(email: string): Promise<void> {
  if (WAITLIST_ENDPOINT) {
    const response = await fetch(WAITLIST_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) throw new Error(`waitlist ${response.status}`);
    return;
  }
  const saved: string[] = JSON.parse(window.localStorage.getItem(LOCAL_KEY) ?? '[]');
  if (!saved.includes(email)) window.localStorage.setItem(LOCAL_KEY, JSON.stringify([...saved, email]));
}

/** Web landing page: join the waitlist by email, or open the demo. */
export function useLandingViewModel() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<WaitlistStatus>('idle');

  const canSubmit = isValidEmail(email) && status !== 'submitting';

  return {
    state: {
      email,
      status,
      canSubmit,
      isJoined: status === 'joined',
      isSubmitting: status === 'submitting',
      didFail: status === 'failed',
    },
    actions: {
      setEmail: (text: string) => {
        setEmail(text);
        if (status === 'failed') setStatus('idle');
      },
      joinWaitlist: async () => {
        if (!canSubmit) return;
        setStatus('submitting');
        try {
          await submit(normalizeEmail(email));
          setStatus('joined');
        } catch {
          setStatus('failed');
        }
      },
      openDemo: () => window.location.assign(DEMO_HASH),
    },
  };
}
