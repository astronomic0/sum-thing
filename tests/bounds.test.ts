import { describe, expect, it } from 'vitest';
import { usableBounds } from '../apps/desktop/bounds';

const screen = { x: 0, y: 0, width: 1440, height: 900 };

describe('usableBounds', () => {
  it('keeps a window that is on screen and drops one that is not', () => {
    const b = { x: 100, y: 100, width: 800, height: 600 };
    expect(usableBounds(b, [screen])).toEqual(b);
    expect(usableBounds({ ...b, x: 5000 }, [screen])).toBeNull();
    expect(usableBounds('junk', [screen])).toBeNull();
  });
});
