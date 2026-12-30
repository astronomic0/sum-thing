import { useEffect, useRef, useState } from 'react';
import { plain, shown } from '../calc/format';
import { copyText } from '../lib/copy';
import { sounds } from '../lib/sound';
import { usePersisted } from '../lib/usePersisted';
import { categoryOf, currentPair, isFavorite, parseConverter, pickUnit, remember, setPair, toggleFavorite, type Pair } from './model';
import { amountOf, parseQuery } from './query';
import { isStale, pairDate } from './rates';
import { CATEGORIES, convert, priced, roundMoney, unit, unitsIn } from './units';
import { useRates } from './useRates';

export function ConvertView() {
  const [state, setState] = usePersisted('convert', parseConverter);
  const [query, setQuery] = useState('');
  const [problem, setProblem] = useState('');
  const [copied, setCopied] = useState('');
  const box = useRef<HTMLInputElement>(null);

  const pair = currentPair(state);
  const money = state.category === 'Currency';
  const { rates, loading, failed, refresh } = useRates(money);
  const rated = (id: string) => priced(unit(id)!, rates?.rates[id]?.value);
  const otherSide = state.side === 'from' ? 'to' : 'from';
  const amount = amountOf(state.amount);
  const raw = amount === null ? Number.NaN : convert(amount, rated(pair[state.side]), rated(pair[otherSide]));
  // No result until there is a number and, for money, a rate.
  const result = !Number.isFinite(raw) ? null : money ? roundMoney(raw, pair[otherSide]) : raw;
  const date = money && rates ? pairDate(rates, pair.from, pair.to) : null;
  const old = money && rates !== null && date !== null && (failed || isStale(rates, date, Date.now()));
  const day = date && new Date(`${date}T00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  const rateNote = !money
    ? ''
    : day
      ? `${failed ? 'Offline. Old rates' : old ? 'Out of date. Rates' : 'Rates'} from ${day}`
      : loading
        ? 'Getting rates…'
        : rates
          ? 'No rate for this currency'
          : 'No rates yet. Connect to the internet and try again.';

  // Typing anywhere goes to the box for requests.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('.scrim')) return;
      const tag = (e.target as HTMLElement).tagName;
      if (tag !== 'INPUT' && tag !== 'SELECT' && /^[0-9a-z.\-(]$/i.test(e.key)) box.current?.focus();
    };
    addEventListener('keydown', down);
    return () => removeEventListener('keydown', down);
  }, []);

  const tap = (next: Parameters<typeof setState>[0]) => {
    setState(next);
    setCopied('');
    sounds.tap();
  };

  const submit = () => {
    const found = parseQuery(query);
    if (!found) return setProblem('Try something like “5 mi to km”');
    tap((s) => {
      // With no target named, keep the one in use, unless it is the unit just typed.
      const current = s.pairs[found.from.category];
      const to = found.to?.id ?? (current.to === found.from.id ? current.from : current.to);
      return remember({ ...setPair(s, { from: found.from.id, to }), amount: found.amount, side: 'from' });
    });
    setQuery('');
    setProblem('');
  };

  const field = (side: 'from' | 'to') => {
    const typing = state.side === side;
    const text = typing ? state.amount : result === null ? '' : shown(result);
    // Only currencies the service has a rate for, plus the one already picked.
    const units = unitsIn(state.category).filter((u) => !money || !rates || rates.rates[u.id] || u.id === pair[side]);
    return (
      <div className="measure">
        <input
          className="quantity"
          style={{ '--length': Math.max(text.length, 4) } as React.CSSProperties}
          aria-label={side === 'from' ? 'Amount to convert from' : 'Amount to convert to'}
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          maxLength={60}
          value={text}
          placeholder="0"
          onFocus={(e) => e.target.select()}
          // Editing the answer makes it the number being typed.
          onChange={(e) => setState((s) => ({ ...s, side, amount: e.target.value }))}
          onBlur={() => state.side === side && setState(remember)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        <select className="name" aria-label={side === 'from' ? 'From unit' : 'To unit'} value={pair[side]} onChange={(e) => tap((s) => remember(pickUnit(s, side, e.target.value)))}>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.id})
            </option>
          ))}
        </select>
      </div>
    );
  };

  const chips = (label: string, pairs: Pair[]) =>
    pairs.length > 0 && (
      <div className="chips" role="group" aria-label={label}>
        <span className="chips-name">{label}</span>
        {pairs.map((p) => (
          <button key={`${p.from} ${p.to}`} className="chip" onClick={() => tap((s) => setPair(s, p))} title={`${categoryOf(p)}: ${unit(p.from)!.name} to ${unit(p.to)!.name}`}>
            {p.from} → {p.to}
          </button>
        ))}
      </div>
    );

  return (
    <div className="convert">
      <div className="chips" role="group" aria-label="Kind">
        {CATEGORIES.map((category) => (
          <button key={category} className={category === state.category ? 'chip active' : 'chip'} aria-pressed={category === state.category} onClick={() => tap((s) => ({ ...s, category }))}>
            {category}
          </button>
        ))}
      </div>
      <input
        ref={box}
        className="name quick"
        aria-label="Type a conversion"
        placeholder="Type “5 mi to km” and press Enter"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setProblem('');
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit();
          if (e.key === 'Escape') {
            setQuery('');
            setProblem('');
          }
        }}
      />
      <p className="error" role="status">{problem || (amount === null && state.amount.trim() ? 'Type a number' : '')}</p>
      <div className="measures">
        {field('from')}
        <button className="chip" title="Swap the two units" onClick={() => tap((s) => remember(setPair(s, { from: currentPair(s).to, to: currentPair(s).from })))}>
          ⇅ Swap
        </button>
        {field('to')}
        <output className="sr">{result === null ? '' : `${state.amount} ${pair[state.side]} is ${shown(result)} ${pair[otherSide]}`}</output>
      </div>
      {money && (
        <p className={old || !date ? 'rates old' : 'rates'} role="status">
          {old && '⚠ '}
          {rateNote}
          {' · '}
          <button className="text" disabled={loading} onClick={() => { void refresh(); sounds.tap(); }}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </p>
      )}
      <div className="chips">
        <button className="chip" aria-pressed={isFavorite(state)} onClick={() => tap(toggleFavorite)}>
          {isFavorite(state) ? '★ Favorite' : '☆ Favorite'}
        </button>
        <button
          className="chip"
          disabled={result === null}
          onClick={() => {
            const value = plain(result!);
            copyText(value);
            setCopied(value);
            sounds.tap();
          }}
        >
          {copied && result !== null && copied === plain(result) ? 'Copied' : 'Copy result'}
        </button>
      </div>
      {chips('Favorites', state.favorites)}
      {chips('Recent', state.recents)}
    </div>
  );
}
