import { describe, expect, it } from 'vitest';
import { parseSettings } from '../src/lib/settings';
import { readQuickOptions } from '../src/shared/quick';

describe('menu bar options', () => {
  it('accepts only the listed keys', () => {
    expect(readQuickOptions({ menuBar: true, hotkey: 'Control+Alt+C' })).toEqual({ menuBar: true, hotkey: 'Control+Alt+C' });
    expect(readQuickOptions({ menuBar: true, hotkey: 'Command+Q' })).toBeNull();
    expect(readQuickOptions(null)).toBeNull();
    expect(parseSettings(JSON.stringify({ hotkey: 'Command+Q', menuBar: 'no' }))).toMatchObject({ hotkey: 'Control+Alt+C', menuBar: true });
    expect(parseSettings(JSON.stringify({ hotkey: '' })).hotkey).toBe('');
  });
});
