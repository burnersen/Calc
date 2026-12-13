/* Calc – die Rechnungen hinter den Extras: Rechenblatt, Datum & Zeit, Umrechner, Graph.
   Hier steht nur Rechnen, ohne Oberfläche (getestet in tests/run.js). Die Ansichten dazu stehen in extras-views.js.
   Rechenblatt, Datum und Umrechner rechnen mit exakten Dezimalzahlen, der Graph mit normalen Zahlen (schnell genug zum Zeichnen). */
(function (C) {
    'use strict';
    const { Dec } = C;

    /** Zahl aus Text, wie C.ui.parseNumber: „1.234,5“ und „1,234.5“ je nach Dezimalzeichen, „12,5“ und „12.5“ beide */
    function parseNum(n, dec) {
        const lastDot = n.lastIndexOf('.'), lastCom = n.lastIndexOf(',');
        if (lastDot >= 0 && lastCom >= 0) {
            const d = lastDot > lastCom ? '.' : ',';
            n = n.split(d === '.' ? ',' : '.').join('').replace(d, '.');
        } else if (lastCom >= 0) {
            const parts = n.split(',');
            n = parts.length === 2 && (dec === ',' || parts[1].length !== 3) ? parts.join('.') : parts.join('');
        } else if (lastDot >= 0) {
            const parts = n.split('.');
            n = parts.length === 2 && (dec === '.' || parts[1].length !== 3) ? n : parts.join('');
        }
        try { return Dec.from(n).toPlain(); } catch (e) { return null; }
    }

    /* =====================================================================
       Rechenblatt: Zeile für Zeile rechnen, Text dazwischen ist erlaubt
       ===================================================================== */
    const WORD = /^[\p{L}_][\p{L}\p{N}_]*/u;
    const SUM_W = new Set(['summe', 'sum', 'total', 'gesamt', 'zwischensumme', 'subtotal']);
    const PREV_W = new Set(['vorher', 'prev', 'ans', 'zuvor', 'previous']);
    const MUL_W = new Set(['mal', 'times', 'x', 'à', 'je', 'each', 'at']);
    const ADD_W = new Set(['plus']);
    const SUB_W = new Set(['minus', 'weniger', 'less']);
    const DIV_W = new Set(['durch', 'divided']);
    const OF_W = new Set(['von', 'of', 'vom']);
    const FN_W = { sqrt: 'sqrt', wurzel: 'sqrt', sin: 'sin', cos: 'cos', tan: 'tan', ln: 'ln', log: 'log', abs: 'abs', exp: 'exp' };
    const VALUE_END = t => t && (t.t === 'num' || t.t === 'val' || t.t === 'rp' || t.t === 'post' || t.t === 'const');

    /** Name links vom = (oder :), wenn die Zeile eine Zuweisung ist: „Miete = 850“, „Anteil pro Person: vorher / 2“ */
    function assignment(s) {
        const m = /^\s*([\p{L}_][\p{L}\p{N}_ .'-]*?)\s*[=:]\s*(.*)$/u.exec(s);
        if (!m || !m[2].trim()) return null;
        return { name: m[1].trim(), expr: m[2] };
    }

    /**
     * Eine Zeile in Bausteine für den Rechenkern (engine.evaluate) zerlegen.
     * env: { dec, vars: Map(name klein → Dec), prev: Dec|null, sum: Dec }
     * Ergebnis: { tokens, uses: { prev, sum, vars } }
     */
    function tokenize(s, env) {
        const toks = [];
        const uses = { prev: false, sum: false, vars: false };
        const names = [...env.vars.keys()].sort((a, b) => b.length - a.length);
        let i = 0, closeAfter = 0;
        const push = tok => {
            // zwei Werte hintereinander („Strom 92 Gas 40“) werden zusammengezählt
            if ((tok.t === 'num' || tok.t === 'val') && VALUE_END(toks[toks.length - 1])) toks.push({ t: 'op', v: '+' });
            toks.push(tok);
            if (closeAfter && (tok.t === 'num' || tok.t === 'val' || tok.t === 'const')) { toks.push({ t: 'rp' }); closeAfter--; }
        };
        const op = v => toks.push({ t: 'op', v });
        while (i < s.length) {
            const rest = s.slice(i);
            const c = s[i];
            if (/\s/.test(c)) { i++; continue; }
            // Variablen zuerst (auch mit Leerzeichen im Namen)
            const low = rest.toLowerCase();
            const nm = names.find(n => low.startsWith(n) && !/[\p{L}\p{N}_]/u.test(low[n.length] || ''));
            if (nm && (i === 0 || !/[\p{L}\p{N}_]/u.test(s[i - 1]))) { push({ t: 'val', v: env.vars.get(nm).toPlain() }); uses.vars = true; i += nm.length; continue; }
            const num = /^\d[\d.,]*/.exec(rest);
            if (num) {
                let n = num[0].replace(/[.,]+$/, '');
                const p = parseNum(n, env.dec);
                i += num[0].length;
                if (p == null) continue;
                push({ t: 'num', s: p });
                continue;
            }
            if ('+'.includes(c)) { op('+'); i++; continue; }
            if ('-−–'.includes(c)) { op('-'); i++; continue; }
            if ('*×·'.includes(c)) { op('*'); i++; continue; }
            if ('/÷'.includes(c)) { op('/'); i++; continue; }
            if (c === '^') { op('^'); i++; continue; }
            if (c === '²') { toks.push({ t: 'post', v: 'sq' }); i++; continue; }
            if (c === '³') { toks.push({ t: 'post', v: 'cube' }); i++; continue; }
            if (c === '(') { if (VALUE_END(toks[toks.length - 1]) && toks[toks.length - 1].t !== 'num' && toks[toks.length - 1].t !== 'val') op('*'); toks.push({ t: 'lp' }); i++; continue; }
            if (c === ')') { toks.push({ t: 'rp' }); i++; continue; }
            if (c === '%') { toks.push({ t: 'post', v: 'pct' }); i++; continue; }
            if (c === '@') { op('*'); i++; continue; }
            if (c === 'π') { push({ t: 'const', v: 'pi' }); i++; continue; }
            if (c === '√') {
                toks.push({ t: 'fn', v: 'sqrt' }); i++;
                if (!/^\s*\(/.test(s.slice(i))) closeAfter++;
                else i = s.indexOf('(', i) + 1;
                continue;
            }
            const w = WORD.exec(rest);
            if (w) {
                const word = w[0].toLowerCase();
                i += w[0].length;
                const last = toks[toks.length - 1];
                if (SUM_W.has(word)) { push({ t: 'val', v: env.sum.toPlain() }); uses.sum = true; continue; }
                if (PREV_W.has(word)) { if (env.prev) { push({ t: 'val', v: env.prev.toPlain() }); uses.prev = true; } continue; }
                if (word === 'pi') { push({ t: 'const', v: 'pi' }); continue; }
                if (OF_W.has(word)) { if (last && last.t === 'post' && last.v === 'pct') op('*'); continue; }
                if (MUL_W.has(word)) { if (VALUE_END(last)) op('*'); continue; }
                if (ADD_W.has(word)) { op('+'); continue; }
                if (SUB_W.has(word)) { op('-'); continue; }
                if (DIV_W.has(word)) { op('/'); continue; }
                if (FN_W[word] && /^\s*\(/.test(s.slice(i))) {
                    if (VALUE_END(last)) op('*');
                    toks.push({ t: 'fn', v: FN_W[word] });
                    i = s.indexOf('(', i) + 1;
                    continue;
                }
                continue;      // sonst: Beschriftung, wird übergangen
            }
            i++;               // €, $, Satzzeichen …
        }
        while (closeAfter-- > 0) toks.push({ t: 'rp' });
        // Rechenzeichen am Ende („850 +“) und am Anfang („* 2“ heißt: das Ergebnis davor mal 2)
        while (toks.length && toks[toks.length - 1].t === 'op') toks.pop();
        if (toks.length && toks[0].t === 'op' && ['*', '/', '^'].includes(toks[0].v)) {
            if (!env.prev) return { tokens: [], uses };
            toks.unshift({ t: 'val', v: env.prev.toPlain() });
            uses.prev = true;
        }
        return { tokens: toks, uses };
    }

    /**
     * Ein ganzes Blatt ausrechnen.
     * Ergebnis je Zeile: { kind: 'empty'|'head'|'text'|'val'|'err', v: Dec|null, name, isSum, derived }
     * Plus total: Summe aller eigenständigen Zeilen (ohne „summe“ und ohne Zeilen, die auf „vorher“ oder gemerkten Werten aufbauen).
     */
    function sheet(text, o) {
        o = Object.assign({ dec: ',', angle: 'deg' }, o || {});
        const vars = new Map();
        const out = [];
        let prev = null, block = Dec.ZERO, total = Dec.ZERO, any = false;
        for (const raw of String(text).split('\n')) {
            const s = raw.trim();
            if (!s) { out.push({ kind: 'empty', v: null }); block = Dec.ZERO; continue; }
            if (/^(#|\/\/)/.test(s)) { out.push({ kind: 'head', v: null }); block = Dec.ZERO; continue; }
            const as = assignment(s);
            const src = as ? as.expr : s;
            const { tokens, uses } = tokenize(src, { dec: o.dec, vars, prev, sum: block });
            if (!tokens.some(x => x.t === 'num' || x.t === 'val' || x.t === 'const')) { out.push({ kind: 'text', v: null }); continue; }
            let v;
            try { v = C.engine.evaluate(tokens, { angle: o.angle, implicitStrong: true }); } catch (e) { out.push({ kind: 'err', v: null, code: e.code || 'syntax' }); continue; }
            v = v.roundSig(30);
            if (as) vars.set(as.name.toLowerCase(), v);
            out.push({ kind: 'val', v, name: as ? as.name : null, isSum: uses.sum, derived: uses.prev });
            prev = v;
            if (!uses.sum) block = block.add(v);
            if (!uses.sum && !uses.prev && !uses.vars) { total = total.add(v); any = true; }
        }
        return { lines: out, total: any ? total : null };
    }

    C.sheet = { evaluate: sheet, tokenize, assignment };

    /* =====================================================================
       Datum & Zeit: Zeiträume, Arbeitstage mit Feiertagen, Fristen, Stunden
       Datumswerte sind Zeichenketten JJJJ-MM-TT, gerechnet wird in ganzen Tagen (UTC, keine Zeitzonen-Fallen).
       ===================================================================== */
    const DAY = 86400000;
    const parse = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
    const iso = ms => new Date(ms).toISOString().slice(0, 10);
    const dayNo = s => Math.round(parse(s) / DAY);
    const fromNo = n => iso(n * DAY);
    const weekday = s => new Date(parse(s)).getUTCDay();          // 0 = Sonntag

    /** Ostersonntag (Gauß, gregorianisch) */
    function easter(y) {
        const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
        const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), hh = (19 * a + b - d - g + 15) % 30;
        const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - hh - k) % 7, m = Math.floor((a + 11 * hh + 22 * l) / 451);
        const month = Math.floor((hh + l - 7 * m + 114) / 31), day = ((hh + l - 7 * m + 114) % 31) + 1;
        return Date.UTC(y, month - 1, day);
    }
    const STATES = {
        BW: 'Baden-Württemberg', BY: 'Bayern', BE: 'Berlin', BB: 'Brandenburg', HB: 'Bremen', HH: 'Hamburg', HE: 'Hessen',
        MV: 'Mecklenburg-Vorpommern', NI: 'Niedersachsen', NW: 'Nordrhein-Westfalen', RP: 'Rheinland-Pfalz', SL: 'Saarland',
        SN: 'Sachsen', ST: 'Sachsen-Anhalt', SH: 'Schleswig-Holstein', TH: 'Thüringen',
    };
    /** Gesetzliche Feiertage in Deutschland (bundesweit plus Land; Feiertage nur in einzelnen Gemeinden zählen nicht) */
    function holidays(y, state) {
        const out = new Map();
        const add = (ms, name, only) => { if (!only || only.split(',').includes(state)) out.set(iso(ms), name); };
        const d = (m, dd) => Date.UTC(y, m - 1, dd);
        const E = easter(y), off = n => E + n * DAY;
        add(d(1, 1), 'Neujahr');
        add(d(1, 6), 'Heilige Drei Könige', 'BW,BY,ST');
        if (y >= 2019) add(d(3, 8), 'Internationaler Frauentag', y >= 2023 ? 'BE,MV' : 'BE');
        add(off(-2), 'Karfreitag');
        add(off(0), 'Ostersonntag', 'BB');
        add(off(1), 'Ostermontag');
        add(d(5, 1), 'Tag der Arbeit');
        add(off(39), 'Christi Himmelfahrt');
        add(off(49), 'Pfingstsonntag', 'BB');
        add(off(50), 'Pfingstmontag');
        add(off(60), 'Fronleichnam', 'BW,BY,HE,NW,RP,SL');
        add(d(8, 15), 'Mariä Himmelfahrt', 'SL');
        if (y >= 2019) add(d(9, 20), 'Weltkindertag', 'TH');
        add(d(10, 3), 'Tag der Deutschen Einheit');
        add(d(10, 31), 'Reformationstag', y >= 2018 ? 'BB,HB,HH,MV,NI,SN,ST,SH,TH' : 'BB,MV,SN,ST,TH');
        add(d(11, 1), 'Allerheiligen', 'BW,BY,NW,RP,SL');
        // Buß- und Bettag: Mittwoch vor dem 23. November
        const n23 = d(11, 23), wd = new Date(n23).getUTCDay();
        add(n23 - ((wd + 4) % 7 || 7) * DAY, 'Buß- und Bettag', 'SN');
        add(d(12, 25), '1. Weihnachtstag');
        add(d(12, 26), '2. Weihnachtstag');
        return out;
    }
    const hcache = new Map();
    function holidayName(s, state) {
        const y = +s.slice(0, 4), k = y + state;
        if (!hcache.has(k)) hcache.set(k, holidays(y, state));
        return hcache.get(k).get(s) || null;
    }
    const isWorkday = (s, state) => { const w = weekday(s); return w !== 0 && w !== 6 && !holidayName(s, state); };

    /** Arbeitstage von a bis b, beide mitgezählt, und die Feiertage, die auf Werktage fallen */
    function workdays(a, b, state) {
        let x = dayNo(a), y = dayNo(b);
        if (x > y) [x, y] = [y, x];
        let n = 0;
        const hol = [];
        for (let i = x; i <= y; i++) {
            const s = fromNo(i), w = weekday(s);
            if (w === 0 || w === 6) continue;
            const hn = holidayName(s, state);
            if (hn) hol.push([s, hn]); else n++;
        }
        return { days: n, holidays: hol };
    }
    /** Jahre, Monate, Tage von a bis b (a ≤ b) */
    function ymd(a, b) {
        let [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number);
        let y = y2 - y1, m = m2 - m1, d = d2 - d1;
        if (d < 0) { m--; d += new Date(Date.UTC(y2, m2 - 1, 0)).getUTCDate(); }
        if (m < 0) { y--; m += 12; }
        return { y, m, d };
    }
    function addMonths(s, n) {
        const [y, m, d] = s.split('-').map(Number);
        const t = (y * 12 + (m - 1)) + n, ny = Math.floor(t / 12), nm = t - ny * 12;
        const last = new Date(Date.UTC(ny, nm + 1, 0)).getUTCDate();
        return iso(Date.UTC(ny, nm, Math.min(d, last)));
    }
    /** Frist: n Einheiten nach (oder vor) dem Datum. unit: days | workdays | weeks | months | years */
    function deadline(s, n, unit, state) {
        n = Math.trunc(n);
        if (unit === 'days') return fromNo(dayNo(s) + n);
        if (unit === 'weeks') return fromNo(dayNo(s) + 7 * n);
        if (unit === 'months') return addMonths(s, n);
        if (unit === 'years') return addMonths(s, 12 * n);
        let x = dayNo(s), left = Math.abs(n);
        const step = n < 0 ? -1 : 1;
        while (left > 0) { x += step; if (isWorkday(fromNo(x), state)) left--; }
        return fromNo(x);
    }
    /** Nächster Werktag ab s (s selbst, wenn es einer ist) */
    function nextWorkday(s, state) { let x = dayNo(s); while (!isWorkday(fromNo(x), state)) x++; return fromNo(x); }
    /** Kalenderwoche nach ISO 8601 */
    function isoWeek(s) {
        const d = new Date(parse(s));
        d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 3);      // Donnerstag derselben Woche
        const y = d.getUTCFullYear(), jan4 = Date.UTC(y, 0, 4);
        const mon1 = jan4 - ((new Date(jan4).getUTCDay() + 6) % 7) * DAY;   // Montag der 1. Woche
        return { week: 1 + Math.floor((d.getTime() - mon1) / (7 * DAY)), year: y };
    }
    /** Dauer lesen: „7:45“, „7:45:30“, „7,5“ (Stunden), „1h 20m“, „90 min“, „-0:30“. Ergebnis in Sekunden (ganzzahlig) oder null */
    function duration(s, dec) {
        s = String(s || '').trim().replace(/[−–]/g, '-');
        if (!s) return null;
        let neg = false;
        if (s[0] === '-') { neg = true; s = s.slice(1).trim(); } else if (s[0] === '+') s = s.slice(1).trim();
        let sec = null;
        let m;
        if ((m = /^(\d+):(\d{1,2})(?::(\d{1,2}))?$/.exec(s))) sec = +m[1] * 3600 + +m[2] * 60 + (+m[3] || 0);
        else if ((m = /^(?:(\d+(?:[.,]\d+)?)\s*(?:h|std|stunden?|hours?))?\s*(?:(\d+(?:[.,]\d+)?)\s*(?:m|min|minuten?|minutes?))?\s*(?:(\d+)\s*(?:s|sek|sekunden?|seconds?))?$/i.exec(s)) && (m[1] || m[2] || m[3])) {
            const f = x => (x ? Number(x.replace(',', '.')) : 0);
            sec = Math.round(f(m[1]) * 3600 + f(m[2]) * 60 + f(m[3]));
        } else if (/^\d+(?:[.,]\d+)?$/.test(s)) {
            const p = parseNum(s, dec || ',');
            sec = Dec.from(p).mul(3600).round(0).toNumber();
        }
        return sec == null ? null : neg ? -sec : sec;
    }
    /** Sekunden als h:mm (oder h:mm:ss, wenn Sekunden dabei sind) */
    function hm(sec, withSec) {
        const neg = sec < 0;
        sec = Math.abs(Math.round(sec));
        const h = Math.floor(sec / 3600), mi = Math.floor((sec % 3600) / 60), s = sec % 60;
        return (neg ? '−' : '') + h + ':' + String(mi).padStart(2, '0') + (withSec || s ? ':' + String(s).padStart(2, '0') : '');
    }
    /** Arbeitszeit: Beginn und Ende (HH:MM), Pause in Sekunden. Über Mitternacht geht es auch. */
    function worktime(from, to, pause) {
        const a = duration(from), b = duration(to);
        if (a == null || b == null) return null;
        let d = b - a;
        if (d < 0) d += 86400;
        return d - (pause || 0);
    }

    C.dates = { easter: ms => iso(easter(ms)), holidays, holidayName, isWorkday, workdays, ymd, addMonths, deadline, nextWorkday, isoWeek, duration, hm, worktime, dayNo, fromNo, weekday, STATES, diff: (a, b) => dayNo(b) - dayNo(a) };

    /* =====================================================================
       Umrechner: Einheiten mit exakten Faktoren (zur Grundeinheit), Temperatur und Zahlensysteme extra
       ===================================================================== */
    const PI = () => Dec.PI;
    const U = (id, de, en, f) => ({ id, de, en: en || de, f });
    const CATS = [
        { id: 'len', de: 'Länge', en: 'Length', units: [
            U('µm', 'Mikrometer', 'Micrometre', '0.000001'), U('mm', 'Millimeter', 'Millimetre', '0.001'), U('cm', 'Zentimeter', 'Centimetre', '0.01'),
            U('dm', 'Dezimeter', 'Decimetre', '0.1'), U('m', 'Meter', 'Metre', '1'), U('km', 'Kilometer', 'Kilometre', '1000'),
            U('in', 'Zoll', 'Inch', '0.0254'), U('ft', 'Fuß', 'Foot', '0.3048'), U('yd', 'Yard', 'Yard', '0.9144'),
            U('mi', 'Meile', 'Mile', '1609.344'), U('sm', 'Seemeile', 'Nautical mile', '1852')] },
        { id: 'area', de: 'Fläche', en: 'Area', units: [
            U('mm²', 'Quadratmillimeter', 'Square millimetre', '0.000001'), U('cm²', 'Quadratzentimeter', 'Square centimetre', '0.0001'),
            U('m²', 'Quadratmeter', 'Square metre', '1'), U('a', 'Ar', 'Are', '100'), U('ha', 'Hektar', 'Hectare', '10000'),
            U('km²', 'Quadratkilometer', 'Square kilometre', '1000000'), U('in²', 'Quadratzoll', 'Square inch', '0.00064516'),
            U('ft²', 'Quadratfuß', 'Square foot', '0.09290304'), U('ac', 'Acre', 'Acre', '4046.8564224'), U('mi²', 'Quadratmeile', 'Square mile', '2589988.110336')] },
        { id: 'vol', de: 'Volumen', en: 'Volume', units: [
            U('ml', 'Milliliter', 'Millilitre', '0.001'), U('cl', 'Zentiliter', 'Centilitre', '0.01'), U('dl', 'Deziliter', 'Decilitre', '0.1'),
            U('l', 'Liter', 'Litre', '1'), U('cm³', 'Kubikzentimeter', 'Cubic centimetre', '0.001'), U('m³', 'Kubikmeter', 'Cubic metre', '1000'),
            U('fl oz', 'Flüssigunze (US)', 'Fluid ounce (US)', '0.0295735295625'), U('pt', 'Pint (US)', 'Pint (US)', '0.473176473'),
            U('gal', 'Gallone (US)', 'Gallon (US)', '3.785411784'), U('gal UK', 'Gallone (UK)', 'Gallon (UK)', '4.54609')] },
        { id: 'mass', de: 'Gewicht', en: 'Weight', units: [
            U('mg', 'Milligramm', 'Milligram', '0.000001'), U('g', 'Gramm', 'Gram', '0.001'), U('kg', 'Kilogramm', 'Kilogram', '1'),
            U('Ztr', 'Zentner', 'Centner', '50'), U('t', 'Tonne', 'Tonne', '1000'), U('oz', 'Unze', 'Ounce', '0.028349523125'),
            U('lb', 'Pfund (lb)', 'Pound', '0.45359237'), U('st', 'Stone', 'Stone', '6.35029318')] },
        { id: 'temp', de: 'Temperatur', en: 'Temperature', units: [U('°C', 'Grad Celsius', 'Celsius'), U('°F', 'Grad Fahrenheit', 'Fahrenheit'), U('K', 'Kelvin', 'Kelvin')] },
        { id: 'speed', de: 'Geschwindigkeit', en: 'Speed', units: [
            U('m/s', 'Meter pro Sekunde', 'Metres per second', '1'), U('km/h', 'Kilometer pro Stunde', 'Kilometres per hour', '1000/3600'),
            U('mph', 'Meilen pro Stunde', 'Miles per hour', '0.44704'), U('kn', 'Knoten', 'Knots', '1852/3600'), U('ft/s', 'Fuß pro Sekunde', 'Feet per second', '0.3048')] },
        { id: 'time', de: 'Zeit', en: 'Time', units: [
            U('ms', 'Millisekunden', 'Milliseconds', '0.001'), U('s', 'Sekunden', 'Seconds', '1'), U('min', 'Minuten', 'Minutes', '60'),
            U('h', 'Stunden', 'Hours', '3600'), U('d', 'Tage', 'Days', '86400'), U('Wo', 'Wochen', 'Weeks', '604800'),
            U('Mon', 'Monate (Ø)', 'Months (avg.)', '2629746'), U('J', 'Jahre (Ø)', 'Years (avg.)', '31556952')] },
        { id: 'data', de: 'Datenmenge', en: 'Data', units: [
            U('bit', 'Bit', 'Bit', '0.125'), U('B', 'Byte', 'Byte', '1'), U('kB', 'Kilobyte', 'Kilobyte', '1000'), U('MB', 'Megabyte', 'Megabyte', '1000000'),
            U('GB', 'Gigabyte', 'Gigabyte', '1000000000'), U('TB', 'Terabyte', 'Terabyte', '1000000000000'), U('KiB', 'Kibibyte', 'Kibibyte', '1024'),
            U('MiB', 'Mebibyte', 'Mebibyte', '1048576'), U('GiB', 'Gibibyte', 'Gibibyte', '1073741824'), U('TiB', 'Tebibyte', 'Tebibyte', '1099511627776')] },
        { id: 'energy', de: 'Energie', en: 'Energy', units: [
            U('J', 'Joule', 'Joule', '1'), U('kJ', 'Kilojoule', 'Kilojoule', '1000'), U('Wh', 'Wattstunde', 'Watt-hour', '3600'),
            U('kWh', 'Kilowattstunde', 'Kilowatt-hour', '3600000'), U('cal', 'Kalorie', 'Calorie', '4.184'), U('kcal', 'Kilokalorie', 'Kilocalorie', '4184'),
            U('BTU', 'BTU', 'BTU', '1055.05585262')] },
        { id: 'power', de: 'Leistung', en: 'Power', units: [
            U('W', 'Watt', 'Watt', '1'), U('kW', 'Kilowatt', 'Kilowatt', '1000'), U('MW', 'Megawatt', 'Megawatt', '1000000'),
            U('PS', 'Pferdestärke', 'Metric horsepower', '735.49875'), U('hp', 'Horsepower', 'Horsepower', '745.69987158227022')] },
        { id: 'press', de: 'Druck', en: 'Pressure', units: [
            U('Pa', 'Pascal', 'Pascal', '1'), U('hPa', 'Hektopascal', 'Hectopascal', '100'), U('kPa', 'Kilopascal', 'Kilopascal', '1000'),
            U('mbar', 'Millibar', 'Millibar', '100'), U('bar', 'Bar', 'Bar', '100000'), U('psi', 'psi', 'psi', '6894.757293168'),
            U('atm', 'Atmosphäre', 'Atmosphere', '101325'), U('mmHg', 'Millimeter Quecksilber', 'Millimetre of mercury', '133.322387415')] },
        { id: 'angle', de: 'Winkel', en: 'Angle', units: [
            U('°', 'Grad', 'Degrees', '1'), U('rad', 'Bogenmaß (rad)', 'Radians', 'rad'), U('gon', 'Gon', 'Gradians', '0.9'),
            U('′', 'Winkelminuten', 'Arcminutes', '1/60'), U('″', 'Winkelsekunden', 'Arcseconds', '1/3600'), U('U', 'Umdrehungen', 'Turns', '360')] },
        { id: 'base', de: 'Zahlensysteme', en: 'Number bases', units: [U('dec', 'Dezimal', 'Decimal', 10), U('bin', 'Binär', 'Binary', 2), U('oct', 'Oktal', 'Octal', 8), U('hex', 'Hexadezimal', 'Hexadecimal', 16)] },
    ];
    function factor(f) {
        if (f === 'rad') return Dec.from(180).div(PI(), 40);
        const p = String(f).split('/');
        return p.length === 2 ? Dec.from(p[0]).div(Dec.from(p[1]), 40) : Dec.from(f);
    }
    /** Wert v (Dec) von Einheit a nach b in Kategorie cat. Wirft bei unmöglichen Werten (unter dem absoluten Nullpunkt) CalcError. */
    function convert(cat, v, a, b) {
        const c = CATS.find(x => x.id === cat);
        v = Dec.from(v);
        if (cat === 'temp') {
            // erst nach Kelvin, dann weiter
            const K0 = Dec.from('273.15'), F = Dec.from('1.8'), F0 = Dec.from(32);
            let k = a === '°C' ? v.add(K0) : a === '°F' ? v.sub(F0).div(F, 40).add(K0) : v;
            if (k.isNeg()) throw new C.CalcError('math');
            return b === '°C' ? k.sub(K0) : b === '°F' ? k.sub(K0).mul(F).add(F0) : k;
        }
        const ua = c.units.find(u => u.id === a), ub = c.units.find(u => u.id === b);
        return v.mul(factor(ua.f)).div(factor(ub.f), 40);
    }
    /** Zahlensysteme: Text in Basis a → Text in Basis b (ganze Zahlen, beliebig groß) */
    function convertBase(s, a, b) {
        s = String(s || '').trim().replace(/[\s_.']/g, '').toLowerCase();
        let neg = false;
        if (s[0] === '-' || s[0] === '−') { neg = true; s = s.slice(1); }
        s = s.replace(/^0[xbo]/, '');
        if (!s) return null;
        const digits = '0123456789abcdef'.slice(0, a);
        let n = 0n;
        for (const ch of s) {
            const d = digits.indexOf(ch);
            if (d < 0) return null;
            n = n * BigInt(a) + BigInt(d);
        }
        const out = n.toString(b);
        return (neg && n !== 0n ? '-' : '') + (b === 16 ? out.toUpperCase() : out);
    }
    C.units = { CATS, convert, convertBase, factor };

    /* =====================================================================
       Graph: Funktionsterm lesen und als schnelle JS-Funktion auswerten, Nullstellen, Extrema, Schnittpunkte
       ===================================================================== */
    const GFN = {
        sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan,
        sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, sqrt: Math.sqrt, wurzel: Math.sqrt, ln: Math.log, log: Math.log10, lg: Math.log10,
        abs: Math.abs, exp: Math.exp, betrag: Math.abs, floor: Math.floor, ceil: Math.ceil, round: Math.round, sgn: Math.sign, sign: Math.sign,
    };
    /** Term → Funktion x ↦ y. Erlaubt: x, Zahlen mit Komma oder Punkt, + − * / ^ ² ³, Klammern, |x|, 2x, x(x+1), sin x, π, e. Wirft Error mit Stelle. */
    function compile(src) {
        const s = String(src || '').replace(/\s+/g, ' ').trim();
        if (!s) return null;
        // Zerlegen
        const tk = [];
        let i = 0;
        while (i < s.length) {
            const c = s[i], rest = s.slice(i);
            if (c === ' ') { i++; continue; }
            let m;
            if ((m = /^\d+(?:[.,]\d+)?|^[.,]\d+/.exec(rest))) { tk.push({ t: 'n', v: Number(m[0].replace(',', '.')) }); i += m[0].length; continue; }
            if ((m = /^[a-zA-Zπ]+/.exec(rest))) {
                let w = m[0].toLowerCase();
                // längstes bekanntes Wort vorne, Rest einzeln („2xsin“ → x, sin)
                while (w.length) {
                    const fn = Object.keys(GFN).filter(f => w.startsWith(f)).sort((a, b) => b.length - a.length)[0];
                    if (fn) { tk.push({ t: 'f', v: fn }); w = w.slice(fn.length); continue; }
                    if (w.startsWith('pi')) { tk.push({ t: 'n', v: Math.PI }); w = w.slice(2); continue; }
                    if (w[0] === 'π') { tk.push({ t: 'n', v: Math.PI }); w = w.slice(1); continue; }
                    if (w[0] === 'x') { tk.push({ t: 'x' }); w = w.slice(1); continue; }
                    if (w[0] === 'e') { tk.push({ t: 'n', v: Math.E }); w = w.slice(1); continue; }
                    throw new Error('word:' + i);
                }
                i += m[0].length;
                continue;
            }
            if ('+-−–*×·/÷:^()²³|'.includes(c) || c === '√') { tk.push({ t: 'o', v: c }); i++; continue; }
            throw new Error('char:' + i);
        }
        let p = 0;
        const peek = () => tk[p];
        const isOp = (t, v) => t && t.t === 'o' && t.v === v;
        const starts = t => t && (t.t === 'n' || t.t === 'x' || t.t === 'f' || isOp(t, '(') || isOp(t, '√') || (isOp(t, '|') && !absOpen));
        let absOpen = 0;
        function primary() {
            const t = tk[p++];
            if (!t) throw new Error('end');
            if (t.t === 'n') { const v = t.v; return () => v; }
            if (t.t === 'x') return x => x;
            if (t.t === 'f') {
                const f = GFN[t.v];
                const a = unary();      // sin x, sin(x), sin 2x
                return x => f(a(x));
            }
            if (isOp(t, '√')) { const a = unary(); return x => Math.sqrt(a(x)); }
            if (isOp(t, '(')) { const a = expr(); if (isOp(peek(), ')')) p++; return a; }
            if (isOp(t, '|')) { absOpen++; const a = expr(); absOpen--; if (isOp(peek(), '|')) p++; return x => Math.abs(a(x)); }
            throw new Error('syntax');
        }
        function postfix() {
            let a = primary();
            for (;;) {
                const t = peek();
                if (isOp(t, '²')) { p++; const b = a; a = x => { const v = b(x); return v * v; }; continue; }
                if (isOp(t, '³')) { p++; const b = a; a = x => { const v = b(x); return v * v * v; }; continue; }
                if (isOp(t, '^')) {
                    p++;
                    const b = a, e = unary();    // rechtsassoziativ, 2^-x geht
                    a = x => Math.pow(b(x), e(x));
                    continue;
                }
                break;
            }
            return a;
        }
        function unary() {
            const t = peek();
            if (t && t.t === 'o' && '-−–'.includes(t.v)) { p++; const a = unary(); return x => -a(x); }
            if (isOp(t, '+')) { p++; return unary(); }
            return postfix();
        }
        function term() {
            let a = unary();
            for (;;) {
                const t = peek();
                if (t && t.t === 'o' && '*×·'.includes(t.v)) { p++; const b = a, c = unary(); a = x => b(x) * c(x); continue; }
                if (t && t.t === 'o' && '/÷:'.includes(t.v)) { p++; const b = a, c = unary(); a = x => b(x) / c(x); continue; }
                if (starts(t)) { const b = a, c = unary(); a = x => b(x) * c(x); continue; }   // 2x, x(x+1)
                break;
            }
            return a;
        }
        function expr() {
            let a = term();
            for (;;) {
                const t = peek();
                if (isOp(t, '+')) { p++; const b = a, c = term(); a = x => b(x) + c(x); continue; }
                if (t && t.t === 'o' && '-−–'.includes(t.v)) { p++; const b = a, c = term(); a = x => b(x) - c(x); continue; }
                break;
            }
            return a;
        }
        const f = expr();
        if (p < tk.length) throw new Error('syntax');
        return f;
    }

    const clean = v => {
        if (!isFinite(v)) return v;
        const r = Math.round(v);
        if (Math.abs(v - r) < 1e-9) return r === 0 ? 0 : r;
        return Number(v.toPrecision(12));
    };
    /** Nullstellen von f in [a, b] (Vorzeichenwechsel und Berührpunkte) */
    function roots(f, a, b, n) {
        n = n || 1200;
        const out = [];
        const dx = (b - a) / n;
        const xs = [], ys = [];
        for (let i = 0; i <= n; i++) { const x = a + i * dx; xs.push(x); ys.push(f(x)); }
        let span = 0;
        for (const y of ys) if (isFinite(y)) span = Math.max(span, Math.abs(y));
        const tol = Math.max(span, 1) * 1e-9;
        const push = x => { x = clean(x); if (!out.some(o => Math.abs(o - x) < dx / 2)) out.push(x); };
        for (let i = 0; i < n; i++) {
            const y0 = ys[i], y1 = ys[i + 1];
            if (!isFinite(y0) || !isFinite(y1)) continue;
            if (y0 === 0) { push(xs[i]); continue; }
            if (y0 * y1 < 0) {
                let lo = xs[i], hi = xs[i + 1], flo = y0;
                for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2, fm = f(mid); if (!isFinite(fm)) break; if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; } }
                const x = (lo + hi) / 2, fx = f(x);
                // Pol (1/x) ist keine Nullstelle
                if (isFinite(fx) && Math.abs(fx) <= Math.max(Math.abs(y0), Math.abs(y1))) push(x);
            }
        }
        // Berührpunkte (x² bei 0): |f| hat ein kleines Minimum
        for (let i = 1; i < n; i++) {
            const a0 = Math.abs(ys[i - 1]), a1 = Math.abs(ys[i]), a2 = Math.abs(ys[i + 1]);
            if (!(a1 <= a0 && a1 <= a2) || ys[i - 1] * ys[i + 1] < 0) continue;
            const x = golden(z => Math.abs(f(z)), xs[i - 1], xs[i + 1]);
            if (Math.abs(f(x)) < tol) push(x);
        }
        return out.sort((p, q) => p - q);
    }
    function golden(f, a, b) {
        const g = (Math.sqrt(5) - 1) / 2;
        let c = b - g * (b - a), d = a + g * (b - a);
        for (let k = 0; k < 90; k++) {
            if (f(c) < f(d)) b = d; else a = c;
            c = b - g * (b - a); d = a + g * (b - a);
        }
        return (a + b) / 2;
    }
    /** Hoch- und Tiefpunkte in [a, b] */
    function extrema(f, a, b, n) {
        n = n || 1200;
        const out = [];
        const dx = (b - a) / n;
        const ys = [];
        for (let i = 0; i <= n; i++) ys.push(f(a + i * dx));
        for (let i = 1; i < n; i++) {
            const y0 = ys[i - 1], y1 = ys[i], y2 = ys[i + 1];
            if (![y0, y1, y2].every(isFinite)) continue;
            const max = y1 > y0 && y1 >= y2, min = y1 < y0 && y1 <= y2;
            if (!max && !min) continue;
            const lo = a + (i - 1) * dx, hi = a + (i + 1) * dx;
            const x = golden(max ? z => -f(z) : f, lo, hi), y = f(x);
            // Knick an einer Polstelle (tan) zählt nicht
            if (!isFinite(y) || Math.abs(y - y1) > Math.max(1, Math.abs(y1)) * 0.5) continue;
            const cx = clean(Number(x.toFixed(Math.min(12, Math.max(0, Math.ceil(-Math.log10(dx)) + 4)))));
            if (!out.some(o => Math.abs(o.x - cx) < dx)) out.push({ x: cx, y: clean(y), kind: max ? 'max' : 'min' });
        }
        return out;
    }
    C.plot = { compile, roots, extrema, clean };
    C.parseNum = parseNum;
})(self.Calc = self.Calc || {});
