type Press = Pick<KeyboardEvent, 'code' | 'key' | 'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey'>;

/**
 * Names the app shortcut being pressed: "screen1" to "screen3", "help", "style", "history", "theme",
 * "sound", "undo" or "redo".
 * Screens are ⌘1–3 in the Mac app and ⌥1–3 on the web, where browsers keep ⌘/Ctrl + number.
 */
export function shortcutName(e: Press, desktop: boolean): string | null {
  const command = e.metaKey || e.ctrlKey;
  // The physical key, because ⌥1 types a different character on a Mac.
  const digit = /^Digit([1-3])$/.exec(e.code)?.[1];
  const screenModifier = desktop ? command && !e.altKey : e.altKey && !command;
  if (digit && screenModifier && !e.shiftKey) return `screen${digit}`;
  if (e.key === '/' && command && !e.altKey) return 'help';
  if (e.key === ',' && command && !e.altKey) return 'style';
  if (command && !e.altKey) {
    const key = e.key.toLowerCase();
    if (key === 'k' && !e.shiftKey) return 'history';
    if (key === 'z') return e.shiftKey ? 'redo' : 'undo';
    if (key === 'y' && !e.shiftKey) return 'redo';
    if (key === 'l' && e.shiftKey) return 'theme';
    if (key === 'e' && e.shiftKey) return 'sound';
  }
  return null;
}
