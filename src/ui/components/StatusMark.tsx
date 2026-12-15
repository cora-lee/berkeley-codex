import { Image, Text, ZStack } from '../primitives';
import type { ColorToken } from '../tokens';

/** Swift: `enum StatusMarkSymbol { case check, exclamation, info }` */
export type StatusMarkSymbol = 'check' | 'exclamation' | 'info';

export interface StatusMarkProps {
  symbol: StatusMarkSymbol;
  /** The circle's fill; the symbol is drawn in paper on top. */
  tint: ColorToken;
}

/**
 * A status at a glance: a drawn circle in the status colour with a check, "!" or "i" in paper.
 * Swift: `ZStack { DrawnCircle().fill(tint); Image("iconCheck") or Text("!") }.frame(width: 24, height: 24)`.
 */
export function StatusMark({ symbol, tint }: StatusMarkProps) {
  return (
    <ZStack frame={{ width: 'iconXLarge', height: 'iconXLarge' }} background={tint} drawn cornerRadius="full">
      {symbol === 'check' ? (
        <Image name="iconCheck" foreground="onAccent" />
      ) : (
        <Text style="headline" color="onAccent">
          {symbol === 'exclamation' ? '!' : 'i'}
        </Text>
      )}
    </ZStack>
  );
}
