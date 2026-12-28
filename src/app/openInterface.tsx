import {render} from 'ink';
import {App} from './App.js';
import {providers} from './providers.js';

/** Shows the menu and resolves when the user leaves it. */
export async function openInterface(): Promise<void> {
  const {waitUntilExit} = render(<App providers={providers} />, {
    alternateScreen: true,
  });
  await waitUntilExit();
}
