import { Divider, HStack, RemoteImage, Text, VStack } from '../primitives';
import type { SiteCheckAnswer } from '../../models/SiteReport';
import { PillButton } from './PillButton';
import { RaisedSurface } from './RaisedSurface';

export interface SiteIssueCardProps {
  /** e.g. "Maintenance · 2h ago" */
  eyebrow: string;
  /** What's wrong, e.g. "Litter · Flooding", or the student's own words when they picked no problems. */
  title: string;
  /** The student's own words in quotes, when problems were picked as well; null hides it. */
  note: string | null;
  /** e.g. "Near Sproul Plaza · 120 m" */
  subtitle: string;
  /** Who sent it and where it stands, e.g. "@sproul_sam · Grounds team has it" */
  footnote: string;
  /** First photo sent with the report, if any. */
  photoUrl: string | null;
  /** This user's answer, or null before they answer. */
  answer: SiteCheckAnswer | null;
  /** Other students' answers, or a thank-you once this user has answered. */
  checksNote: string;
  onAnswer: (answer: SiteCheckAnswer) => void;
}

/**
 * Floating card over the map for a maintenance request someone sent. Asks whether the problem is still there.
 * The chosen answer is filled; tapping the other one changes it.
 * Swift: a card in `.safeAreaInset(edge: .bottom)` over the `Map`, with two buttons for the answer.
 */
export function SiteIssueCard({ eyebrow, title, note, subtitle, footnote, photoUrl, answer, checksNote, onAnswer }: SiteIssueCardProps) {
  return (
    <RaisedSurface cornerRadius="l" elevation="raised" frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing="s" padding="m" frame={{ maxWidth: 'infinity' }}>
        <HStack spacing="m" frame={{ maxWidth: 'infinity' }}>
          {photoUrl && (
            <RemoteImage url={photoUrl} frame={{ width: 'mapCardPhoto', height: 'mapCardPhoto' }} cornerRadius="m" description="Report photo" />
          )}
          <VStack alignment="leading" spacing="xxxs" frame={{ maxWidth: 'infinity' }}>
            <Text style="caption2" tracking="label" color="care" lineLimit={1}>
              {eyebrow}
            </Text>
            <Text style="headline" lineLimit={2}>
              {title}
            </Text>
            {note && (
              <Text style="footnote" lineLimit={2}>
                {note}
              </Text>
            )}
            <Text style="footnote" color="secondary" lineLimit={1}>
              {subtitle}
            </Text>
            <Text style="footnote" color="secondary" lineLimit={1}>
              {footnote}
            </Text>
          </VStack>
        </HStack>
        <Divider />
        <Text style="subheadline" weight="semibold">
          Is it still there?
        </Text>
        {/* NATIVE: haptic — .sensoryFeedback(.selection, trigger: answer) — see NATIVE_TODO.md */}
        <HStack spacing="s" frame={{ maxWidth: 'infinity' }}>
          <PillButton
            title="Yes"
            variant={answer === 'stillThere' ? 'primary' : 'secondary'}
            fullWidth
            onTap={() => onAnswer('stillThere')}
          />
          <PillButton
            title="No, it's gone"
            variant={answer === 'gone' ? 'primary' : 'secondary'}
            fullWidth
            onTap={() => onAnswer('gone')}
          />
        </HStack>
        <Text style="caption2" color="secondary">
          {checksNote}
        </Text>
      </VStack>
    </RaisedSurface>
  );
}
