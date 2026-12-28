import {cpus, totalmem} from 'node:os';
import type {Host} from '../domain/avdSettings.js';

/** Reads what this computer has to share with an emulator. */
export function readHost(): Host {
  return {
    cores: cpus().length,
    memoryMb: Math.floor(totalmem() / 1024 ** 2),
  };
}
