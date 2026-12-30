type Press = Pick<KeyboardEvent, 'code' | 'key' | 'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey'>;

/**
 * Names the app shortcut being pressed: "screen1" to "screen3" or "help".
 * Screens are ⌘1–3 in the Mac app and ⌥1–3 on the web, where browsers keep ⌘/Ctrl + number.
 */
export function shortcutName(e: Press, desktop: boolean): string | null {
  const command = e.metaKey || e.ctrlKey;
  // The physical key, because ⌥1 types a different character on a Mac.
  const digit = /^Digit([1-3])$/.exec(e.code)?.[1];
  const screenModifier = desktop ? command && !e.altKey : e.altKey && !command;
  if (digit && screenModifier && !e.shiftKey) return `screen${digit}`;
  if (e.key === '/' && command && !e.altKey) return 'help';
  return null;
}
