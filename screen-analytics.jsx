// Цех.Пульс — экран «Аналитика»: фильтры · KPI-карточки · динамика · потенциал · таблица. → window.ScreenAnalytics
(function () {
  const A = window.A, CP = window.CP, T = A.T, CPIcon = window.CPIcon, AN = CP.AN;
  const { useState, useEffect, useMemo } = React;
  const NB = '\u202F';

  const MASTER_ALLOWED = ['У-1.2', 'У-1.3', 'У-1.4', 'У-1.5']; // демо: закреплённые за мастером участки

  // ── Метрики (ключ → заголовок графика + формула для tooltip) ──
  const METRICS = {
    output: { t: 'Динамика выпуска', icon: 'box', formula: 'Сумма принятого фактического выпуска по дням/месяцам периода.', col: T.accent },
    plan: { t: 'Выполнение плана', icon: 'gauge', formula: 'факт ÷ план × 100%. Порог: ≥95% — норма, 85–95% — внимание, <85% — критично.', col: T.norm },
    avgDaily: { t: 'Среднесуточный выпуск', icon: 'chart', formula: 'выпуск ÷ число производственных дней с принятыми отчётами (календарные простои не учитываются).', col: T.accent },
    avgMonthly: { t: 'Среднемесячный выпуск', icon: 'layers', formula: 'выпуск ÷ число месяцев с принятыми данными.', col: T.accent },
    stability: { t: 'Стабильность производства', icon: 'flame', formula: '100% − коэф. вариации (σ ÷ среднее × 100%). Чем меньше разброс выпуска, тем выше стабильность.', col: T.accent },
    productivity: { t: 'Производительность', icon: 'people', formula: 'фактический выпуск (кг) ÷ человеко-часы. Сравнение — с историей и нормативом этого же участка.', col: T.blue },
    pay: { t: 'ФОТ на тонну', icon: 'chart', formula: 'ФОТ ÷ выпуск (т). Снижение ₽/т не является благом, если растёт брак или падает выпуск.', col: T.violet },
    downtime: { t: 'Динамика простоя', icon: 'clock', formula: 'время простоя ÷ плановое доступное время × 100%. Порог: ≤3% — норма, 3–7% — внимание, >7% — критично.', col: T.warn },
  };

  function deltaChip(d, invert) {
    if (d == null) return React.createElement('span', { style: { fontSize: 12.5, fontWeight: 700, color: T.ink3 } }, '— нет базы');
    const up = d >= 0, good = invert ? !up : up;
    const col = Math.abs(d) < 0.05 ? T.ink3 : good ? T.norm : T.crit;
    return React.createElement('span', { className: 'num', style: { display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12.5, fontWeight: 800, color: col } }, [
      React.createElement(CPIcon, { key: 'i', name: up ? 'arrowUp' : 'arrowDown', size: 13, stroke: 2.8 }),
      (up ? '+' : '') + CP.nf(d, 1) + '%']);
  }

  function Skel({ h, style }) { return React.createElement('div', { className: 'cp-skel', style: Object.assign({ height: h, borderRadius: 12 }, style) }); }

  function ScreenAnalytics({ unit: unit0, role, go }) {
    const [unit, setUnit] = useState(unit0 || 't');
    const [f, setF] = useState({ mode: 'month', year: 2026, month: 6, from: '2026-06-01', to: '2026-06-12', shift: 'ALL', section: 'ALL' });
    const [metric, setMetric] = useState('output');
    const [chartRange, setChartRange] = useState(30); // 7 | 30 | 90 (дни) | 'year' (месяцы) | 'custom' — только для графика
    const [chartFrom, setChartFrom] = useState((function () { const t = new Date(AN.DATA_END + 'T00:00:00'); t.setDate(t.getDate() - 29); const y = t.getFullYear(), m = String(t.getMonth() + 1).padStart(2, '0'), d = String(t.getDate()).padStart(2, '0'); return y + '-' + m + '-' + d; })());
    const [chartTo, setChartTo] = useState(AN.DATA_END);
    const [loading, setLoading] = useState(false);
    const [exp, setExp] = useState(null); // null | 'run' | 'done' | 'err'
    const allowed = role === 'master' ? MASTER_ALLOWED : null;

    useEffect(() => { setLoading(true); const t = setTimeout(() => setLoading(false), 420); return () => clearTimeout(t); }, [f.mode, f.year, f.month, f.from, f.to, f.shift, f.section]);

    const set = (patch) => setF((o) => Object.assign({}, o, patch));
    const range = AN.periodRange(f);
    const S = useMemo(() => AN.summary(f), [f.mode, f.year, f.month, f.from, f.to, f.shift, f.section]);
    const mAll = useMemo(() => AN.monthlyAll(f), [f.shift, f.section]);
    const prodTarget = mean(mAll.map((x) => x.productivity));
    const payTarget = mean(mAll.map((x) => x.payPerTon));

    const cur = S.cur, prev = S.prev, km = unit === 'kg' ? 1000 : 1, uMass = unit === 'kg' ? 'кг' : 'т', f2 = CP.nf;
    const hasData = cur.nRec > 0 && cur.prodDays > 0;
    const invalidRange = f.mode === 'custom' && f.from > f.to;

    // ── Активные фильтры (подпись) ──
    const filterLabel = [CP.meta.shop.split(' — ')[0], range.label, f.shift === 'ALL' ? 'Все смены' : f.shift === 'DAY' ? 'Дневная смена' : 'Ночная смена', f.section === 'ALL' ? 'Все участки' : f.section].join(' · ');

    // ── KPI карточки ──
    const planColor = cur.planPct == null ? T.ink : cur.planPct >= 95 ? T.norm : cur.planPct >= 85 ? T.warn : T.crit;
    const dtColor = cur.downtimePct == null ? T.ink : cur.downtimePct <= 3 ? T.norm : cur.downtimePct <= 7 ? T.warn : T.crit;
    const stColor = !S.st ? T.ink : S.st.pct >= 75 ? T.norm : S.st.pct >= 60 ? T.warn : T.crit;
    const cards = [
      { k: 'output', icon: 'box', col: T.accent, label: 'Выпуск за период', val: hasData ? CP.mass(cur.fact, unit, false) : '—', u: uMass, foot: deltaChip(AN.delta(cur.fact, prev.fact)), footPre: 'к «' + range.prevLabel + '»' },
      { k: 'plan', icon: 'gauge', col: planColor, label: 'Выполнение плана', val: cur.planPct == null ? '—' : f2(cur.planPct, 1), u: '%', valCol: planColor, foot: ppChip(cur.planPct, prev.planPct), footPre: 'план ' + CP.mass(cur.plan, unit, false) + ' / факт ' + CP.mass(cur.fact, unit, false) + NB + uMass },
      { k: 'avgDaily', icon: 'chart', col: T.accent, label: 'Среднесуточный выпуск', val: cur.avgDaily == null ? '—' : CP.mass(cur.avgDaily, unit, false), u: uMass + '/сут', foot: deltaChip(AN.delta(cur.avgDaily, prev.avgDaily)), footPre: cur.prodDays + ' произв. дн.' },
      { k: 'avgMonthly', icon: 'layers', col: T.accent, label: 'Среднемесячный выпуск', val: S.avgMonthly == null ? '—' : CP.mass(S.avgMonthly, unit, false), u: uMass, foot: React.createElement('span', { style: { fontSize: 12, color: T.ink3, fontWeight: 700 } }, S.avgMonthlyBase) },
      { k: 'stability', icon: 'flame', col: stColor, label: 'Стабильность выпуска', val: !S.st ? 'Недост. данных' : f2(S.st.pct, 0), u: S.st ? '%' : '', valCol: stColor, small: !S.st, foot: S.st ? React.createElement('span', { style: { fontSize: 12.5, color: T.ink2, fontWeight: 700 } }, 'разброс выпуска ' + f2(S.st.cov, 0) + '%') : React.createElement('span', { style: { fontSize: 12, color: T.ink3, fontWeight: 700 } }, '< 3 наблюдений') },
      { k: 'productivity', icon: 'people', col: T.blue, label: 'Производительность', val: cur.productivity == null ? '—' : f2(cur.productivity, 1), u: 'кг/ч·ч', foot: deltaChip(AN.delta(cur.productivity, prev.productivity)), footPre: 'норматив ' + (prodTarget ? f2(prodTarget, 1) : '—') },
      { k: 'pay', icon: 'chart', col: T.violet, label: 'ФОТ на тонну', val: cur.payPerTon == null ? '—' : f2(cur.payPerTon, 0), u: '₽/т', foot: deltaChip(AN.delta(cur.payPerTon, prev.payPerTon), true), footPre: 'среднее ' + (payTarget ? f2(payTarget, 0) : '—') + ' ₽/т' },
      { k: 'downtime', icon: 'clock', col: dtColor, label: 'Простой', val: cur.downtimePct == null ? '—' : f2(cur.downtimePct, 1), u: '%', valCol: dtColor, foot: deltaChip(AN.delta(cur.downtimePct, prev.downtimePct), true), footPre: f2(cur.dt, 1) + ' ч простоя' },
    ];

    // ── Потенциал роста (цех) ──
    const potRows = AN.sectionRows(f).rows.filter((r) => (!allowed || allowed.includes(r.s.code)));
    const potSum = potRows.reduce((a, r) => a + (r.growth.enough ? r.growth.periodKg : 0), 0);
    const potPct = cur.fact > 0 ? potSum / cur.fact * 100 : null;
    const facTally = {};
    potRows.forEach((r) => { if (r.growth.enough && r.growth.perDay > 0) AN.factors(f, r.s.code).forEach((x) => { facTally[x.t] = (facTally[x.t] || 0) + 1; }); });
    const topFactors = Object.entries(facTally).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const exportNow = (fmt) => {
      setExp('run');
      setTimeout(() => {
        try { doExport(fmt, f, unit, S, AN.sectionRows(f).rows.filter((r) => (!allowed || allowed.includes(r.s.code))), range, filterLabel); setExp('done'); setTimeout(() => setExp(null), 1600); A.toast('Экспорт ' + fmt.toUpperCase() + ' сформирован', 'norm'); }
        catch (e) { setExp('err'); setTimeout(() => setExp(null), 2200); A.toast('Ошибка формирования экспорта', 'crit'); }
      }, 700);
    };

    // ── Панель фильтров ──
    const selStyle = { appearance: 'none', WebkitAppearance: 'none', border: '1.5px solid ' + T.line, background: T.panel, borderRadius: 11, padding: '10px 32px 10px 13px', font: 'inherit', fontSize: 14, fontWeight: 700, color: T.ink, cursor: 'pointer', minHeight: 44, backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' fill='none' stroke='%235a675f' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M3 5l4 4 4-4'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 11px center' };
    const dateStyle = { border: '1.5px solid ' + T.line, background: T.panel, borderRadius: 11, padding: '10px 12px', font: 'inherit', fontSize: 14, fontWeight: 700, color: T.ink, minHeight: 44 };
    const monthOpts = AN.monthsWithData.filter((x) => x.y === f.year);

    const filterBar = React.createElement(A.Card, { key: 'flt', pad: false }, React.createElement('div', { style: { padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 } }, [
      React.createElement('div', { key: 'r1', style: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } }, [
        React.createElement(A.Seg, { key: 'mode', acc: true, options: [{ v: 'month', label: 'Месяц' }, { v: 'year', label: 'Год' }, { v: 'custom', label: 'Период' }], value: f.mode, onChange: (v) => set({ mode: v }) }),
        f.mode === 'month' && React.createElement('select', { key: 'm', value: f.month, onChange: (e) => set({ month: +e.target.value }), style: selStyle }, monthOpts.map((o) => React.createElement('option', { key: o.m, value: o.m }, AN.MON_FULL[o.m - 1]))),
        (f.mode === 'month' || f.mode === 'year') && React.createElement('select', { key: 'y', value: f.year, onChange: (e) => set({ year: +e.target.value }), style: selStyle }, AN.yearsWithData.map((y) => React.createElement('option', { key: y, value: y }, y))),
        f.mode === 'custom' && React.createElement('input', { key: 'cf', type: 'date', value: f.from, min: AN.DATA_START, max: AN.DATA_END, onChange: (e) => set({ from: e.target.value }), style: dateStyle }),
        f.mode === 'custom' && React.createElement('span', { key: 'dash', style: { color: T.ink3, fontWeight: 700 } }, '—'),
        f.mode === 'custom' && React.createElement('input', { key: 'ct', type: 'date', value: f.to, min: AN.DATA_START, max: AN.DATA_END, onChange: (e) => set({ to: e.target.value }), style: dateStyle }),
        React.createElement('div', { key: 'sp', style: { flex: 1, minWidth: 10 } }),
        React.createElement(A.Btn, { key: 'csv', variant: 'ghost', sm: true, icon: 'layers', disabled: exp === 'run', onClick: () => exportNow('csv') }, exp === 'run' ? 'Формируется…' : 'CSV'),
        React.createElement(A.Btn, { key: 'xls', variant: 'soft', sm: true, icon: 'layers', disabled: exp === 'run', onClick: () => exportNow('xlsx') }, exp === 'done' ? 'Готово ✓' : 'XLSX'),
      ]),
      React.createElement('div', { key: 'r2', style: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } }, [
        React.createElement(A.Seg, { key: 'shift', options: [{ v: 'DAY', icon: 'sun', label: 'День' }, { v: 'NIGHT', icon: 'moon', label: 'Ночь' }, { v: 'ALL', icon: 'layers', label: 'Всё' }], value: f.shift, onChange: (v) => set({ shift: v }) }),
        React.createElement('select', { key: 'sec', value: f.section, onChange: (e) => set({ section: e.target.value }), style: selStyle }, [React.createElement('option', { key: 'ALL', value: 'ALL' }, 'Все участки')].concat((allowed || CP.sections.map((s) => s.code)).map((c) => { const s = CP.sections.find((x) => x.code === c); return React.createElement('option', { key: c, value: c }, c + ' · ' + s.type); }))),
        React.createElement(A.Seg, { key: 'unit', options: [{ v: 't', label: 'тонны' }, { v: 'kg', label: 'кг' }], value: unit, onChange: setUnit }),
        React.createElement('button', { key: 'reset', onClick: () => { setF({ mode: 'month', year: 2026, month: 6, from: '2026-06-01', to: '2026-06-12', shift: 'ALL', section: 'ALL' }); setMetric('output'); }, style: { border: '1.5px solid ' + T.line, background: T.panel, color: T.ink2, borderRadius: 11, padding: '10px 14px', font: 'inherit', fontSize: 14, fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7, minHeight: 44 } }, [React.createElement(CPIcon, { key: 'i', name: 'x', size: 15, stroke: 2.6 }), 'Сбросить']),
        React.createElement('div', { key: 'sp', style: { flex: 1, minWidth: 10 } }),
        React.createElement('div', { key: 'lbl', style: { fontSize: 13.5, fontWeight: 800, color: T.ink2, display: 'flex', alignItems: 'center', gap: 8 } }, [React.createElement('span', { key: 'd', style: { width: 8, height: 8, borderRadius: '50%', background: T.accent } }), filterLabel]),
      ]),
      allowed && React.createElement('div', { key: 'mn', style: { fontSize: 12.5, fontWeight: 700, color: T.warn, background: T.warnBg, padding: '8px 12px', borderRadius: 10, display: 'inline-flex', alignItems: 'center', gap: 8, alignSelf: 'flex-start' } }, [React.createElement(CPIcon, { key: 'i', name: 'people', size: 15 }), 'Показаны только закреплённые за мастером участки']),
      cur.pending > 0 && React.createElement('div', { key: 'pend', style: { fontSize: 13, fontWeight: 800, color: T.warn, background: T.warnBg, padding: '10px 14px', borderRadius: 11, display: 'flex', alignItems: 'center', gap: 9 } }, [React.createElement(CPIcon, { key: 'i', name: 'alert', size: 17 }), 'Данные неполные: ' + cur.pending + ' ' + plural(cur.pending, 'сменный отчёт', 'сменных отчёта', 'сменных отчётов') + ' ещё не ' + (cur.pending === 1 ? 'принят' : 'приняты')]),
    ]));

    // ── Состояния ──
    if (invalidRange) return React.createElement(React.Fragment, {}, [filterBar, errorBlock('Некорректный период: дата «с» позже даты «по».', () => set({ from: f.to }))]);

    const kpiGrid = React.createElement('div', { key: 'kpi', className: 'cp-kpigrid' },
      loading ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => React.createElement(Skel, { key: i, h: 116 })) : cards.map((c) => React.createElement(KpiCard, { key: c.k, c, active: metric === c.k, onPick: () => setMetric(c.k) })));

    const chartCard = (function () {
      // Локальный диапазон графика: 7/30/90 — дневные столбики, «Год» — месячные, «Период» — произвольный.
      let fChart, badRange = false;
      if (chartRange === 'year') fChart = Object.assign({}, f, { mode: 'year', year: +AN.DATA_END.slice(0, 4) });
      else if (chartRange === 'custom') {
        badRange = chartFrom > chartTo;
        fChart = Object.assign({}, f, { mode: 'custom', from: chartFrom, to: chartTo });
      } else {
        const to = new Date(AN.DATA_END + 'T00:00:00'); const from = new Date(to); from.setDate(from.getDate() - (chartRange - 1));
        fChart = Object.assign({}, f, { mode: 'custom', from: isoDate(from), to: AN.DATA_END, forceGran: 'day' });
      }
      const rangeSeg = React.createElement('div', { style: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' } }, [
        React.createElement(A.Seg, { key: 'seg', options: [{ v: 7, label: '7\u00A0дн' }, { v: 30, label: '30\u00A0дн' }, { v: 90, label: '90\u00A0дн' }, { v: 'year', label: 'Год' }, { v: 'custom', label: 'Период' }], value: chartRange, onChange: setChartRange }),
        chartRange === 'custom' && React.createElement('div', { key: 'dr', style: { display: 'flex', gap: 7, alignItems: 'center' } }, [
          React.createElement('input', { key: 'cf', type: 'date', value: chartFrom, min: AN.DATA_START, max: AN.DATA_END, onChange: (e) => setChartFrom(e.target.value), style: dateStyle }),
          React.createElement('span', { key: 'dash', style: { color: T.ink3, fontWeight: 700 } }, '—'),
          React.createElement('input', { key: 'ct', type: 'date', value: chartTo, min: AN.DATA_START, max: AN.DATA_END, onChange: (e) => setChartTo(e.target.value), style: dateStyle }),
        ]),
      ]);
      let body;
      if (loading) body = React.createElement(Skel, { h: 320 });
      else if (badRange) body = React.createElement('div', { style: { height: 280, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, color: T.ink3 } }, [
        React.createElement(CPIcon, { key: 'i', name: 'clock', size: 28, style: { opacity: .6 } }),
        React.createElement('div', { key: 't', style: { fontWeight: 700, color: T.ink2 } }, 'Дата «с» позже даты «по»'),
      ]);
      else body = React.createElement(window.AnalyticsChart, { metric, f: fChart, unit, prodTarget, payTarget });
      return React.createElement(A.Card, { key: 'chart', title: METRICS[metric].t, right: rangeSeg }, body);
    })();

    const potCard = React.createElement(A.Card, { key: 'pot', title: 'Потенциал роста', right: infoDot('Оценка по 75-му перцентилю собственного устойчивого суточного выпуска участков за 90 дней (исключены аномалии, неполные отчёты и дни с простоем >10%). Это не производственный план.') },
      loading ? React.createElement(Skel, { h: 150 }) : React.createElement('div', {}, [
        React.createElement('div', { key: 'v', style: { display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 4 } }, [
          React.createElement('span', { key: 'a', className: 'num', style: { fontSize: 34, fontWeight: 800, color: T.accentDk, letterSpacing: '-.02em' } }, potSum > 0 ? '+' + CP.mass(potSum, unit, false) + NB + uMass : '—'),
          potPct != null && potSum > 0 && React.createElement('span', { key: 'b', className: 'num', style: { fontSize: 17, fontWeight: 800, color: T.accent } }, '+' + f2(potPct, 1) + '%')]),
        React.createElement('div', { key: 'd', style: { fontSize: 13, color: T.ink2, fontWeight: 600, marginBottom: 14 } }, 'Оценочный дополнительный выпуск за ' + range.label.toLowerCase() + ' при выходе участков на собственный устойчивый уровень.'),
        topFactors.length > 0 && React.createElement('div', { key: 'f', style: { display: 'flex', flexDirection: 'column', gap: 8 } }, [
          React.createElement('div', { key: 't', style: { fontSize: 12.5, fontWeight: 800, color: T.ink3, textTransform: 'uppercase', letterSpacing: '.03em' } }, 'Основные причины недополученного выпуска'),
          React.createElement('div', { key: 'l', style: { display: 'flex', flexWrap: 'wrap', gap: 8 } }, topFactors.map((x, i) => React.createElement('span', { key: i, style: { fontSize: 13, fontWeight: 700, color: T.ink2, background: T.panel2, padding: '7px 12px', borderRadius: 10, display: 'inline-flex', gap: 7, alignItems: 'center' } }, [React.createElement('span', { key: 'd', style: { width: 7, height: 7, borderRadius: '50%', background: T.warn } }), x[0], React.createElement('span', { key: 'n', style: { color: T.ink3 } }, '· ' + x[1])])))]),
      ]));

    const reasonsCard = React.createElement(A.Card, { key: 'reasons', title: 'Что повлияло на результат', right: React.createElement('span', { style: { fontSize: 12.5, color: T.ink3, fontWeight: 700 } }, f.section === 'ALL' ? 'по цеху' : f.section) },
      loading ? React.createElement(Skel, { h: 150 }) : reasonsContent(f, hasData));

    const tableCard = React.createElement(A.Card, { key: 'tbl', pad: false, title: 'KPI по участкам', right: React.createElement('span', { style: { fontSize: 13, color: T.ink3, fontWeight: 700 } }, 'клик по ячейке → разбор показателя') },
      loading ? React.createElement('div', { style: { padding: 22 } }, React.createElement(Skel, { h: 300 })) : React.createElement(window.SectionTable, { f, unit, role, allowed, go }));

    if (!hasData) return React.createElement(React.Fragment, {}, [filterBar, kpiGridEmpty(), emptyBlock(() => setF({ mode: 'month', year: 2026, month: 6, from: '2026-06-01', to: '2026-06-12', shift: 'ALL', section: 'ALL' }))]);

    return React.createElement(React.Fragment, {}, [
      filterBar, kpiGrid, chartCard,
      React.createElement('div', { key: 'row', className: 'cp-an2col' }, [potCard, reasonsCard]),
      tableCard,
    ]);
  }

  // ── KPI карточка ──
  function KpiCard({ c, active, onPick }) {
    const [tip, setTip] = useState(false);
    return React.createElement('div', {
      tabIndex: 0, role: 'button', 'aria-pressed': active, onClick: onPick,
      onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(); } },
      style: { position: 'relative', background: T.panel, border: '2px solid ' + (active ? T.accent : T.line), borderRadius: 18, padding: '16px 18px', cursor: 'pointer', transition: '.13s', boxShadow: active ? '0 6px 18px rgba(31,157,95,.16)' : 'none', outline: 'none' },
      onMouseEnter: (e) => { if (!active) e.currentTarget.style.borderColor = '#cdd6cf'; },
      onMouseLeave: (e) => { if (!active) e.currentTarget.style.borderColor = T.line; },
    }, [
      React.createElement('div', { key: 'top', style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 } }, [
        React.createElement('span', { key: 'c', style: { width: 34, height: 34, borderRadius: 10, background: c.col + '1f', color: c.col, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' } }, React.createElement(CPIcon, { name: c.icon, size: 19, stroke: 2.2 })),
        React.createElement('span', { key: 'l', style: { fontSize: 13.5, fontWeight: 800, color: T.ink2, lineHeight: 1.2, flex: 1 } }, c.label),
        React.createElement('span', { key: 'i', onMouseEnter: () => setTip(true), onMouseLeave: () => setTip(false), onClick: (e) => e.stopPropagation(), style: { width: 20, height: 20, borderRadius: '50%', border: '1.5px solid ' + T.line, color: T.ink3, fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'help', flex: '0 0 auto' } }, 'i'),
      ]),
      React.createElement('div', { key: 'val', style: { display: 'flex', alignItems: 'baseline', gap: 4 } }, [
        React.createElement('span', { key: 'v', className: 'num', style: { fontSize: c.small ? 19 : 30, fontWeight: 800, letterSpacing: '-.02em', color: c.valCol || T.ink, lineHeight: 1.05 } }, c.val),
        c.u && React.createElement('span', { key: 'u', style: { fontSize: 15, fontWeight: 700, color: T.ink2 } }, c.u)]),
      React.createElement('div', { key: 'foot', style: { marginTop: 8, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } }, [React.createElement('span', { key: 'f' }, c.foot), c.footPre && React.createElement('span', { key: 'p', style: { fontSize: 12, color: T.ink3, fontWeight: 700 } }, c.footPre)]),
      tip && React.createElement('div', { key: 'tt', style: { position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 8, background: 'rgba(20,30,24,.96)', color: '#fff', padding: '11px 13px', borderRadius: 12, fontSize: 12.5, fontWeight: 600, lineHeight: 1.5, zIndex: 10, boxShadow: '0 14px 34px rgba(0,0,0,.3)' } }, METRICS[c.k].formula),
    ]);
  }

  function infoDot(text) {
    return React.createElement(InfoDot, { text });
  }
  function InfoDot({ text }) {
    const [t, setT] = useState(false);
    return React.createElement('span', { style: { position: 'relative' } }, [
      React.createElement('span', { key: 'd', onMouseEnter: () => setT(true), onMouseLeave: () => setT(false), style: { width: 21, height: 21, borderRadius: '50%', border: '1.5px solid ' + T.line, color: T.ink3, fontSize: 12.5, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'help' } }, 'i'),
      t && React.createElement('div', { key: 't', style: { position: 'absolute', top: '130%', right: 0, width: 280, background: 'rgba(20,30,24,.96)', color: '#fff', padding: '11px 13px', borderRadius: 12, fontSize: 12.5, fontWeight: 600, lineHeight: 1.5, zIndex: 20, boxShadow: '0 14px 34px rgba(0,0,0,.3)' } }, text)]);
  }

  function reasonsContent(f, hasData) {
    if (!hasData) return React.createElement('div', { style: { color: T.ink3, fontWeight: 700, fontSize: 14 } }, 'Недостаточно данных для определения причины.');
    let fac;
    if (f.section !== 'ALL') fac = AN.factors(f, f.section);
    else { // топ-факторы по проблемным участкам
      const tally = {};
      AN.sectionRows(f).rows.forEach((r) => { if (r.status === 'crit' || r.status === 'warn') AN.factors(f, r.s.code).forEach((x) => { tally[x.t] = tally[x.t] || { t: x.t, secs: [] }; tally[x.t].secs.push(r.s.code); }); });
      fac = Object.values(tally).map((x) => ({ t: x.t, v: x.secs.slice(0, 4).join(', ') + (x.secs.length > 4 ? ' и др.' : '') })).slice(0, 5);
    }
    if (!fac.length) return React.createElement('div', { style: { color: T.ink2, fontWeight: 600, fontSize: 14 } }, 'Существенных отклонений не выявлено — показатели в пределах нормы.');
    return React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } }, fac.map((x, i) => React.createElement('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 11 } }, [
      React.createElement('span', { key: 'i', style: { width: 32, height: 32, borderRadius: 9, background: T.warnBg, color: T.warn, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' } }, React.createElement(CPIcon, { name: 'alert', size: 16 })),
      React.createElement('div', { key: 't', style: { flex: 1 } }, [React.createElement('div', { key: 'a', style: { fontSize: 14.5, fontWeight: 800 } }, x.t), React.createElement('div', { key: 'b', style: { fontSize: 12.5, color: T.ink2, fontWeight: 600 } }, x.v)])])));
  }

  function kpiGridEmpty() { return React.createElement('div', { key: 'kpi', className: 'cp-kpigrid' }, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => React.createElement('div', { key: i, style: { background: T.panel, border: '1px dashed ' + T.line, borderRadius: 18, height: 116, display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.ink3, fontWeight: 700, fontSize: 13 } }, '—'))); }

  function emptyBlock(onChange) {
    return React.createElement(A.Card, { key: 'empty' }, React.createElement('div', { style: { padding: '40px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 } }, [
      React.createElement('span', { key: 'i', style: { width: 64, height: 64, borderRadius: 18, background: T.panel2, color: T.ink3, display: 'flex', alignItems: 'center', justifyContent: 'center' } }, React.createElement(CPIcon, { name: 'box', size: 30 })),
      React.createElement('div', { key: 't', style: { fontSize: 18, fontWeight: 800 } }, 'За выбранный период нет принятых производственных данных'),
      React.createElement('div', { key: 's', style: { fontSize: 14, color: T.ink2, fontWeight: 600, maxWidth: 420 } }, 'Измените период, смену или участок — либо дождитесь приёмки сменных отчётов.'),
      React.createElement(A.Btn, { key: 'b', icon: 'clock', onClick: onChange }, 'Изменить период')]));
  }
  function errorBlock(msg, onRetry) {
    return React.createElement(A.Card, { key: 'err' }, React.createElement('div', { style: { padding: '36px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 } }, [
      React.createElement('span', { key: 'i', style: { width: 60, height: 60, borderRadius: 16, background: T.critBg, color: T.crit, display: 'flex', alignItems: 'center', justifyContent: 'center' } }, React.createElement(CPIcon, { name: 'alert', size: 28 })),
      React.createElement('div', { key: 't', style: { fontSize: 17, fontWeight: 800 } }, 'Не удалось построить аналитику'),
      React.createElement('div', { key: 's', style: { fontSize: 14, color: T.ink2, fontWeight: 600 } }, msg),
      React.createElement(A.Btn, { key: 'b', variant: 'ghost', icon: 'clock', onClick: onRetry }, 'Повторить')]));
  }

  function ppChip(cur, prev) {
    if (cur == null || prev == null) return React.createElement('span', { style: { fontSize: 12.5, fontWeight: 700, color: T.ink3 } }, '— нет базы');
    const d = cur - prev, up = d >= 0;
    return React.createElement('span', { className: 'num', style: { display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12.5, fontWeight: 800, color: Math.abs(d) < 0.1 ? T.ink3 : up ? T.norm : T.crit } }, [React.createElement(CPIcon, { key: 'i', name: up ? 'arrowUp' : 'arrowDown', size: 13, stroke: 2.8 }), (up ? '+' : '') + CP.nf(d, 1) + ' п.п.']);
  }
  function mean(a) { const v = a.filter((x) => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; }
  function isoDate(dt) { const y = dt.getFullYear(), m = String(dt.getMonth() + 1).padStart(2, '0'), d = String(dt.getDate()).padStart(2, '0'); return y + '-' + m + '-' + d; }
  function plural(n, one, few, many) { const m10 = n % 10, m100 = n % 100; if (m10 === 1 && m100 !== 11) return one; if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few; return many; }

  // ── Экспорт (учитывает текущие фильтры) ──
  function doExport(fmt, f, unit, S, rows, range, filterLabel) {
    const uMass = unit === 'kg' ? 'кг' : 'т', f2 = (v, d) => (v == null ? '—' : CP.nf(v, d));
    const cur = S.cur;
    const head = [
      ['Организация', CP.meta.org], ['Цех', CP.meta.shop], ['Период', range.label],
      ['Смены', f.shift === 'ALL' ? 'Все' : f.shift === 'DAY' ? 'День' : 'Ночь'],
      ['Участки', f.section === 'ALL' ? 'Все' : f.section], ['Единица массы', uMass],
      ['Сформировано', new Date().toLocaleString('ru-RU')],
    ];
    if (cur.pending > 0) head.push(['ВНИМАНИЕ', 'Данные неполные: не принято отчётов — ' + cur.pending]);
    const kpi = [
      ['Выпуск за период, ' + uMass, CP.mass(cur.fact, unit, false)],
      ['Выполнение плана, %', f2(cur.planPct, 1)],
      ['Среднесуточный выпуск, ' + uMass, CP.mass(cur.avgDaily, unit, false)],
      ['Среднемесячный выпуск, ' + uMass, S.avgMonthly == null ? '—' : CP.mass(S.avgMonthly, unit, false)],
      ['Стабильность, %', S.st ? f2(S.st.pct, 0) : '—'],
      ['Производительность, кг/ч·ч', f2(cur.productivity, 1)],
      ['ФОТ на тонну, ₽/т', f2(cur.payPerTon, 0)],
      ['Простой, %', f2(cur.downtimePct, 1)],
    ];
    const tblHead = ['Участок', 'Тип', 'Мастер', 'Выпуск,' + uMass, 'Вып.плана,%', 'Доля,%', 'Ср/сут,' + uMass, 'Стабильн.,%', 'кг/ч·ч', 'ФОТ ₽/т', 'Простой,%', 'Брак+пер,%', 'Потенциал,' + uMass, 'Статус'];
    const STL = { norm: 'Норма', warn: 'Требует внимания', crit: 'Критично', nodata: 'Нет данных' };
    const tbl = rows.map((r) => [r.s.code, r.s.type, r.s.resp, CP.mass(r.ag.fact, unit, false), f2(r.ag.planPct, 1), f2(r.share, 1), CP.mass(r.ag.avgDaily, unit, false), r.st ? f2(r.st.pct, 0) : '—', f2(r.ag.productivity, 1), f2(r.ag.payPerTon, 0), f2(r.ag.downtimePct, 1), f2(r.ag.defectPct, 1), r.growth.enough && r.growth.perDay > 0 ? CP.mass(r.growth.periodKg, unit, false) : '—', STL[r.status]]);
    const method = [
      ['Методика — Стабильность', '100% − коэффициент вариации (σ/среднее×100%) суточного выпуска; диапазон 0–100%; при <3 наблюдениях — «нет данных».'],
      ['Методика — Потенциал роста', '75-й перцентиль устойчивого суточного выпуска участка за 90 дней (исключены аномалии, неполные отчёты, дни с простоем >10%) минус текущий среднесуточный выпуск. Оценочно, не план.'],
    ];

    const blocks = [['ЦЕХ.ПУЛЬС — АНАЛИТИКА'], [filterLabel], [], ['ПАРАМЕТРЫ'], ...head, [], ['ПОКАЗАТЕЛИ ЦЕХА'], ...kpi, [], ['KPI ПО УЧАСТКАМ'], tblHead, ...tbl, [], ['МЕТОДИКА'], ...method];

    const stamp = range.label.replace(/[ .]/g, '-');
    if (fmt === 'csv') {
      const csv = '\uFEFF' + blocks.map((row) => row.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(';')).join('\r\n');
      download('Аналитика_' + stamp + '.csv', csv, 'text/csv;charset=utf-8');
    } else {
      const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const html = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><table border="1">' +
        blocks.map((row) => '<tr>' + (row.length ? row.map((c) => '<td>' + esc(c) + '</td>').join('') : '<td></td>') + '</tr>').join('') + '</table></body></html>';
      download('Аналитика_' + stamp + '.xls', html, 'application/vnd.ms-excel');
    }
  }
  function download(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  // skeleton shimmer
  if (!document.getElementById('cp-skel-style')) { const s = document.createElement('style'); s.id = 'cp-skel-style'; s.textContent = '.cp-skel{background:linear-gradient(100deg,' + T.panel2 + ' 30%,' + T.panel3 + ' 50%,' + T.panel2 + ' 70%);background-size:200% 100%;animation:cpshim 1.2s linear infinite}@keyframes cpshim{from{background-position:200% 0}to{background-position:-200% 0}}'; document.head.appendChild(s); }

  // адаптивная сетка KPI и блока «потенциал/причины»
  if (!document.getElementById('cp-an-resp')) { const s = document.createElement('style'); s.id = 'cp-an-resp'; s.textContent = '.cp-kpigrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.cp-an2col{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:16px}@media(max-width:1180px){.cp-kpigrid{grid-template-columns:repeat(2,minmax(0,1fr))}.cp-an2col{grid-template-columns:1fr}}@media(max-width:640px){.cp-kpigrid{grid-template-columns:1fr}}'; document.head.appendChild(s); }

  window.ScreenAnalytics = ScreenAnalytics;
})();
