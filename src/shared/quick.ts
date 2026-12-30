// The menu bar calculator, as both the page and the Mac shell see it.

/** A fixed list, so a saved or imported value can't claim an arbitrary key. */
export const HOTKEYS = [
  { keys: 'Control+Alt+C', label: '⌃⌥C' },
  { keys: 'Control+Alt+Space', label: '⌃⌥Space' },
  { keys: 'Command+Shift+Space', label: '⌘⇧Space' },
  { keys: '', label: 'Off' },
] as const;

export type Hotkey = (typeof HOTKEYS)[number]['keys'];

export interface QuickOptions {
  menuBar: boolean;
  hotkey: Hotkey;
}

export function readQuickOptions(raw: unknown): QuickOptions | null {
  const o = raw as Partial<QuickOptions> | null;
  const hotkey = HOTKEYS.find((h) => h.keys === o?.hotkey);
  return typeof o?.menuBar === 'boolean' && hotkey ? { menuBar: o.menuBar, hotkey: hotkey.keys } : null;
}
