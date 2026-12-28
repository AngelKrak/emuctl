import {messages} from '../../../shared/i18n/index.js';

const PROBLEM = /^(?:FATAL|ERROR|PANIC)\b[\s|:]*(.+)$/gm;

/** Extracts why the emulator closed from its output. */
export function explainExit(log: string): string {
  const problems = [...log.matchAll(PROBLEM)].map(match => match[1]!.trim());
  return problems.length > 0
    ? [...new Set(problems)].join('\n')
    : messages().errors.emulatorClosed;
}
