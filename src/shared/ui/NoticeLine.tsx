import {Text} from 'ink';
import {toneStyles} from './NoticeLine.styles.js';

export type Notice = {tone: keyof typeof toneStyles; text: string};

/** The outcome of the last action. */
export function NoticeLine({notice}: {notice: Notice | null}) {
  return notice ? (
    <Text {...toneStyles[notice.tone]}>{notice.text}</Text>
  ) : (
    <Text> </Text>
  );
}
