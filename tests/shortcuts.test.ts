import { describe, expect, it } from 'vitest';
import { shortcutName } from '../src/ui/shortcutName';

const press = (part: Partial<Parameters<typeof shortcutName>[0]>) => ({
  code: '', key: '', metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...part,
});

describe('shortcutName', () => {
  it('never takes plain typing from the calculator', () => {
    for (const desktop of [true, false]) {
      expect(shortcutName(press({ code: 'Digit1', key: '1' }), desktop)).toBeNull();
      expect(shortcutName(press({ code: 'Slash', key: '/' }), desktop)).toBeNull();
    }
  });
  it('switches screens with ⌘ on the Mac and ⌥ on the web', () => {
    expect(shortcutName(press({ code: 'Digit2', metaKey: true }), true)).toBe('screen2');
    expect(shortcutName(press({ code: 'Digit2', metaKey: true }), false)).toBeNull();
    expect(shortcutName(press({ code: 'Digit3', altKey: true }), false)).toBe('screen3');
  });
  it('opens help', () => {
    expect(shortcutName(press({ key: '/', metaKey: true }), true)).toBe('help');
  });
});

describe('editing shortcuts', () => {
  it('undoes, redoes and leaves plain letters alone', () => {
    expect(shortcutName(press({ key: 'z', metaKey: true }), true)).toBe('undo');
    expect(shortcutName(press({ key: 'Z', metaKey: true, shiftKey: true }), true)).toBe('redo');
    expect(shortcutName(press({ key: 'z' }), true)).toBeNull();
  });
});
