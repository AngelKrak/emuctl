import {useInput} from 'ink';
import {useEffect, useMemo, useState} from 'react';
import {messages} from '../../../shared/i18n/index.js';
import type {Notice} from '../../../shared/ui/NoticeLine.js';
import {useMouseClicks} from '../../../shared/ui/useMouseClicks.js';
import {openRemoteConnection} from '../data/remoteConnection.js';
import {toTypeableText} from '../domain/inputCommand.js';
import {
  buttonForKey,
  KEY_CODES,
  type RemoteButton,
} from '../domain/remoteButton.js';
import {useButtonAreas} from './useButtonAreas.js';

const HIGHLIGHT_MS = 180;

export type TvRemoteProps = {
  name: string;
  serial: string;
  onClose: () => void;
};

/** State, keyboard and mouse of the remote of one television. */
export function useTvRemoteController({name, serial, onClose}: TvRemoteProps) {
  // A new object on each press, so that repeating a button lights it again.
  const [press, setPress] = useState<{button: RemoteButton} | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const {register, buttonAt} = useButtonAreas();

  const send = useMemo(
    () =>
      openRemoteConnection(serial, () => {
        setNotice({tone: 'error', text: messages().remote.unreachable(name)});
      }),
    [serial, name],
  );

  useEffect(() => {
    const timer = setTimeout(() => setPress(null), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [press]);

  const pressButton = (button: RemoteButton | null) => {
    if (button) {
      setNotice(null);
      setPress({button});
      send({keyCode: KEY_CODES[button]});
    }
  };

  useInput((input, key) => {
    if (draft !== null) {
      if (key.escape) {
        setDraft(null);
      } else if (key.return) {
        if (draft) {
          send({text: draft});
          setNotice({tone: 'success', text: messages().remote.sent(draft)});
        }
        setDraft(null);
      } else if (key.backspace || key.delete) {
        setDraft(current => current && current.slice(0, -1));
      } else if (!key.ctrl && !key.meta && !key.tab) {
        setDraft(current => (current ?? '') + toTypeableText(input));
      }
    } else if (key.escape || input === 'q') {
      onClose();
    } else if (input === 't') {
      setNotice(null);
      setDraft('');
    } else {
      pressButton(buttonForKey(input, key));
    }
  });

  useMouseClicks(click => pressButton(buttonAt(click)));

  return {pressed: press?.button ?? null, draft, notice, register};
}
