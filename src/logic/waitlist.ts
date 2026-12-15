/** Waitlist sign-up rules for the web landing page. Pure TS: no DOM, no React. */

export type WaitlistStatus = 'idle' | 'submitting' | 'joined' | 'failed';

/** Loose on purpose: catches typos like a missing "@" or domain, and leaves the rest to the confirmation email. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export const isValidEmail = (email: string): boolean => EMAIL_PATTERN.test(normalizeEmail(email));
