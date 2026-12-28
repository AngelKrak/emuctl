const MAGIC = 'QFI\u00FB';
const BACKING_OFFSET = 8;
const BACKING_SIZE = 16;
const MIN_HEADER = 20;

/**
 * Reads from the start of a qcow2 disk the file that it is based on, or `null`
 * if it does not need another one.
 */
export function readBackingFile(header: Buffer): string | null {
  if (
    header.length < MIN_HEADER ||
    header.toString('latin1', 0, MAGIC.length) !== MAGIC
  ) {
    return null;
  }
  const offset = Number(header.readBigUInt64BE(BACKING_OFFSET));
  const size = header.readUInt32BE(BACKING_SIZE);
  return offset > 0 ? header.toString('utf8', offset, offset + size) : null;
}
