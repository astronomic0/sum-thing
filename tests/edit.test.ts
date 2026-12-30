import { describe, expect, it } from 'vitest';
import { EMPTY, erase, insert, redo, typed, undo } from '../src/calc/edit';

describe('editing', () => {
  it('turns typed keys into symbols and keeps the caret', () => {
    expect(typed(EMPTY, '6*sqrt', 6, false).line).toEqual({ text: '6×√', caret: 3 });
  });
  it('carries on from the last answer', () => {
    expect(typed(EMPTY, '+', 1, false).line.text).toBe('ans+');
    expect(typed(EMPTY, '-', 1, false).line.text).toBe('−');
    expect(typed(EMPTY, '-', 1, true).line.text).toBe('ans−');
  });
  it('inserts at the selection and erases whole words', () => {
    const e = insert(typed(EMPTY, '12', 2, false), '+', 1, 1, false);
    expect(e.line).toEqual({ text: '1+2', caret: 2 });
    expect(erase(typed(EMPTY, '2×ans', 5, false), 5, 5).line.text).toBe('2×');
  });
  it('undoes and redoes', () => {
    const e = typed(typed(EMPTY, '1', 1, false), '12', 2, false);
    expect(undo(e).line.text).toBe('1');
    expect(redo(undo(e)).line.text).toBe('12');
    expect(undo(EMPTY)).toBe(EMPTY);
  });
});
