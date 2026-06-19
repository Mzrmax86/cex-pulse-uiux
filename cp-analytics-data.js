/* Цех.Пульс — аналитический движок.
   ЕДИНЫЙ первичный набор: дневные записи по участку × смене за ~11 месяцев.
   Из него считается ВСЁ: карточки KPI, графики, таблица, боковая панель, экспорт.
   Никаких независимых чисел в компонентах — только агрегаты отсюда. → window.CP.AN */
(function () {
  const CP = window.CP;
  const SEC = CP.sections;
  const PAY = CP.PAY_RATE;
  const AVAIL_H = 11;            // плановое доступное производственное время на смену, ч
  const ANCHOR = '2026-06-12';   // «сегодня» — совпадает с остальным приложением
  // Смены, отчёты по которым на ANCHOR ещё не приняты (демонстрация неполных данных).
  const DRAFT = { 'У-1.4|NIGHT': true, 'У-3.1|DAY': true };

  const MON_FULL = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const MON_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

  // ── ГСЧ (детерминированный, от строкового ключа) ──
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ── Профиль участка (выводится из якорного дня) ──
  const META = {};
  SEC.forEach((s) => {
    const all = s.factDay + s.factNight;
    META[s.code] = {
      defRate: all > 0 ? s.defect / all : 0,
      rewRate: all > 0 ? s.rework / all : 0,
      vol: s.status === 'crit' ? 0.20 : s.status === 'warn' ? 0.13 : (s.type.indexOf('Лазер') >= 0 ? 0.06 : 0.085),
      hasNight: s.planNight > 0,
    };
  });

  function iso(dt) { const y = dt.getFullYear(), m = String(dt.getMonth() + 1).padStart(2, '0'), d = String(dt.getDate()).padStart(2, '0'); return `${y}-${m}-${d}`; }
  function fmtDate(s) { const [y, m, d] = s.split('-'); return `${d}.${m}.${y}`; }
  function fmtShort(s) { const [, m, d] = s.split('-'); return `${d}.${m}`; }

  // ── Генерация первичных записей ──
  const primary = [];
  const start = new Date('2025-07-01T00:00:00');
  const end = new Date(ANCHOR + 'T00:00:00');
  for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
    const dow = dt.getDay();            // 0 = Вс
    if (dow === 0) continue;            // воскресенье — производство не работает
    const sat = dow === 6;
    const date = iso(dt), y = dt.getFullYear(), m = dt.getMonth() + 1, d = dt.getDate();
    const isAnchor = date === ANCHOR;
    SEC.forEach((s) => {
      const mt = META[s.code];
      const shifts = sat ? ['DAY'] : (mt.hasNight ? ['DAY', 'NIGHT'] : ['DAY']);
      shifts.forEach((shift) => {
        const r = rng(hash(s.code + date + shift));
        const basePlan = shift === 'DAY' ? s.planDay : s.planNight;
        const baseFact = shift === 'DAY' ? s.factDay : s.factNight;
        const baseMh = shift === 'DAY' ? s.mhD : s.mhN;
        const baseW = shift === 'DAY' ? s.wD : s.wN;
        const baseDt = shift === 'DAY' ? s.dtD : s.dtN;

        let plan, fact, mh, workers, downtime, accepted, notRun, anomaly = false;

        if (isAnchor) {
          plan = basePlan; fact = baseFact; mh = baseMh; workers = baseW; downtime = baseDt;
          notRun = baseFact === 0 && basePlan === 0 || (s.code === 'У-1.4' && shift === 'NIGHT');
          accepted = !DRAFT[s.code + '|' + shift];
        } else {
          plan = sat ? Math.round(basePlan * 0.66) : basePlan;
          const tri = (r() + r() - 1);              // ≈ -1..1, треугольное
          let factor = 1 + tri * mt.vol * 1.6;
          downtime = +(Math.pow(r(), 2) * 0.5).toFixed(2);
          if (r() < 0.06) { anomaly = true; factor *= (0.5 + r() * 0.2); downtime = +(downtime + 1.4 + r() * 1.8).toFixed(2); }
          if (sat) factor *= 0.92;
          notRun = baseFact === 0;
          if (s.status === 'crit' && shift === 'NIGHT' && r() < 0.25) { notRun = true; downtime = +(AVAIL_H * 0.6).toFixed(2); }
          fact = notRun ? 0 : Math.round(Math.max(0, baseFact * factor));
          mh = notRun ? 0 : +(baseMh * (0.96 + r() * 0.08)).toFixed(1);
          workers = notRun ? 0 : baseW;
          accepted = true;
        }

        const dRate = mt.defRate * (0.7 + (hash(date + shift + s.code) % 1000) / 1666); // 0.7..1.3
        const defect = notRun ? 0 : Math.round(fact * dRate);
        const rework = notRun ? 0 : Math.round(fact * mt.rewRate * (0.6 + (hash(shift + date + s.code) % 1000) / 1250));
        primary.push({
          date, y, m, d, dow, sat, section: s.code, type: s.type, resp: s.resp, sStatus: s.status,
          shift, plan, fact, mh, payroll: Math.round(mh * PAY), defect, rework,
          downtime, avail: AVAIL_H, workers, accepted, notRun, anomaly,
        });
      });
    });
  }

  const ALL_DATES = [...new Set(primary.map((r) => r.date))].sort();
  const DATA_START = ALL_DATES[0], DATA_END = ALL_DATES[ALL_DATES.length - 1];
  const monthsWithData = [...new Set(primary.map((r) => r.y * 100 + r.m))].sort().map((k) => ({ y: Math.floor(k / 100), m: k % 100 }));
  const yearsWithData = [...new Set(primary.map((r) => r.y))].sort();

  // ── Статистика ──
  function stability(vals) {
    const v = vals.filter((x) => x != null);
    if (v.length < 3) return null;
    const mean = v.reduce((a, b) => a + b, 0) / v.length;
    if (mean <= 0) return null;
    const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length);
    const cov = sd / mean * 100;
    return { pct: Math.max(0, Math.min(100, 100 - cov)), cov, mean, sd, n: v.length };
  }
  function pctile(arr, p) {
    const a = [...arr].filter((x) => x != null).sort((x, y) => x - y);
    if (!a.length) return null;
    const idx = (a.length - 1) * p, lo = Math.floor(idx), hi = Math.ceil(idx);
    return lo === hi ? a[lo] : a[lo] + (a[hi] - a[lo]) * (idx - lo);
  }

  // ── Фильтрация первичных записей ──
  function inScope(r, f) { return (f.section === 'ALL' || r.section === f.section) && (f.shift === 'ALL' || r.shift === f.shift); }
  function records(from, to, f) { return primary.filter((r) => r.date >= from && r.date <= to && inScope(r, f)); }

  // ── Диапазон периода + предыдущий сопоставимый ──
  function pad(n) { return String(n).padStart(2, '0'); }
  function lastDom(y, m) { return new Date(y, m, 0).getDate(); }
  function periodRange(f) {
    if (f.mode === 'month') {
      const from = `${f.year}-${pad(f.month)}-01`;
      let to = `${f.year}-${pad(f.month)}-${pad(lastDom(f.year, f.month))}`;
      if (to > DATA_END) to = DATA_END;
      const pm = f.month === 1 ? 12 : f.month - 1, py = f.month === 1 ? f.year - 1 : f.year;
      return { from, to, gran: 'day', label: `${MON_FULL[f.month - 1]} ${f.year}`,
        prevFrom: `${py}-${pad(pm)}-01`, prevTo: `${py}-${pad(pm)}-${pad(lastDom(py, pm))}`, prevLabel: MON_FULL[pm - 1] };
    }
    if (f.mode === 'year') {
      const from = `${f.year}-01-01`; let to = `${f.year}-12-31`; if (to > DATA_END) to = DATA_END;
      return { from, to, gran: 'month', label: `${f.year} год`,
        prevFrom: `${f.year - 1}-01-01`, prevTo: `${f.year - 1}-12-31`, prevLabel: `${f.year - 1}` };
    }
    // custom
    const from = f.from, to = f.to;
    const days = Math.round((new Date(to) - new Date(from)) / 86400000) + 1;
    const pe = new Date(from); pe.setDate(pe.getDate() - 1);
    const ps = new Date(pe); ps.setDate(ps.getDate() - days + 1);
    return { from, to, gran: f.forceGran || (days > 70 ? 'month' : 'day'), label: `${fmtDate(from)} — ${fmtDate(to)}`,
      prevFrom: iso(ps), prevTo: iso(pe), prevLabel: 'пред. период' };
  }

  // ── Агрегат (по принятым записям) ──
  function aggregate(recs) {
    const acc = recs.filter((r) => r.accepted);
    let fact = 0, plan = 0, mh = 0, pay = 0, def = 0, rew = 0, dt = 0, av = 0, wk = 0;
    const dates = {};
    acc.forEach((r) => { fact += r.fact; plan += r.plan; mh += r.mh; pay += r.payroll; def += r.defect; rew += r.rework; dt += r.downtime; av += r.avail; wk += r.workers; dates[r.date] = (dates[r.date] || 0) + r.fact; });
    const prodDays = Object.keys(dates).length;
    return {
      fact, plan, mh, pay, def, rew, dt, av, wk, prodDays, dailyMap: dates,
      nRec: recs.length, pending: recs.length - acc.length,
      planPct: plan > 0 ? fact / plan * 100 : null,
      productivity: mh > 0 ? fact / mh : null,
      payPerTon: fact > 0 ? pay / (fact / 1000) : null,
      downtimePct: av > 0 ? dt / av * 100 : null,
      defectPct: fact > 0 ? (def + rew) / fact * 100 : null,
      avgDaily: prodDays > 0 ? fact / prodDays : null,
    };
  }

  // ── Ряд для графика (по дням / по месяцам) ──
  function series(f) {
    const range = periodRange(f);
    const recs = records(range.from, range.to, f);
    if (range.gran === 'month') {
      const g = {};
      recs.forEach((r) => { (g[r.m] = g[r.m] || []).push(r); });
      const pts = [];
      for (let m = 1; m <= 12; m++) { if (!g[m]) continue; const ag = aggregate(g[m]); ag.dayFact = sumField(g[m], 'DAY'); ag.nightFact = sumField(g[m], 'NIGHT'); pts.push(Object.assign({ key: m, label: MON_SHORT[m - 1], stab: stability(Object.values(ag.dailyMap)) }, ag)); }
      return { gran: 'month', points: pts, range };
    }
    const g = {};
    recs.forEach((r) => { (g[r.date] = g[r.date] || []).push(r); });
    const pts = Object.keys(g).sort().map((date) => {
      const ag = aggregate(g[date]); ag.dayFact = sumField(g[date], 'DAY'); ag.nightFact = sumField(g[date], 'NIGHT');
      const anyPending = g[date].some((r) => !r.accepted);
      return Object.assign({ key: date, label: String(+date.slice(8, 10)), date, anyPending }, ag);
    });
    return { gran: 'day', points: pts, range };
  }
  function sumField(recs, shift) { return recs.filter((r) => r.accepted && r.shift === shift).reduce((a, r) => a + r.fact, 0); }

  // ── Помесячный ряд по всем данным (для «среднемесячного выпуска») ──
  function monthlyAll(f) {
    const recs = primary.filter((r) => r.accepted && inScope(r, f));
    const g = {};
    recs.forEach((r) => { const k = r.y * 100 + r.m; (g[k] = g[k] || []).push(r); });
    return Object.keys(g).map(Number).sort((a, b) => a - b).map((k) => {
      const ag = aggregate(g[k]); const y = Math.floor(k / 100), m = k % 100;
      return Object.assign({ key: k, y, m, label: MON_SHORT[m - 1] + ' ' + String(y).slice(2) }, ag);
    });
  }

  // ── Потенциал роста (75-й перцентиль устойчивого суточного выпуска за 90 дней) ──
  function growth(f, sectionCode) {
    const ff = Object.assign({}, f, { section: sectionCode || f.section });
    const range = periodRange(f);
    const endD = new Date(range.to); const startD = new Date(endD); startD.setDate(startD.getDate() - 89);
    const hist = records(iso(startD), range.to, ff).filter((r) => r.accepted && !r.anomaly);
    // суточный выпуск участка, исключая дни с простоем > 10%
    const byDate = {};
    hist.forEach((r) => { (byDate[r.date] = byDate[r.date] || { fact: 0, dt: 0, av: 0 }); byDate[r.date].fact += r.fact; byDate[r.date].dt += r.downtime; byDate[r.date].av += r.avail; });
    const daily = Object.values(byDate).filter((x) => x.av > 0 && (x.dt / x.av) <= 0.10).map((x) => x.fact);
    if (daily.length < 12) return { enough: false };
    const bench = pctile(daily, 0.75);
    const cur = aggregate(records(range.from, range.to, ff));
    const current = cur.avgDaily;
    if (current == null) return { enough: false };
    const perDay = Math.max(0, bench - current);
    return { enough: true, bench, current, perDay, pct: current > 0 ? perDay / current * 100 : 0, periodKg: perDay * (cur.prodDays || 0), prodDays: cur.prodDays };
  }

  // ── Факторы отклонения участка (для «что повлияло») ──
  function factors(f, sectionCode) {
    const ff = Object.assign({}, f, { section: sectionCode });
    const range = periodRange(f);
    const ag = aggregate(records(range.from, range.to, ff));
    const out = [];
    if (ag.downtimePct != null && ag.downtimePct > 5) out.push({ k: 'downtime', t: 'Высокий простой', v: CP.nf(ag.downtimePct, 1) + '% доступного времени' });
    if (ag.planPct != null && ag.planPct < 90) out.push({ k: 'plan', t: 'Недовыполнение плана', v: CP.nf(ag.planPct, 1) + '% от плана' });
    if (ag.defectPct != null && ag.defectPct > CP.meta.defectThresholdPct) out.push({ k: 'defect', t: 'Повышенный брак и переделка', v: CP.nf(ag.defectPct, 1) + '%' });
    const st = stability(Object.values(ag.dailyMap));
    if (st && st.pct < 75) out.push({ k: 'stab', t: 'Нестабильный выпуск', v: 'разброс ' + CP.nf(st.cov, 0) + '%' });
    // ночная смена слабее дневной
    const recs = records(range.from, range.to, Object.assign({}, ff, { shift: 'ALL' }));
    const dF = recs.filter((r) => r.accepted && r.shift === 'DAY').reduce((a, r) => a + r.fact, 0);
    const nF = recs.filter((r) => r.accepted && r.shift === 'NIGHT').reduce((a, r) => a + r.fact, 0);
    const nPlan = recs.filter((r) => r.accepted && r.shift === 'NIGHT').reduce((a, r) => a + r.plan, 0);
    if (nPlan > 0 && nF / nPlan < 0.85) out.push({ k: 'night', t: 'Нестабильная ночная смена', v: CP.nf(nF / nPlan * 100, 0) + '% плана ночью' });
    if (ag.pending > 0) out.push({ k: 'report', t: 'Не принятые сменные отчёты', v: ag.pending + ' шт.' });
    return out;
  }

  // ── Строки таблицы: KPI по участкам за период ──
  function sectionRows(f) {
    const range = periodRange(f);
    const totalFact = aggregate(records(range.from, range.to, Object.assign({}, f, { section: 'ALL' }))).fact;
    let maxFact = 0;
    const rows = SEC.map((s) => {
      const ff = Object.assign({}, f, { section: s.code });
      const recs = records(range.from, range.to, ff);
      const ag = aggregate(recs);
      const st = stability(Object.values(ag.dailyMap));
      const g = growth(f, s.code);
      maxFact = Math.max(maxFact, ag.fact);
      return { s, ag, st, growth: g, share: totalFact > 0 ? ag.fact / totalFact * 100 : null, dtHours: ag.dt };
    });
    rows.forEach((r) => { r.shareMax = maxFact > 0 ? r.ag.fact / maxFact * 100 : 0; r.status = rowStatus(r); });
    return { rows, totalFact, range, maxFact };
  }

  // Статус участка — по совокупности, не по одному показателю.
  function rowStatus(r) {
    const a = r.ag;
    if (a.prodDays === 0 || a.nRec === 0) return 'nodata';
    let crit = 0, warn = 0;
    if (a.planPct != null) { if (a.planPct < 85) crit++; else if (a.planPct < 95) warn++; }
    if (a.downtimePct != null) { if (a.downtimePct > 7) crit++; else if (a.downtimePct > 3) warn++; }
    if (a.defectPct != null) { if (a.defectPct > 6) crit++; else if (a.defectPct > CP.meta.defectThresholdPct) warn++; }
    if (r.st && r.st.pct < 60) crit++; else if (r.st && r.st.pct < 75) warn++;
    if (crit >= 1) return 'crit';
    if (warn >= 2) return 'warn';
    if (warn === 1) return 'warn';
    return 'norm';
  }

  // ── Сводный KPI-набор за период (для карточек) ──
  function summary(f) {
    const range = periodRange(f);
    const cur = aggregate(records(range.from, range.to, f));
    const prev = aggregate(records(range.prevFrom, range.prevTo, f));
    const st = stability(series(f).points.map((p) => p.fact));
    // среднемесячный
    const monAll = monthlyAll(f);
    let avgMonthly = null, avgMonthlyBase = '';
    if (f.mode === 'year') {
      const inY = monAll.filter((x) => x.y === f.year);
      avgMonthly = inY.length ? inY.reduce((a, x) => a + x.fact, 0) / inY.length : null;
      avgMonthlyBase = `среднее за ${f.year} (${inY.length} мес.)`;
    } else {
      const cutoff = (f.mode === 'month') ? f.year * 100 + f.month : (+range.to.slice(0, 4)) * 100 + (+range.to.slice(5, 7));
      const done = monAll.filter((x) => (x.y * 100 + x.m) < cutoff).slice(-12);
      avgMonthly = done.length ? done.reduce((a, x) => a + x.fact, 0) / done.length : null;
      avgMonthlyBase = `среднее за последние ${done.length} мес.`;
    }
    return { range, cur, prev, st, avgMonthly, avgMonthlyBase, growth: growth(f) };
  }

  function delta(cur, prev) { if (cur == null || prev == null || prev === 0) return null; return (cur - prev) / prev * 100; }

  CP.AN = {
    primary, ALL_DATES, DATA_START, DATA_END, monthsWithData, yearsWithData, MON_FULL, MON_SHORT, ANCHOR,
    records, periodRange, aggregate, stability, pctile, series, monthlyAll, growth, factors,
    sectionRows, rowStatus, summary, delta, fmtDate, fmtShort,
  };
})();
