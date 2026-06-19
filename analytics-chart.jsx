// Цех.Пульс — универсальный график «Динамика показателя» для экрана Аналитика. → window.AnalyticsChart
(function () {
  const A = window.A, CP = window.CP, T = A.T, CPIcon = window.CPIcon, AN = CP.AN;
  const { useState } = React;

  const NB = '\u202F';
  const COL = { plan: T.ink2, day: T.accent, night: '#7fc6a0', line: T.accent, mean: T.ink3, target: T.blue, warn: T.warn, crit: T.crit };

  // Конфиг отрисовки по показателю.
  function buildModel(metric, pts, unit, opts) {
    const km = unit === 'kg' ? 1000 : 1;             // множитель массы
    const uMass = unit === 'kg' ? 'кг' : 'т';
    const f = (v, d) => CP.nf(v, d);
    switch (metric) {
      case 'output': return {
        kind: 'bars-split', yUnit: uMass, k: km,
        bars: pts.map((p) => ({ day: p.dayFact * km, night: p.nightFact * km, plan: p.plan * km, total: p.fact * km, pending: p.anyPending })),
        legend: [['день', COL.day], ['ночь', COL.night], ['план', COL.plan, 'line']],
      };
      case 'plan': return {
        kind: 'line', yUnit: '%', fmt: (v) => f(v, 1) + '%',
        vals: pts.map((p) => p.planPct), bands: [[95, 200, T.normBg], [85, 95, T.warnBg], [0, 85, T.critBg]],
        ref: [[95, 'цель 95%', T.norm]], color: COL.line,
      };
      case 'avgDaily': {
        const v = pts.map((p) => (p.avgDaily == null ? null : p.avgDaily * km));
        const mean = avg(v);
        return { kind: 'line', yUnit: uMass + '/сут', fmt: (x) => f(x, 1), vals: v, mean, ref: mean != null ? [[mean, 'среднее ' + f(mean, 1), COL.mean]] : [], color: COL.line };
      }
      case 'avgMonthly': {
        const v = pts.map((p) => p.fact * km); const mean = avg(v);
        return { kind: 'bars', yUnit: uMass, vals: v, mean, ref: mean != null ? [[mean, 'среднее ' + f(mean, 1), COL.mean]] : [], color: COL.day };
      }
      case 'stability': {
        const v = pts.map((p) => p.fact * km); const st = AN.stability(pts.map((p) => p.fact));
        const mean = st ? st.mean * km : avg(v); const sd = st ? st.sd * km : 0;
        return { kind: 'stability', yUnit: uMass, vals: v, mean, lo: mean - sd, hi: mean + sd, color: COL.day, sd };
      }
      case 'productivity': {
        const v = pts.map((p) => p.productivity); const mean = avg(v);
        return { kind: 'line', yUnit: 'кг/ч·ч', fmt: (x) => f(x, 1), vals: v, mean, ref: [[mean, 'среднее ' + f(mean, 1), COL.mean], [opts.prodTarget, 'норматив ' + f(opts.prodTarget, 1), COL.target]], color: COL.line };
      }
      case 'pay': {
        const v = pts.map((p) => p.payPerTon); const mean = avg(v);
        return { kind: 'line', yUnit: '₽/т', fmt: (x) => f(x, 0), vals: v, mean, ref: [[mean, 'среднее ' + f(mean, 0), COL.mean], [opts.payTarget, 'цель ' + f(opts.payTarget, 0), COL.target]], color: COL.violet || T.violet };
      }
      case 'downtime': {
        const v = pts.map((p) => p.downtimePct); const mean = avg(v);
        return { kind: 'bars', yUnit: '%', fmt: (x) => f(x, 1) + '%', vals: v, mean, ref: [[3, 'цель ≤3%', T.norm]], color: COL.warn, colorByVal: (x) => x > 7 ? T.crit : x > 3 ? T.warn : T.norm };
      }
      default: return { kind: 'line', vals: [], yUnit: '' };
    }
  }
  function avg(a) { const v = a.filter((x) => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; }

  function AnalyticsChart({ metric, f, unit, sectionCode, prodTarget, payTarget }) {
    const [hover, setHover] = useState(null);
    const ff = sectionCode ? Object.assign({}, f, { section: sectionCode }) : f;
    let ser;
    if (metric === 'avgMonthly') { const m = AN.monthlyAll(ff).slice(-14); ser = { points: m, gran: 'month', range: AN.periodRange(f) }; }
    else ser = AN.series(ff);
    const pts = ser.points;

    if (!pts.length) return React.createElement('div', { style: noDataStyle }, [
      React.createElement(CPIcon, { key: 'i', name: 'chart', size: 30, style: { color: T.ink3, opacity: .6 } }),
      React.createElement('div', { key: 't', style: { fontWeight: 700, color: T.ink2, marginTop: 8 } }, 'За выбранный период нет принятых данных'),
    ]);

    const m = buildModel(metric, pts, unit, { prodTarget, payTarget });
    const W = 1120, H = 300, padL = 56, padR = 18, padT = 18, padB = 40;
    const iw = W - padL - padR, ih = H - padT - padB;
    const n = pts.length, step = iw / n, bw = Math.min(34, step * 0.62);

    // Шкала Y
    let allVals = [];
    if (m.kind === 'bars-split') m.bars.forEach((b) => { allVals.push(b.total, b.plan); });
    else if (m.kind === 'stability') { allVals = m.vals.concat([m.hi, m.lo]); }
    else allVals = m.vals.slice();
    (m.ref || []).forEach((r) => allVals.push(r[0]));
    if (m.bands) { /* bands are % based, cap later */ }
    let maxV = Math.max(...allVals.filter((x) => x != null), 0);
    let minV = m.kind === 'line' || m.kind === 'stability' ? Math.min(...allVals.filter((x) => x != null), maxV) : 0;
    if (metric === 'plan') { maxV = Math.max(110, maxV); minV = Math.min(80, minV); }
    else if (m.kind === 'line' || m.kind === 'stability') { const pad = (maxV - minV) * 0.18 || maxV * 0.1 || 1; minV = Math.max(0, minV - pad); maxV = maxV + pad; }
    else { maxV = maxV * 1.14 || 1; }
    if (maxV === minV) maxV = minV + 1;
    const Y = (v) => padT + ih * (1 - (v - minV) / (maxV - minV));
    const X = (i) => padL + step * i + step / 2;

    // gridlines
    const ticks = 4, grid = [];
    for (let i = 0; i <= ticks; i++) { const v = minV + (maxV - minV) * i / ticks; grid.push({ v, y: Y(v) }); }

    const els = [];
    // зоны выполнения плана
    if (m.bands) m.bands.forEach((b, i) => { const y1 = Y(Math.min(b[1], maxV)), y2 = Y(Math.max(b[0], minV)); els.push(React.createElement('rect', { key: 'band' + i, x: padL, y: y1, width: iw, height: Math.max(0, y2 - y1), fill: b[2], opacity: .5 })); });
    // gridlines + подписи Y
    grid.forEach((g, i) => {
      els.push(React.createElement('line', { key: 'g' + i, x1: padL, x2: W - padR, y1: g.y, y2: g.y, stroke: T.lineSoft, strokeWidth: 1 }));
      els.push(React.createElement('text', { key: 'gy' + i, x: padL - 9, y: g.y + 4, textAnchor: 'end', fontSize: 11.5, fontWeight: 600, fill: T.ink3 }, fmtTick(g.v, metric)));
    });
    // коридор стабильности
    if (m.kind === 'stability') {
      els.push(React.createElement('rect', { key: 'corr', x: padL, y: Y(m.hi), width: iw, height: Math.max(0, Y(m.lo) - Y(m.hi)), fill: T.accent, opacity: .08 }));
      els.push(React.createElement('line', { key: 'mean', x1: padL, x2: W - padR, y1: Y(m.mean), y2: Y(m.mean), stroke: COL.mean, strokeWidth: 1.5, strokeDasharray: '6 5' }));
    }
    // референс-линии
    (m.ref || []).forEach((r, i) => { if (r[0] == null) return; const y = Y(r[0]); els.push(React.createElement('line', { key: 'r' + i, x1: padL, x2: W - padR, y1: y, y2: y, stroke: r[2], strokeWidth: 1.5, strokeDasharray: '6 5' })); els.push(React.createElement('text', { key: 'rt' + i, x: W - padR, y: y - 6, textAnchor: 'end', fontSize: 11.5, fontWeight: 700, fill: r[2] }, r[1])); });

    // данные
    if (m.kind === 'bars-split') {
      m.bars.forEach((b, i) => {
        const x = X(i) - bw / 2;
        const yN = Y(b.night), yD = Y(b.day + b.night), base = Y(0);
        if (b.night > 0) els.push(React.createElement('rect', { key: 'n' + i, x, y: yN, width: bw, height: base - yN, fill: COL.night, opacity: b.pending ? .45 : .92, rx: 3 }));
        if (b.day > 0) els.push(React.createElement('rect', { key: 'd' + i, x, y: yD, width: bw, height: yN - yD, fill: COL.day, opacity: b.pending ? .45 : .92, rx: 3 }));
        els.push(React.createElement('line', { key: 'p' + i, x1: x - 2, x2: x + bw + 2, y1: Y(b.plan), y2: Y(b.plan), stroke: COL.plan, strokeWidth: 2.2 }));
      });
    } else if (m.kind === 'bars') {
      m.vals.forEach((v, i) => { if (v == null) return; const x = X(i) - bw / 2; const y = Y(v); const c = m.colorByVal ? m.colorByVal(v) : m.color; els.push(React.createElement('rect', { key: 'b' + i, x, y, width: bw, height: Y(0) - y, fill: c, opacity: .9, rx: 3 })); });
    } else if (m.kind === 'stability') {
      m.vals.forEach((v, i) => { if (v == null) return; const out = v > m.hi || v < m.lo; const x = X(i) - bw / 2; const y = Y(v); els.push(React.createElement('rect', { key: 'b' + i, x, y, width: bw, height: Y(m.mean) - y > 0 ? Y(m.mean) - y : 0, fill: out ? T.crit : COL.day, opacity: out ? .85 : .5, rx: 3 })); els.push(React.createElement('circle', { key: 'c' + i, cx: X(i), cy: y, r: out ? 4 : 3, fill: out ? T.crit : T.accentDk })); });
    } else { // line
      const dvals = m.vals;
      let path = '', started = false;
      dvals.forEach((v, i) => { if (v == null) { started = false; return; } const cmd = started ? 'L' : 'M'; path += `${cmd}${X(i)},${Y(v)} `; started = true; });
      els.push(React.createElement('path', { key: 'ln', d: path, fill: 'none', stroke: m.color, strokeWidth: 2.6, strokeLinejoin: 'round', strokeLinecap: 'round' }));
      dvals.forEach((v, i) => { if (v == null) return; els.push(React.createElement('circle', { key: 'pt' + i, cx: X(i), cy: Y(v), r: 3.4, fill: '#fff', stroke: m.color, strokeWidth: 2.2 })); });
    }

    // подписи X (адаптивное прореживание)
    const everyX = n > 24 ? Math.ceil(n / 16) : 1;
    pts.forEach((p, i) => { if (i % everyX !== 0 && i !== n - 1) return; els.push(React.createElement('text', { key: 'xl' + i, x: X(i), y: H - padB + 18, textAnchor: 'middle', fontSize: 11, fontWeight: 600, fill: T.ink3 }, p.label)); });

    // hover-зоны
    pts.forEach((p, i) => { els.push(React.createElement('rect', { key: 'hz' + i, x: padL + step * i, y: padT, width: step, height: ih, fill: 'transparent', onMouseEnter: () => setHover(i), onMouseLeave: () => setHover(null), style: { cursor: 'crosshair' } })); });
    if (hover != null) { els.push(React.createElement('line', { key: 'hl', x1: X(hover), x2: X(hover), y1: padT, y2: padT + ih, stroke: T.ink3, strokeWidth: 1, strokeDasharray: '4 4' })); }

    const svg = React.createElement('svg', { key: 'svg', viewBox: `0 0 ${W} ${H}`, style: { width: '100%', height: 'auto', display: 'block' } }, els);

    // tooltip
    let tip = null;
    if (hover != null) {
      const p = pts[hover]; const left = (X(hover) / W) * 100;
      tip = React.createElement('div', { key: 'tip', style: Object.assign({ left: `calc(${left}% )` }, tipStyle, left > 60 ? { transform: 'translateX(-100%) translateX(-14px)' } : { transform: 'translateX(14px)' }) }, tooltipRows(metric, p, unit, m));
    }

    const legend = (m.legend || (m.ref || []).map((r) => [r[1], r[2], 'line'])).map((l, i) =>
      React.createElement('span', { key: i, style: { display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 700, color: T.ink2 } }, [
        React.createElement('span', { key: 's', style: l[2] === 'line' ? { width: 16, height: 0, borderTop: '2.4px ' + (l[1] === COL.mean || l[1] === T.target || l[1] === T.norm ? 'dashed' : 'solid') + ' ' + l[1] } : { width: 13, height: 13, borderRadius: 4, background: l[1] } }),
        l[0],
      ]));

    return React.createElement('div', { style: { position: 'relative' } }, [
      React.createElement('div', { key: 'lg', style: { display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 6, paddingLeft: 4 } }, legend),
      React.createElement('div', { key: 'yu', style: { fontSize: 11.5, fontWeight: 700, color: T.ink3, marginBottom: 2, paddingLeft: 4 } }, 'ось Y · ' + m.yUnit),
      svg, tip,
    ]);
  }

  function fmtTick(v, metric) {
    if (metric === 'plan' || metric === 'downtime') return CP.nf(v, 0) + '%';
    if (metric === 'pay') return CP.nf(v, 0);
    if (Math.abs(v) >= 100) return CP.nf(v, 0);
    return CP.nf(v, 1);
  }

  function tooltipRows(metric, p, unit, m) {
    const uMass = unit === 'kg' ? 'кг' : 'т', km = unit === 'kg' ? 1000 : 1, f = CP.nf;
    const row = (k, lbl, val, col) => React.createElement('div', { key: k, style: { display: 'flex', justifyContent: 'space-between', gap: 18, fontSize: 13 } }, [
      React.createElement('span', { key: 'l', style: { color: 'rgba(255,255,255,.7)', fontWeight: 600 } }, lbl),
      React.createElement('span', { key: 'v', className: 'num', style: { fontWeight: 800, color: col || '#fff' } }, val)]);
    const head = React.createElement('div', { key: 'h', style: { fontWeight: 800, fontSize: 13.5, marginBottom: 7, borderBottom: '1px solid rgba(255,255,255,.16)', paddingBottom: 6 } }, (p.date ? AN.fmtDate(p.date) : p.label));
    const rows = [head];
    if (metric === 'output') {
      rows.push(row('f', 'Факт', f(p.fact * km, 1) + NB + uMass));
      rows.push(row('pl', 'План', f(p.plan * km, 1) + NB + uMass));
      rows.push(row('d', 'День', f(p.dayFact * km, 1) + NB + uMass, '#bfe6cf'));
      rows.push(row('n', 'Ночь', f(p.nightFact * km, 1) + NB + uMass, '#bfe6cf'));
      if (p.planPct != null) rows.push(row('pp', 'Выполн. плана', f(p.planPct, 1) + '%', p.planPct >= 95 ? '#7fe0a6' : p.planPct >= 85 ? '#f0c969' : '#f0a0a0'));
    } else if (metric === 'plan') { rows.push(row('pp', 'Выполнение', f(p.planPct, 1) + '%')); rows.push(row('f', 'Факт', f(p.fact * km, 1) + NB + uMass)); rows.push(row('pl', 'План', f(p.plan * km, 1) + NB + uMass)); }
    else if (metric === 'avgDaily' || metric === 'avgMonthly' || metric === 'stability') {
      rows.push(row('f', metric === 'avgMonthly' ? 'Выпуск' : 'Выпуск', f(p.fact * km, 1) + NB + uMass));
      if (m.mean != null) { rows.push(row('mn', 'Среднее', f(m.mean, 1) + NB + uMass)); rows.push(row('dv', 'Отклонение', f((p.fact * km) - m.mean, 1) + NB + uMass + ' · ' + f(((p.fact * km - m.mean) / m.mean) * 100, 0) + '%', (p.fact * km) >= m.mean ? '#7fe0a6' : '#f0a0a0')); }
    } else if (metric === 'productivity') { rows.push(row('pr', 'Производит.', f(p.productivity, 1) + ' кг/ч·ч')); rows.push(row('f', 'Выпуск', f(p.fact * km, 1) + NB + uMass)); rows.push(row('mh', 'Чел·часы', f(p.mh, 0))); }
    else if (metric === 'pay') { rows.push(row('pt', 'ФОТ на тонну', f(p.payPerTon, 0) + ' ₽/т')); rows.push(row('pr', 'Производит.', p.productivity != null ? f(p.productivity, 1) + ' кг/ч·ч' : '—')); rows.push(row('f', 'Выпуск', f(p.fact * km, 1) + NB + uMass)); }
    else if (metric === 'downtime') { rows.push(row('d', 'Простой', f(p.downtimePct, 1) + '%')); rows.push(row('h', 'Часы простоя', f(p.dt, 1) + ' ч')); }
    if (p.anyPending) rows.push(React.createElement('div', { key: 'pend', style: { marginTop: 6, fontSize: 11.5, fontWeight: 700, color: '#f0c969' } }, '⚠ есть непринятые отчёты'));
    return rows;
  }

  const noDataStyle = { height: 280, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: T.ink3 };
  const tipStyle = { position: 'absolute', top: 10, background: 'rgba(20,30,24,.95)', color: '#fff', padding: '11px 14px', borderRadius: 12, minWidth: 180, boxShadow: '0 14px 34px rgba(0,0,0,.32)', pointerEvents: 'none', zIndex: 5, display: 'flex', flexDirection: 'column', gap: 5 };

  window.AnalyticsChart = AnalyticsChart;
})();
