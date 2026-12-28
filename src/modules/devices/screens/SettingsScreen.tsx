import {messages} from '../../../shared/i18n/index.js';
import {Box, Text} from 'ink';
import {KeyHints, type KeyHint} from '../../../shared/ui/KeyHints.js';
import {NoticeLine} from '../../../shared/ui/NoticeLine.js';
import {
  useSettingsController,
  type SettingsProps,
} from '../hooks/useSettingsController.js';
import {styles} from './SettingsScreen.styles.js';

/** Changes the settings of one device by choosing among valid values. */
export function SettingsScreen(props: SettingsProps) {
  const form = useSettingsController(props);
  const text = messages().settings;
  const {hints} = messages();
  const question =
    form.confirming === 'discard' ? text.confirmDiscard : text.confirmRestore;
  const keys: KeyHint[] = [
    ['↑↓', hints.move],
    ['←→', hints.change],
    ['l', hints.lightProfile],
    ...(form.canRestore ? [['o', hints.restore] as const] : []),
    ...(form.hasChanges ? [['Enter', hints.save] as const] : []),
    ['Esc', hints.back],
  ];

  return (
    <Box {...styles.screen}>
      <Text {...styles.title}>{text.title(props.device.name)}</Text>
      <Box {...styles.rows}>
        {form.loading && <Text dimColor>{text.reading}</Text>}
        {form.rows.map(row => (
          <Box key={row.key}>
            <Box {...styles.label}>
              <Text {...styles.rowText(row.selected)}>
                {row.selected ? '❯' : ' '} {row.label}
              </Text>
            </Box>
            <Text {...styles.rowText(row.selected)}>
              {row.selected ? `‹ ${row.value} ›` : `  ${row.value}`}
            </Text>
            {row.changed && (
              <Text {...styles.changed}>{`  ${text.changed}`}</Text>
            )}
          </Box>
        ))}
      </Box>
      <Text dimColor>{form.hint || ' '}</Text>
      {form.confirming ? (
        <Text {...styles.changed}>{question}</Text>
      ) : (
        <NoticeLine
          notice={
            form.error
              ? {tone: 'error', text: form.error}
              : form.busy
                ? {tone: 'info', text: text.saving}
                : null
          }
        />
      )}
      <KeyHints hints={keys} />
    </Box>
  );
}
