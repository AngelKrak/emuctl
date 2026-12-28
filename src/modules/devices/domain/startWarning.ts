/** What the computer is doing before starting one more device. */
export type ComputerLoad = {
  cores: number;
  /** Processes that want a core, averaged over the last minute. */
  waitingProcesses: number;
};

export type StartWarning = 'too-many-devices' | 'busy';

/** A device uses about three cores while it boots and keeps one busy later. */
const CORES_PER_DEVICE = 4;
const BUSY_FACTOR = 3;

/** Tells why starting one more device would be slow, or `null` if it is fine. */
export function startWarning(
  runningDevices: number,
  {cores, waitingProcesses}: ComputerLoad,
): StartWarning | null {
  const comfortable = Math.max(1, Math.floor(cores / CORES_PER_DEVICE));
  if (runningDevices >= comfortable) {
    return 'too-many-devices';
  }
  return waitingProcesses > cores * BUSY_FACTOR ? 'busy' : null;
}
