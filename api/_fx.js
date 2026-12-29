// To chanj yo (1 USD = ?). Yo chanje yon fwa pa jou, epi yo rete nan settings._fx. Se yon estimasyon: pèman yo toujou an USD.
import { db, dbReady } from './_db.js';
const LIST = ['CAD', 'HTG', 'DOP', 'BRL', 'CLP', 'MXN', 'EUR', 'GBP', 'COP', 'PEN', 'ARS', 'PAB', 'CRC', 'GTQ', 'HNL', 'JMD', 'BSD', 'TTD', 'BBD', 'XCD', 'CUP', 'UYU', 'PYG', 'BOB', 'CHF', 'AUD', 'JPY', 'CNY', 'INR', 'NGN', 'GHS', 'KES', 'ZAR', 'MAD', 'XOF', 'XAF', 'CDF', 'AED', 'SEK', 'NOK', 'DKK', 'PLN', 'TRY', 'NZD'];
const SRC = [['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json', j => j.usd, k => k.toLowerCase()], ['https://latest.currency-api.pages.dev/v1/currencies/usd.json', j => j.usd, k => k.toLowerCase()]];
let C = null;
export async function rates() {
  if (C && Date.now() - C.at < 20 * 3600e3) return C;
  let old = null; if (dbReady()) old = await db('settings?key=eq._fx&select=value').then(r => r[0]?.value).catch(() => null);
  if (old && Date.now() - old.at < 20 * 3600e3) return (C = old);
  for (const [url, pick, key] of SRC) try {
    const j = pick(await (await fetch(url, { signal: AbortSignal.timeout(4000) })).json()), r = {};
    for (const k of LIST) { const v = +j[key(k)], o = old?.r?.[k]; if (v > 0 && isFinite(v) && (!o || (v / o < 1.6 && v / o > .6) || Date.now() - old.at > 30 * 864e5)) r[k] = +v.toPrecision(6); else if (o) r[k] = o; }
    if (Object.keys(r).length < 20) continue;
    C = { at: Date.now(), r }; if (dbReady()) await db('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { key: '_fx', value: C, updated_at: new Date().toISOString() } }).catch(() => {}); return C;
  } catch {}
  return old || { at: 0, r: {} };
}
