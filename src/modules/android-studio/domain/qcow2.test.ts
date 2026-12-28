import {expect, test} from 'vitest';
import {readBackingFile} from './qcow2.js';

function disk(backing: string): Buffer {
  const header = Buffer.alloc(200);
  header.write('QFI\u00FB', 'latin1');
  if (backing) {
    header.writeBigUInt64BE(104n, 8);
    header.writeUInt32BE(backing.length, 16);
    header.write(backing, 104);
  }
  return header;
}

test('reads the file that a disk is based on', () => {
  expect(readBackingFile(disk('userdata-qemu.img'))).toBe('userdata-qemu.img');
  expect(readBackingFile(disk(''))).toBeNull();
  expect(readBackingFile(Buffer.from('raw'))).toBeNull();
});
