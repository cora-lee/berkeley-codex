import type { AssetName } from '../ui/assets';

/**
 * Where a photo comes from. Swift: `enum PhotoSource { case asset(String), remote(URL, credit: String) }`.
 * Remote photos must show their credit line (Creative Commons attribution).
 */
export type PhotoSource = { kind: 'asset'; name: AssetName } | { kind: 'remote'; url: string; credit: string };
