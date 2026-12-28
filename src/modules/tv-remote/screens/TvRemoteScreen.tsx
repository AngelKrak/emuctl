import {Box, Text} from 'ink';
import {messages} from '../../../shared/i18n/index.js';
import {KeyHints, type KeyHint} from '../../../shared/ui/KeyHints.js';
import {NoticeLine} from '../../../shared/ui/NoticeLine.js';
import {RemoteControl} from '../components/RemoteControl.js';
import {
  useTvRemoteController,
  type TvRemoteProps,
} from '../hooks/useTvRemoteController.js';
import {styles} from './TvRemoteScreen.styles.js';

/** A remote control for a running Android TV. */
export function TvRemoteScreen(props: TvRemoteProps) {
  const {pressed, draft, notice, register} = useTvRemoteController(props);
  const {remote, hints} = messages();
  const keys: KeyHint[] = [
    ['↑↓←→', hints.move],
    ['Enter', remote.ok],
    ['⌫', remote.back],
    ['h', remote.home],
    [remote.spaceKey, remote.playPause],
    ['+ -', remote.volume],
    ['m', remote.mute],
    ['p', remote.power],
    ['t', remote.typeText],
    ['Esc', hints.back],
  ];

  return (
    <Box {...styles.screen}>
      <Text {...styles.title}>{remote.title(props.name)}</Text>
      <Box {...styles.content}>
        <RemoteControl pressed={pressed} register={register} />
        <Box {...styles.keys}>
          {keys.map(([key, action]) => (
            <Box key={key} {...styles.keyRow}>
              <Box {...styles.key}>
                <Text {...styles.keyText}>{key}</Text>
              </Box>
              <Text>{action}</Text>
            </Box>
          ))}
          <Box {...styles.mouse}>
            <Text dimColor>{remote.mouse}</Text>
          </Box>
        </Box>
      </Box>
      {draft === null ? (
        <NoticeLine notice={notice} />
      ) : (
        <>
          <Text>
            {remote.text} <Text bold>{draft}</Text>
            <Text inverse> </Text>
          </Text>
          <KeyHints
            hints={[
              ['Enter', remote.send],
              ['Esc', remote.cancel],
            ]}
          />
        </>
      )}
    </Box>
  );
}
