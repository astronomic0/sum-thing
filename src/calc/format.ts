/** A rounded result as plain text, which the calculator can read back. */
export function plain(n: number): string {
  const size = Math.abs(n);
  if (size === 0 || (size >= 1e-9 && size < 1e15)) return n.toLocaleString('en-US', { useGrouping: false, maximumSignificantDigits: 12 });
  // A capital E, so it is not read as the number e.
  return n.toExponential().replace('e+', 'E').replace('e', 'E');
}

/** The same number for showing: thousands separators and a true minus sign. */
export function shown(n: number): string {
  const [whole = '', fraction] = plain(n).split('.');
  const grouped = whole.includes('E') ? whole : whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (fraction === undefined ? grouped : `${grouped}.${fraction}`).replaceAll('-', '−');
}
