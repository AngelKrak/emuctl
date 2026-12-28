import {beforeEach, expect, test, vi} from 'vitest';
import {adbShell} from '../../../shared/android/adbShell.js';
import {openRemoteConnection} from './remoteConnection.js';

vi.mock('../../../shared/android/adbShell.js', () => ({adbShell: vi.fn()}));

const shell = vi.mocked(adbShell);

beforeEach(() => {
  shell.mockReset().mockResolvedValue('');
});

test('sends together, and up to a limit, what arrives while busy', async () => {
  const send = openRemoteConnection('emulator-5554', vi.fn());
  for (let press = 0; press < 30; press += 1) {
    send({keyCode: 20});
  }
  await vi.waitFor(() => expect(shell).toHaveBeenCalledTimes(2));
  expect(shell.mock.calls.map(([, command]) => command)).toEqual([
    'input keyevent 20',
    'input keyevent 20 20 20 20 20 20',
  ]);
});

test('reports a failure and keeps working', async () => {
  const onError = vi.fn();
  shell.mockRejectedValueOnce(new Error('offline'));
  const send = openRemoteConnection('emulator-5554', onError);
  send({keyCode: 3});
  await vi.waitFor(() => expect(onError).toHaveBeenCalledOnce());
  send({keyCode: 4});
  expect(shell).toHaveBeenLastCalledWith('emulator-5554', 'input keyevent 4');
});
