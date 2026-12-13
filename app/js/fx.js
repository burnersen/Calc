/* Calc – exchange rates of the European Central Bank (ECB), fetched via Frankfurter (free, no key, CORS open).
   Same rule as the currency module of the search engine project: the ECB publishes once per working day around 16:00,
   so we fetch at most once a day after 16:30 (local time) and keep the last rates on the device. Offline the last rates
   simply stay in use, with their date shown. A manual refresh is allowed once a minute.
   This is the only place where Calc talks to a server other than its own. */
(function (C) {
    'use strict';
    const KEY = 'fxrates';
    const MAIN = 'https://api.frankfurter.dev/v1/latest', SPARE = 'https://api.frankfurter.app/latest';
    const HOSTS = [MAIN, SPARE];
    const FIRST = ['EUR', 'USD', 'GBP', 'CHF', 'JPY', 'PLN', 'CZK', 'DKK', 'SEK', 'NOK', 'HUF', 'TRY'];
    const MIN = 60000, RETRY = 5 * MIN;
    let busy = null;

    const store = () => C.store || { get: (k, d) => d, set() {} };
    const now = () => (fx.clock ? fx.clock() : Date.now());

    /** The moment from which new rates are due: today 16:30, before that yesterday 16:30 (local time). */
    function dueSince(t) {
        const d = new Date(t);
        d.setHours(16, 30, 0, 0);
        if (d.getTime() > t) d.setDate(d.getDate() - 1);
        return d.getTime();
    }
    /** Stored data or null. Shape: { date: 'YYYY-MM-DD', rates: { EUR: '1', USD: '1.08', ... }, fetched, tried } */
    function data() {
        const d = store().get(KEY, null);
        return d && d.rates && d.date ? d : null;
    }
    function stale(t) {
        const d = data();
        t = t == null ? now() : t;
        return !d || (d.fetched || 0) < dueSince(t);
    }
    /** Checks the answer of the service, so that no rubbish reaches the calculator. */
    function clean(j) {
        if (!j || typeof j !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(j.date || '') || !j.rates || typeof j.rates !== 'object') return null;
        const rates = { EUR: '1' };
        for (const [k, v] of Object.entries(j.rates)) {
            if (!/^[A-Z]{3}$/.test(k)) continue;
            const n = Number(v);
            if (isFinite(n) && n > 0) rates[k] = String(v);
        }
        return Object.keys(rates).length > 5 ? { date: j.date, rates } : null;
    }
    /** Fetches new rates when they are due (or when force, at most once a minute). Resolves with
        { ok, changed, data, error }. Never throws, the calculator keeps working without network. */
    function refresh(force) {
        if (busy) return busy;
        const d = data(), t = now();
        const last = d ? d.tried || d.fetched || 0 : store().get(KEY + '_try', 0);
        if (!force && !stale(t)) return Promise.resolve({ ok: true, changed: false, data: d });
        if (t - last < (force ? MIN : RETRY)) return Promise.resolve({ ok: false, changed: false, data: d, error: 'wait' });
        const f = fx.fetch || (typeof fetch === 'function' ? fetch.bind(self) : null);
        if (!f) return Promise.resolve({ ok: false, changed: false, data: d, error: 'offline' });
        const mark = () => { if (d) { d.tried = t; store().set(KEY, d); } else store().set(KEY + '_try', t); };
        busy = (async () => {
            for (const url of HOSTS) {
                try {
                    const r = await f(url, { cache: 'no-store' });
                    if (!r.ok) continue;
                    const c = clean(await r.json());
                    if (!c) continue;
                    const changed = !d || d.date !== c.date;
                    const nd = Object.assign(c, { fetched: t, tried: t });
                    store().set(KEY, nd);
                    if (typeof dispatchEvent === 'function' && typeof CustomEvent === 'function') dispatchEvent(new CustomEvent('calc:fx', { detail: nd }));
                    return { ok: true, changed, data: nd };
                } catch (e) { /* next host */ }
            }
            mark();
            return { ok: false, changed: false, data: d, error: 'net' };
        })().finally(() => { busy = null; });
        return busy;
    }
    /** amount (Dec or text) from currency a to b, exact as far as the rates go. null if a rate is missing. */
    function convert(amount, a, b, rates) {
        rates = rates || (data() || {}).rates;
        if (!rates || !rates[a] || !rates[b]) return null;
        const v = C.Dec.from(amount);
        if (a === b) return v;
        return v.mul(C.Dec.from(rates[b])).div(C.Dec.from(rates[a]), 40);
    }
    /** Rate: 1 a = x b */
    const rate = (a, b, rates) => convert('1', a, b, rates);
    /** All codes, the usual ones first, then the rest alphabetically. */
    function codes(rates) {
        rates = rates || (data() || {}).rates || {};
        const all = Object.keys(rates);
        return FIRST.filter(c => all.includes(c)).concat(all.filter(c => !FIRST.includes(c)).sort());
    }
    /** Name of a currency in the language of the app, via the browser (Intl), the code if the browser does not know it. */
    function name(code, lang) {
        try { return new Intl.DisplayNames([lang === 'en' ? 'en' : 'de'], { type: 'currency' }).of(code) || code; } catch (e) { return code; }
    }

    const fx = { KEY, HOSTS, dueSince, data, stale, clean, refresh, convert, rate, codes, name, fetch: null, clock: null };
    C.fx = fx;
})(self.Calc = self.Calc || {});
