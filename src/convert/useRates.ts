import { useCallback, useEffect, useRef, useState } from 'react';
import { parseRates, RATES_URL, readRates, type Rates } from './rates';

const KEY = 'sumthing.rates';
const FRESH = 6 * 60 * 60 * 1000;

function cached(): Rates | null {
  try {
    return parseRates(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return null;
  }
}

/** Rates are only asked for while the currency converter is on screen. */
export function useRates(active: boolean) {
  const [rates, setRates] = useState(cached);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const latest = useRef(rates);
  latest.current = rates;
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    try {
      const response = await fetch(RATES_URL, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(15_000) });
      const next = response.ok ? readRates(await response.json(), Date.now()) : null;
      if (!next) throw new Error('No rates');
      setRates(next);
      setFailed(false);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Storage may be blocked; the rates still work for now.
      }
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!active) return;
    const check = () => {
      if (!latest.current || Date.now() - latest.current.at > FRESH) void refresh();
    };
    const offline = () => setFailed(true);
    check();
    addEventListener('online', refresh);
    addEventListener('offline', offline);
    const timer = setInterval(check, 60 * 60 * 1000);
    return () => {
      removeEventListener('online', refresh);
      removeEventListener('offline', offline);
      clearInterval(timer);
    };
  }, [active, refresh]);

  return { rates, loading, failed: failed || !navigator.onLine, refresh };
}
