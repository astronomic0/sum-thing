import { describe, expect, it } from 'vitest';
import { BUILT_IN, contrast } from '../src/theme/themes';

/** The colour seen when text is drawn faded over the background. */
const faded = (ink: string, bg: string, amount: number) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(ink.slice(i, i + 2), 16) * amount + parseInt(bg.slice(i, i + 2), 16) * (1 - amount)).toString(16).padStart(2, '0')).join('')}`;

describe('built-in themes', () => {
  // 0.72 is the faintest text in app.css; 4.5 is the WCAG AA minimum.
  it.each(BUILT_IN)('$name keeps faded text readable', ({ ink, bg }) => {
    expect(contrast(faded(ink, bg, 0.72), bg)).toBeGreaterThanOrEqual(4.5);
  });
});
