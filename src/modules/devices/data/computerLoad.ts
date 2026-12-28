import {cpus, loadavg} from 'node:os';
import type {ComputerLoad} from '../domain/startWarning.js';

export function readComputerLoad(): ComputerLoad {
  return {cores: cpus().length, waitingProcesses: loadavg()[0]!};
}
