import {adbShell} from '../../../shared/android/adbShell.js';
import {inputCommand, type RemoteAction} from '../domain/inputCommand.js';

/** Holding a key sends more than the device can handle: the rest is dropped. */
const MAX_WAITING = 6;

/**
 * Opens a queue of actions for a device. What arrives while the device is busy
 * goes together in the next command.
 */
export function openRemoteConnection(
  serial: string,
  onError: (error: Error) => void,
): (action: RemoteAction) => void {
  let waiting: RemoteAction[] = [];
  let sending = false;

  const sendWaiting = async () => {
    sending = true;
    try {
      while (waiting.length > 0) {
        const actions = waiting;
        waiting = [];
        await adbShell(serial, inputCommand(actions));
      }
    } catch (error) {
      waiting = [];
      onError(error as Error);
    } finally {
      sending = false;
    }
  };

  return action => {
    if ('text' in action || waiting.length < MAX_WAITING) {
      waiting.push(action);
    }
    if (!sending) {
      void sendWaiting();
    }
  };
}
