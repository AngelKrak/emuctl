import {expect, test} from 'vitest';
import {runCommand} from './runCommand.js';

const node = process.execPath;

test('passes arguments literally, without a shell', async () => {
  const script = 'process.stdout.write(process.argv[1])';
  expect(await runCommand(node, ['-e', script, '$HOME; "x"'])).toBe(
    '$HOME; "x"',
  );
});

test('reports the exit code and what the command printed', async () => {
  const script =
    'console.log("out"); console.error("no license"); process.exitCode = 14';
  await expect(runCommand(node, ['-e', script])).rejects.toMatchObject({
    exitCode: 14,
    stdout: 'out\n',
    message: expect.stringContaining('no license'),
  });
});

test('rejects when the executable does not exist', async () => {
  await expect(runCommand('/missing/tool', [])).rejects.toMatchObject({
    name: 'CommandError',
    exitCode: null,
  });
});

test('stops a command that takes too long', async () => {
  const script = 'setInterval(() => {}, 1000)';
  await expect(runCommand(node, ['-e', script], 200)).rejects.toThrow(
    'timed out',
  );
});
