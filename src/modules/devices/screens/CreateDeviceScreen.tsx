import {Box, Text} from 'ink';
import {messages} from '../../../shared/i18n/index.js';
import {KeyHints, type KeyHint} from '../../../shared/ui/KeyHints.js';
import {NoticeLine} from '../../../shared/ui/NoticeLine.js';
import {
  useCreateDeviceController,
  type CreateDeviceProps,
} from '../hooks/useCreateDeviceController.js';
import {styles} from './CreateDeviceScreen.styles.js';

function TextField({label, value}: {label: string; value: string}) {
  return (
    <Text>
      {label} <Text bold>{value}</Text>
      <Text inverse> </Text>
    </Text>
  );
}

/** Guides the creation of a device, one question at a time. */
export function CreateDeviceScreen(props: CreateDeviceProps) {
  const form = useCreateDeviceController(props);
  const {create: text, hints} = messages();
  const choosing = form.step !== 'name';
  const keys: KeyHint[] = [
    ...(choosing ? [['↑↓', hints.move] as const] : []),
    ['Enter', choosing ? hints.choose : hints.create],
    ['Esc', hints.back],
  ];

  return (
    <Box {...styles.screen}>
      <Text {...styles.title}>{text.title}</Text>
      <Box {...styles.steps}>
        {form.system && (
          <Text>
            <Text dimColor>{text.system}</Text> {form.system}
          </Text>
        )}
        {form.model && (
          <Text>
            <Text dimColor>{text.model}</Text> {form.model}
          </Text>
        )}
        {choosing ? (
          <TextField label={text.search[form.step]} value={form.search} />
        ) : (
          <TextField label={text.name} value={form.name} />
        )}
      </Box>
      {choosing && (
        <Box {...styles.options}>
          {form.options.map((label, index) => (
            <Text
              key={label}
              wrap="truncate"
              {...styles.option(index === form.selectedOption)}
            >
              {index === form.selectedOption ? '❯' : ' '} {label}
            </Text>
          ))}
          {form.options.length === 0 && (
            <Text dimColor>{form.loading ? text.loading : text.empty}</Text>
          )}
        </Box>
      )}
      <NoticeLine notice={form.notice} />
      {!form.creating && <KeyHints hints={keys} />}
    </Box>
  );
}
