export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A saved window position is used only if it is sane and still on a connected screen. */
export function usableBounds(saved: unknown, screens: Bounds[]): Bounds | null {
  const b = saved as Bounds | null;
  if (!b || ![b.x, b.y, b.width, b.height].every(Number.isFinite) || b.width < 300 || b.height < 300) return null;
  const reachable = screens.some((s) => {
    const across = Math.min(b.x + b.width, s.x + s.width) - Math.max(b.x, s.x);
    // The top edge must be on screen, or the window cannot be dragged.
    return across >= 100 && b.y >= s.y && b.y < s.y + s.height - 50;
  });
  return reachable ? { x: b.x, y: b.y, width: b.width, height: b.height } : null;
}

/** Under the menu bar icon, or at the top middle without one; always fully on screen. */
export function popoverAt(size: { width: number; height: number }, area: Bounds, icon?: Bounds): Bounds {
  const middle = icon ? icon.x + icon.width / 2 : area.x + area.width / 2;
  const x = Math.round(Math.min(Math.max(middle - size.width / 2, area.x + 8), area.x + area.width - size.width - 8));
  return { x, y: area.y + 6, ...size };
}
