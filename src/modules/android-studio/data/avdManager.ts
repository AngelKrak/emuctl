import {readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {fileExists} from '../../../shared/fileExists.js';
import {messages} from '../../../shared/i18n/index.js';
import {CommandError, runCommand} from '../../../shared/runCommand.js';

const TIMEOUT_MS = 120_000;
const STUDIO_JAVA =
  '/Applications/Android Studio.app/Contents/jbr/Contents/Home';

async function findAvdManager(sdk: string): Promise<string> {
  const tools = join(sdk, 'cmdline-tools');
  const versions = await readdir(tools).catch((): string[] => []);
  for (const version of ['latest', ...versions]) {
    const executable = join(tools, version, 'bin', 'avdmanager');
    if (await fileExists(executable)) {
      return executable;
    }
  }
  throw new Error(messages().errors.noAvdManager);
}

/** `avdmanager` needs Java: the one in Android Studio saves installing it. */
async function environment(sdk: string): Promise<NodeJS.ProcessEnv> {
  const useStudio = !process.env.JAVA_HOME && (await fileExists(STUDIO_JAVA));
  return {
    ...process.env,
    ANDROID_HOME: sdk,
    ...(useStudio && {JAVA_HOME: STUDIO_JAVA}),
  };
}

async function runAvdManager(sdk: string, args: string[]): Promise<string> {
  const executable = await findAvdManager(sdk);
  try {
    const env = await environment(sdk);
    return await runCommand(executable, args, TIMEOUT_MS, env);
  } catch (error) {
    // Its progress bar comes before the reason.
    const reason = /Error: (.+)/.exec((error as Error).message)?.[1];
    throw error instanceof CommandError && reason ? new Error(reason) : error;
  }
}

/** Returns the hardware profiles as text. */
export function readHardwareProfiles(sdk: string): Promise<string> {
  return runAvdManager(sdk, ['list', 'device']);
}

/** Deletes an AVD with its data. */
export async function deleteAvd(sdk: string, id: string): Promise<void> {
  await runAvdManager(sdk, ['delete', 'avd', '--name', id]);
}

/** Creates an AVD. Fails if there is one with the same id. */
export async function createAvd(
  sdk: string,
  avd: {id: string; systemImage: string; profile: string},
): Promise<void> {
  const {id, systemImage, profile} = avd;
  await runAvdManager(sdk, [
    ...['create', 'avd', '--name', id],
    ...['--package', systemImage, '--device', profile],
  ]);
}
