import { describe, expect, it } from 'vitest';
import { popoverAt, usableBounds } from '../apps/desktop/bounds';

const screen = { x: 0, y: 0, width: 1440, height: 900 };

describe('usableBounds', () => {
  it('keeps a window that is on screen and drops one that is not', () => {
    const b = { x: 100, y: 100, width: 800, height: 600 };
    expect(usableBounds(b, [screen])).toEqual(b);
    expect(usableBounds({ ...b, x: 5000 }, [screen])).toBeNull();
    expect(usableBounds('junk', [screen])).toBeNull();
  });
});

describe('popoverAt', () => {
  const size = { width: 360, height: 210 };
  it('sits under the icon and stays on screen', () => {
    expect(popoverAt(size, screen, { x: 700, y: 0, width: 20, height: 24 })).toEqual({ x: 530, y: 6, ...size });
    expect(popoverAt(size, screen, { x: 1430, y: 0, width: 20, height: 24 }).x).toBe(1072);
    expect(popoverAt(size, screen).x).toBe(540);
  });
});
