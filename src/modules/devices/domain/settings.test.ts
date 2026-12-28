import {expect, test} from 'vitest';
import {changedValues, shiftOption, type Setting} from './settings.js';

const memory: Setting = {
  key: 'memory',
  label: 'Memory',
  hint: '',
  value: '2048',
  options: ['2048', '4096', '8192'].map(value => ({value, label: value})),
};

test('goes around the options', () => {
  expect(shiftOption(memory, '2048', 1)).toBe('4096');
  expect(shiftOption(memory, '8192', 1)).toBe('2048');
  expect(shiftOption(memory, '2048', -1)).toBe('8192');
});

test('only reports real changes', () => {
  expect(changedValues([memory], {})).toEqual({});
  expect(changedValues([memory], {memory: '2048'})).toEqual({});
  expect(changedValues([memory], {memory: '4096'})).toEqual({memory: '4096'});
});
