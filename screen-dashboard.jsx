// Цех.Пульс — экран «Главная» (адаптация направления 3 под прототип). → window.ScreenDashboard
(function () {
  const A = window.A, CP = window.CP, { T } = A, CPIcon = window.CPIcon;
  const { useState } = React;

  const RANGES = [[7, '7 дней'], [30, '30 дней'], [90, '90 дней'], [365, 'Год']];

  // Метрики, которые можно вывести на график (выбираются кликом по KPI-карточке).
  const METRICS = {
    output:    { label: 'Выпуск по дням', color: T.accent, stack: true },
    prod:      { label: 'Производительность', color: T.blue,   field: 'prod',          unit: 'кг/ч·ч', dec: 1 },
    payroll:   { label: 'ФОТ на тонну',     color: T.violet, field: 'payrollPerTon', unit: 'тыс ₽/т', dec: 1 },
    defect:    { label: 'Брак',             color: '#d98324', field: 'defectPct',     unit: '%', dec: 1 },
    downtime:  { label: 'Часы простоя',     color: T.warn,   field: 'downtimeH',     unit: 'ч', dec: 1 },
    stability: { label: 'Выполнение плана', color: T.norm,   field: 'fulfillPct',    unit: '%', dec: 0 },
  };

  function Columns({ unit, metric = 'output' }) {
    const [range, setRange] = useState(30);
    const [hi, setHi] = useState(null);
    const isMonth = range === 365;
    let rows = CP.historyRange(range);
    if (isMonth) {
      // Год — агрегируем в месячные столбики (выпуск/план — сумма, ставки — среднее за рабочий день).
      const buckets = [];
      let cur = null;
      for (const d of rows) {
        if (!cur || cur.m !== d.m) { cur = { m: d.m, ds: CP.MONTHS_RU[d.m], day: 0, night: 0, plan: 0, prod: 0, defectPct: 0, downtimeH: 0, payrollPerTon: 0, fulfillPct: 0, c: 0 }; buckets.push(cur); }
        cur.day += d.day; cur.night += d.night; cur.plan += d.plan;
        cur.prod += d.prod; cur.defectPct += d.defectPct; cur.downtimeH += d.downtimeH; cur.payrollPerTon += d.payrollPerTon; cur.fulfillPct += d.fulfillPct; cur.c++;
      }
      rows = buckets.map((b) => ({ m: b.m, ds: b.ds, day: b.day, night: b.night, plan: b.plan, prod: b.prod / b.c, defectPct: b.defectPct / b.c, downtimeH: b.downtimeH / b.c, payrollPerTon: b.payrollPerTon / b.c, fulfillPct: b.fulfillPct / b.c, days: b.c }));
    }
    const n = rows.length;
    const M = METRICS[metric] || METRICS.output;
    const isOut = metric === 'output';
    const k = unit === 'kg' ? 1000 : 1;
    const fmtMass = (t) => CP.mass(t * 1000, unit);
    const val = (d) => (isOut ? d.day + d.night : d[M.field]);
    const fmtVal = (v) => (isOut ? fmtMass(v) : CP.nf(v, M.dec) + ' ' + M.unit);
    const avg = rows.reduce((s, d) => s + val(d), 0) / (n || 1);

    const W = 960, H = 250, padT = 16, padB = 26, padL = isOut ? 34 : 44, padR = 8;
    const innerW = W - padL - padR, innerH = H - padT - padB;
    const maxV = (isOut ? Math.max(...rows.map((d) => Math.max(d.day + d.night, d.plan))) : Math.max(...rows.map(val))) * (isOut ? 1.08 : 1.16);
    const cw = innerW / n, bw = Math.max(1.5, Math.min(34, cw * 0.66));
    const Y = (v) => padT + innerH * (1 - v / maxV);
    const cx = (i) => padL + cw * i + cw / 2;
    const axisFmt = (v) => (isOut ? CP.nf(v * k, 0) : CP.nf(v, maxV < 20 && M.dec > 0 ? 1 : 0));

    // линия плана (только для выпуска) + линия тренда (скользящее среднее)
    const planPts = rows.map((d, i) => `${cx(i).toFixed(1)},${Y(d.plan).toFixed(1)}`).join(' ');
    const win = Math.max(1, Math.round(n / 24));
    const trendPts = rows.map((d, i) => {
      let s = 0, c = 0;
      for (let j = Math.max(0, i - win); j <= Math.min(n - 1, i + win); j++) { s += val(rows[j]); c++; }
      return `${cx(i).toFixed(1)},${Y(s / c).toFixed(1)}`;
    }).join(' ');

    const labStep = n <= 16 ? 1 : Math.ceil(n / 9);

    const ho = hi != null ? rows[hi] : null;
    const hoTot = ho ? ho.day + ho.night : 0;
    const hoPct = ho && ho.plan ? (hoTot / ho.plan) * 100 : 0;
    const hoCol = hoPct >= 95 ? T.norm : hoPct >= 85 ? T.warn : T.crit;

    const legendItem = (col, label, line) => React.createElement('span', { key: label, style: { display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 700, color: T.ink2 } }, [
      line
        ? React.createElement('span', { key: 's', style: { width: 18, height: 0, borderTop: '2.5px ' + (line === 'dash' ? 'dashed' : 'solid') + ' ' + col, borderRadius: 2 } })
        : React.createElement('span', { key: 's', style: { width: 13, height: 13, borderRadius: 4, background: col } }),
      label,
    ]);

    const svg = React.createElement('svg', { key: 'svg', viewBox: `0 0 ${W} ${H}`, style: { width: '100%', height: 'auto', display: 'block' }, onMouseLeave: () => setHi(null) }, [
      // горизонтальная сетка + подписи Y
      ...[0.25, 0.5, 0.75, 1].map((f, i) => React.createElement('g', { key: 'g' + i }, [
        React.createElement('line', { key: 'l', x1: padL, x2: W - padR, y1: Y(maxV * f), y2: Y(maxV * f), stroke: T.lineSoft, strokeWidth: 1 }),
        React.createElement('text', { key: 't', x: padL - 6, y: Y(maxV * f) + 4, textAnchor: 'end', fontSize: 10.5, fontWeight: 600, fill: T.ink3 }, axisFmt(maxV * f)),
      ])),
      // столбики
      ...rows.map((d, i) => {
        const x = cx(i) - bw / 2, act = hi === i, r = Math.min(4, bw / 2);
        if (isOut) {
          const dayH = innerH * (d.day / maxV), nightH = innerH * (d.night / maxV);
          const dayY = padT + innerH - dayH, nightY = dayY - nightH;
          return React.createElement('g', { key: 'b' + i, opacity: hi == null || act ? 1 : 0.62 }, [
            React.createElement('rect', { key: 'd', x, y: dayY, width: bw, height: Math.max(0, dayH), rx: r, fill: T.accent }),
            d.night > 0 && React.createElement('rect', { key: 'n', x, y: nightY, width: bw, height: Math.max(0, nightH), rx: r, fill: T.blue }),
            act && React.createElement('rect', { key: 'o', x: x - 1.5, y: nightY - 1.5, width: bw + 3, height: Math.max(0, dayH + nightH) + 3, rx: r + 1.5, fill: 'none', stroke: T.ink, strokeWidth: 1.5 }),
          ]);
        }
        const v = val(d), bh = innerH * (v / maxV), by = padT + innerH - bh;
        return React.createElement('g', { key: 'b' + i, opacity: hi == null || act ? 1 : 0.55 }, [
          React.createElement('rect', { key: 'r', x, y: by, width: bw, height: Math.max(0, bh), rx: r, fill: M.color }),
          act && React.createElement('rect', { key: 'o', x: x - 1.5, y: by - 1.5, width: bw + 3, height: Math.max(0, bh) + 3, rx: r + 1.5, fill: 'none', stroke: T.ink, strokeWidth: 1.5 }),
        ]);
      }),
      // план (только выпуск) и тренд
      isOut && React.createElement('polyline', { key: 'plan', points: planPts, fill: 'none', stroke: T.ink2, strokeWidth: 2, strokeDasharray: '5 4', strokeLinejoin: 'round', opacity: 0.8 }),
      n > 10 && React.createElement('polyline', { key: 'trend', points: trendPts, fill: 'none', stroke: isOut ? T.violet : T.ink2, strokeWidth: 2.5, strokeDasharray: isOut ? null : '5 4', strokeLinejoin: 'round', strokeLinecap: 'round', opacity: isOut ? 1 : 0.85 }),
      // подписи оси X
      ...rows.map((d, i) => (i % labStep === 0 || i === n - 1) && React.createElement('text', { key: 'x' + i, x: cx(i), y: H - 8, textAnchor: 'middle', fontSize: 10.5, fontWeight: i === n - 1 ? 800 : 600, fill: i === n - 1 ? T.ink : T.ink3 }, isMonth || n > 90 ? CP.MONTHS_RU[d.m] : d.ds)),
      // прозрачные зоны наведения
      ...rows.map((d, i) => React.createElement('rect', { key: 'h' + i, x: padL + cw * i, y: padT, width: cw, height: innerH, fill: 'transparent', onMouseEnter: () => setHi(i) })),
    ]);

    const tipRows = isOut
      ? [
          ...[['День', ho && ho.day, T.accent], ['Ночь', ho && ho.night, T.blue]].map(([l, v, c]) =>
            React.createElement('div', { key: l, style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, margin: '2px 0' } }, [
              React.createElement('span', { key: 's', style: { width: 9, height: 9, borderRadius: 3, background: c } }),
              React.createElement('span', { key: 'l', style: { flex: 1, opacity: 0.8 } }, l),
              React.createElement('span', { key: 'v', className: 'num', style: { fontWeight: 800 } }, fmtMass(v || 0)),
            ])),
          React.createElement('div', { key: 'sep', style: { height: 1, background: 'rgba(255,255,255,.18)', margin: '7px 0' } }),
          React.createElement('div', { key: 'tot', style: { display: 'flex', justifyContent: 'space-between', gap: 14, fontSize: 13.5, fontWeight: 800 } }, [
            React.createElement('span', { key: 'l' }, 'Итог'), React.createElement('span', { key: 'v', className: 'num' }, fmtMass(hoTot))]),
          React.createElement('div', { key: 'pl', style: { display: 'flex', justifyContent: 'space-between', gap: 14, fontSize: 12.5, fontWeight: 600, opacity: 0.8, marginTop: 2 } }, [
            React.createElement('span', { key: 'l' }, 'План ' + fmtMass(ho ? ho.plan : 0)),
            React.createElement('span', { key: 'v', style: { color: hoCol, fontWeight: 800 } }, CP.nf(hoPct, 0) + '%')]),
        ]
      : [
          React.createElement('div', { key: 'm', style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 } }, [
            React.createElement('span', { key: 's', style: { width: 9, height: 9, borderRadius: 3, background: M.color } }),
            React.createElement('span', { key: 'l', style: { flex: 1, opacity: 0.85 } }, M.label),
            React.createElement('span', { key: 'v', className: 'num', style: { fontWeight: 800, fontSize: 15 } }, ho ? fmtVal(val(ho)) : ''),
          ]),
          React.createElement('div', { key: 'a', style: { display: 'flex', justifyContent: 'space-between', gap: 14, fontSize: 12, fontWeight: 600, opacity: 0.75, marginTop: 4 } }, [
            React.createElement('span', { key: 'l' }, 'Среднее ' + fmtVal(avg)),
            ho && React.createElement('span', { key: 'v', style: { fontWeight: 800 } }, (val(ho) >= avg ? '+' : '') + CP.nf(val(ho) - avg, M.dec)),
          ]),
        ];

    const tip = ho && React.createElement('div', {
      key: 'tip',
      style: {
        position: 'absolute', left: (cx(hi) / W * 100) + '%', top: (Y(isOut ? hoTot : val(ho)) / H * 100) + '%',
        transform: 'translate(-50%,calc(-100% - 12px))', pointerEvents: 'none', zIndex: 5,
        background: T.ink, color: '#fff', borderRadius: 12, padding: '10px 13px', minWidth: 150,
        boxShadow: '0 10px 26px rgba(0,0,0,.28)', whiteSpace: 'nowrap',
      },
    }, [
      React.createElement('div', { key: 'd', style: { fontSize: 12.5, fontWeight: 800, opacity: 0.85, marginBottom: 7 } }, isMonth ? ho.ds + ' 2026' : ho.ds + '.2026'),
      ...tipRows,
    ]);

    const rangeSel = React.createElement('div', { style: { display: 'flex', gap: 6 } }, RANGES.map(([v, l]) =>
      React.createElement('button', { key: v, onClick: () => { setRange(v); setHi(null); }, className: 'cp-btn ' + (range === v ? 'primary' : 'ghost') + ' sm' }, l)));

    const legend = isOut
      ? [legendItem(T.accent, 'Дневная смена'), legendItem(T.blue, 'Ночная смена'), legendItem(T.ink2, 'План', 'dash'), legendItem(T.violet, 'Тренд', 'solid')]
      : [legendItem(M.color, M.label), legendItem(T.ink2, 'Тренд (среднее)', 'dash')];

    return React.createElement(A.Card, { title: isOut ? 'Выпуск по дням' : M.label + ' · по дням', right: rangeSel }, [
      React.createElement('div', { key: 'leg', style: { display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 } }, [
        ...legend,
        React.createElement('span', { key: 'sp', style: { flex: 1 } }),
        React.createElement('span', { key: 'cnt', style: { fontSize: 12.5, fontWeight: 600, color: T.ink3 } }, isMonth ? n + ' месяцев' : n + ' рабочих дней'),
      ]),
      React.createElement('div', { key: 'wrap', style: { position: 'relative' } }, [svg, tip]),
    ]);
  }

  function ScreenDashboard({ role, scope, unit, reports, go }) {
    const [metric, setMetric] = useState('output');
    const t = CP.totals(scope);
    const ringPct = Math.min(100, t.planPct || 0);
    const ringCol = ringPct >= 95 ? T.norm : ringPct >= 85 ? T.warn : T.crit;
    const problems = CP.sections.filter((s) => s.status !== 'norm');
    // Дневная сводка: переработанный металл (общий выпуск) и годная готовая продукция.
    const grossT = t.fact;                                   // переработанный металл — весь выпуск
    const goodT = Math.max(0, t.fact - t.defect - t.rework); // готовая продукция — принято ОТК
    const goodPct = grossT > 0 ? (goodT / grossT) * 100 : 0; // выход готовой продукции
    const scopeLabel = scope === 'DAY' ? 'дневная смена' : scope === 'NIGHT' ? 'ночная смена' : 'день + ночь';
    const open = reports.filter((r) => r.status !== 'APPROVED' && r.status !== 'CANCELLED');
    const dayT = t.factDay, nightT = t.factNight, sumDN = dayT + nightT;

    // Индекс стабильности: насколько ровно цех держит план по дням (1 − коэф. вариации).
    const ff = CP.daily.map((d) => (d.plan > 0 ? (d.day + d.night) / d.plan : 1));
    const mean = ff.reduce((a, b) => a + b, 0) / ff.length;
    const sd = Math.sqrt(ff.reduce((a, b) => a + (b - mean) ** 2, 0) / ff.length);
    const stability = Math.max(0, Math.min(100, (1 - (mean > 0 ? sd / mean : 0)) * 100));
    const stabSt = stability >= 90 ? 'norm' : stability >= 80 ? 'warn' : 'crit';

    const kpis = [
      { metric: 'output', lbl: 'Общий выпуск', icon: 'box', col: T.accent, val: CP.mass(t.fact, unit, false), unit: CP.unitLabel(unit), sub: 'План ' + CP.mass(t.plan, unit) },
      { metric: 'prod', lbl: 'Производительность', icon: 'people', col: T.blue, val: CP.nf(t.productivity, 1), unit: 'кг/ч·ч', sub: CP.nf(t.mh, 0) + ' человеко-часов' },
      { metric: 'payroll', lbl: 'ФОТ на тонну', icon: 'chart', col: T.violet, val: CP.nf(t.payrollPerTon / 1000, 1), unit: 'тыс ₽/т', sub: 'ФОТ ' + CP.nf(t.payroll / 1000, 0) + ' тыс ₽' },
      { metric: 'defect', lbl: 'Брак', icon: 'alert', col: t.defectPct <= 3 ? T.norm : T.warn, val: CP.nf(t.defectPct, 1), unit: '%', sub: CP.mass(t.defect, 'kg'), st: t.defectPct <= 3 ? 'norm' : 'warn' },
      { metric: 'downtime', lbl: 'Часы простоя', icon: 'clock', col: t.downtime > 6 ? T.warn : T.norm, val: CP.nf(t.downtime, 1), unit: 'ч', sub: 'по 4 участкам', st: t.downtime > 6 ? 'warn' : 'norm' },
      { metric: 'stability', lbl: 'Стабильность', icon: 'gauge', col: A.STC[stabSt], val: CP.nf(stability, 1), unit: '%', sub: 'ровность плана за 10 дней', st: stabSt },
    ];

    return React.createElement(React.Fragment, {}, [
      // hero
      React.createElement('div', { key: 'hero', style: { display: 'grid', gridTemplateColumns: '340px 1fr', gap: 20 } }, [
        React.createElement(A.Card, { key: 'ring', style: { padding: 24, display: 'flex', alignItems: 'center', gap: 20 } },
          React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 20 } }, [
            React.createElement(A.Ring, { key: 'r', pct: ringPct, color: ringCol, size: 130 }, CP.nf(ringPct, 0) + '%'),
            React.createElement('div', { key: 'tx' }, [
              React.createElement('div', { key: 'a', style: { fontSize: 15, color: T.ink2, fontWeight: 700 } }, 'Выполнение плана'),
              React.createElement('div', { key: 'b', style: { fontSize: 21, fontWeight: 800, margin: '4px 0 10px', letterSpacing: '-.02em' } }, CP.mass(t.fact, unit) + ' из ' + CP.mass(t.plan, unit)),
              React.createElement(A.StatusPill, { key: 'c', st: ringPct >= 95 ? 'norm' : ringPct >= 85 ? 'warn' : 'crit' }),
            ]),
          ])),
        React.createElement(A.Card, { key: 'sum', style: { padding: 0, overflow: 'hidden', border: 'none', position: 'relative', background: 'linear-gradient(135deg, ' + T.accent + ' 0%, ' + T.accentDk + ' 100%)', color: '#fff', boxShadow: '0 16px 40px -12px ' + T.accent + '99' } }, [
          React.createElement('div', { key: 'dec', style: { position: 'absolute', top: -70, right: -50, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,.10)', pointerEvents: 'none' } }),
          React.createElement('div', { key: 'dec2', style: { position: 'absolute', bottom: -90, right: 80, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,.06)', pointerEvents: 'none' } }),
          React.createElement('div', { key: 'in', style: { position: 'relative', padding: '24px 28px', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center' } }, [
            React.createElement('div', { key: 'h', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 } }, [
              React.createElement('div', { key: 'l', style: { display: 'flex', alignItems: 'center', gap: 10 } }, [
                React.createElement('span', { key: 'i', style: { width: 38, height: 38, borderRadius: 12, background: 'rgba(255,255,255,.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' } }, React.createElement(CPIcon, { name: 'box', size: 21, stroke: 2.3 })),
                React.createElement('div', { key: 't' }, [
                  React.createElement('div', { key: 'a', style: { fontWeight: 800, fontSize: 16.5, letterSpacing: '-.01em' } }, 'Дневная сводка'),
                  React.createElement('div', { key: 'b', style: { fontSize: 12.5, fontWeight: 600, opacity: .8 } }, CP.meta.dateShort + ' · ' + scopeLabel),
                ]),
              ]),
              React.createElement('div', { key: 'go', onClick: () => go('shifts'), style: { cursor: 'pointer', fontWeight: 700, fontSize: 13, opacity: .9, display: 'flex', alignItems: 'center', gap: 4 } }, 'к сменам →'),
            ]),
            React.createElement('div', { key: 'main' }, [
              React.createElement('div', { key: 'l', style: { fontSize: 14, fontWeight: 700, opacity: .85, marginBottom: 4 } }, 'Готовая продукция'),
              React.createElement('div', { key: 'v', style: { display: 'flex', alignItems: 'baseline', gap: 8 } }, [
                React.createElement('span', { key: 'a', className: 'num', style: { fontSize: 56, fontWeight: 800, letterSpacing: '-.03em', lineHeight: .95 } }, CP.mass(goodT, unit, false)),
                React.createElement('span', { key: 'u', style: { fontSize: 22, fontWeight: 700, opacity: .85 } }, CP.unitLabel(unit)),
              ]),
            ]),
            React.createElement('div', { key: 'foot', style: { display: 'flex', alignItems: 'stretch', gap: 14, marginTop: 20, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,.22)' } }, [
              React.createElement('div', { key: 'g1', style: { flex: 1 } }, [
                React.createElement('div', { key: 'l', style: { fontSize: 12.5, fontWeight: 600, opacity: .8 } }, 'Переработано металла'),
                React.createElement('div', { key: 'v', className: 'num', style: { fontSize: 22, fontWeight: 800, marginTop: 2 } }, CP.mass(grossT, unit, false) + ' ' + CP.unitLabel(unit)),
              ]),
              React.createElement('div', { key: 'sep', style: { width: 1, background: 'rgba(255,255,255,.22)' } }),
              React.createElement('div', { key: 'g2', style: { flex: 1 } }, [
                React.createElement('div', { key: 'l', style: { fontSize: 12.5, fontWeight: 600, opacity: .8 } }, 'Выход готовой'),
                React.createElement('div', { key: 'v', className: 'num', style: { fontSize: 22, fontWeight: 800, marginTop: 2 } }, CP.nf(goodPct, 1) + '%'),
              ]),
            ]),
          ]),
        ]),
      ]),
      // KPI — клик меняет метрику на графике «Выпуск по дням»
      React.createElement('div', { className: 'cp-grid-kpi', key: 'kpi' }, kpis.map((k, i) => {
        const on = metric === k.metric;
        return React.createElement('div', {
          className: 'cp-kpi', key: i, role: 'button', tabIndex: 0,
          onClick: () => setMetric(k.metric),
          onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMetric(k.metric); } },
          style: {
            cursor: 'pointer', transition: 'box-shadow .15s, border-color .15s, transform .15s',
            border: '2px solid ' + (on ? k.col : 'transparent'),
            boxShadow: on ? '0 10px 26px -10px ' + k.col + 'aa' : '0 1px 0 rgba(0,0,0,.02)',
            background: on ? k.col + '0d' : T.panel,
            transform: on ? 'translateY(-2px)' : 'none',
          },
        }, [
          React.createElement('div', { className: 'cp-kchip', key: 'c', style: { background: k.col + (on ? '2e' : '1f'), color: k.col } }, React.createElement(CPIcon, { name: k.icon, size: 24, stroke: 2.2 })),
          React.createElement('div', { key: 'v', style: { minWidth: 0, flex: 1 } }, [
            React.createElement('div', { className: 'cp-klbl', key: 'l', style: { display: 'flex', alignItems: 'center', gap: 6 } }, [k.lbl, on && React.createElement('span', { key: 'd', style: { width: 7, height: 7, borderRadius: '50%', background: k.col, flex: '0 0 auto' } })]),
            React.createElement('div', { key: 'val', style: { marginTop: 2 } }, [React.createElement('span', { className: 'cp-kval num', key: 'a', style: { color: k.st ? A.STC[k.st] : T.ink } }, k.val), React.createElement('span', { className: 'cp-ku', key: 'u' }, k.unit)]),
            React.createElement('div', { className: 'cp-ksub', key: 's' }, on ? 'показано на графике ↓' : k.sub),
          ]),
        ]);
      })),
      // charts
      React.createElement('div', { key: 'charts', style: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 } }, [
        React.createElement(Columns, { key: 'col', scope, unit, metric }),
        React.createElement(A.Card, { key: 'dn', title: 'День и Ночь сегодня' },
          React.createElement('div', {}, [
            ...[['День', dayT, T.accent, 'sun'], ['Ночь', nightT, T.blue, 'moon']].map(([l, v, c, ic], i) =>
              React.createElement('div', { key: i, style: { marginBottom: 16 } }, [
                React.createElement('div', { key: 'r', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 } }, [
                  React.createElement('span', { key: 'l', style: { display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: T.ink2 } }, [React.createElement(CPIcon, { name: ic, size: 19, key: 'i', style: { color: c } }), l]),
                  React.createElement('span', { key: 'v', className: 'num', style: { fontSize: 21, fontWeight: 800 } }, CP.mass(v, unit))]),
                React.createElement('div', { key: 'b', className: 'cp-bar', style: { height: 16 } }, React.createElement('i', { style: { width: (v / sumDN) * 100 + '%', background: c, borderRadius: 8 } }))])),
            React.createElement('div', { key: 'dyn', style: { marginTop: 18, paddingTop: 16, borderTop: '1px solid ' + T.lineSoft, display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
              React.createElement('span', { key: 'l', style: { fontWeight: 700, color: T.ink2, fontSize: 14 } }, 'Динамика за 10 дней'),
              React.createElement('span', { key: 'v', style: { color: T.norm, fontWeight: 800, fontSize: 15, display: 'flex', alignItems: 'center', gap: 3 } }, [React.createElement(CPIcon, { name: 'arrowUp', size: 16, stroke: 3, key: 'i' }), '4,2%'])]),
          ])),
      ]),
      // attention row
      React.createElement('div', { key: 'att', style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 } }, [
        React.createElement(A.Card, { key: 'prob', pad: false, title: 'Проблемные участки', right: React.createElement('span', { onClick: () => go('sections'), style: { cursor: 'pointer', color: T.accentDk } }, 'все →') },
          React.createElement('div', {}, problems.map((s, i) => {
            const kp = CP.sectionKpi(s, scope);
            return React.createElement('div', { className: 'cp-row', key: i, style: { padding: '14px 22px', cursor: 'pointer' }, onClick: () => go('sections') }, [
              React.createElement('div', { key: 'm', style: { flex: 1, minWidth: 0 } }, [
                React.createElement('div', { key: 'a', style: { fontWeight: 800 } }, [React.createElement('span', { className: 'cp-code', key: 'c', style: { fontSize: 15 } }, s.code), ' ', React.createElement('span', { key: 't', style: { color: T.ink2, fontWeight: 700, fontSize: 14 } }, s.type)]),
                React.createElement('div', { key: 'b', style: { fontSize: 12.5, color: T.crit, fontWeight: 700, marginTop: 2 } }, s.note)]),
              React.createElement(A.StatusPill, { key: 's', st: s.status, sm: true })]);
          }))),
        React.createElement(A.Card, { key: 'open', pad: false, title: 'Незакрытые смены', right: React.createElement('span', { onClick: () => go('shifts'), style: { cursor: 'pointer', color: T.accentDk } }, 'все →') },
          React.createElement('div', {}, open.slice(0, 3).map((o, i) =>
            React.createElement('div', { className: 'cp-row', key: i, style: { padding: '14px 22px', cursor: 'pointer' }, onClick: () => go('shifts') }, [
              React.createElement(A.Tag, { key: 'sh', color: o.shift === 'DAY' ? 'blue' : 'ink' }, o.shift === 'DAY' ? 'ДЕНЬ' : 'НОЧЬ'),
              React.createElement('div', { key: 'm', style: { flex: 1, minWidth: 0 } }, [React.createElement('div', { key: 'a', style: { fontWeight: 800 } }, [React.createElement('span', { className: 'cp-code', key: 'c', style: { fontSize: 15 } }, o.section), ' ', React.createElement('span', { key: 'd', style: { color: T.ink3, fontWeight: 600, fontSize: 13 } }, o.dateShort)]), React.createElement('div', { key: 'b', style: { fontSize: 12.5, color: T.ink2 } }, o.resp)]),
              React.createElement(A.Tag, { key: 'st', color: o.status === 'DRAFT' ? 'warn' : 'ink' }, CP.ST_LABEL[o.status])]))),
        ),
        React.createElement(A.Card, { key: 'req', pad: false, title: 'Активные заявки', right: React.createElement('span', { onClick: () => go('requests'), style: { cursor: 'pointer', color: T.accentDk } }, 'все →') },
          React.createElement('div', {}, CP.requests.slice(0, 3).map((r, i) =>
            React.createElement('div', { className: 'cp-row', key: i, style: { padding: '14px 22px', cursor: 'pointer' }, onClick: () => go('requests') }, [
              React.createElement('div', { key: 'm', style: { flex: 1, minWidth: 0 } }, [React.createElement('div', { key: 'a', style: { fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 14.5 } }, r.item), React.createElement('div', { key: 'b', style: { fontSize: 12.5, color: T.ink2, marginTop: 2 } }, [React.createElement('span', { className: 'cp-code', key: 'c', style: { fontSize: 12.5 } }, r.section), ' · ', CP.RR_TYPE[r.type]])]),
              r.priority === 1 && React.createElement(A.Tag, { key: 'p', color: 'crit' }, '!'),
              React.createElement(A.Tag, { key: 'st', color: r.status === 'NEW' ? 'accent' : 'ink' }, CP.RR_STATUS[r.status])]))),
        ),
      ]),
    ]);
  }

  window.ScreenDashboard = ScreenDashboard;
  window.CPColumns = Columns;
})();
