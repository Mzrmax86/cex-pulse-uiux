// Цех.Пульс — таблица «KPI по участкам» + боковая панель аналитики участка. → window.SectionTable
(function () {
  const A = window.A, CP = window.CP, T = A.T, CPIcon = window.CPIcon, AN = CP.AN;
  const { useState, useMemo } = React;
  const NB = '\u202F';

  const STATUS = { norm: { l: 'Норма', c: T.norm, b: T.normBg }, warn: { l: 'Требует внимания', c: T.warn, b: T.warnBg }, crit: { l: 'Критично', c: T.crit, b: T.critBg }, nodata: { l: 'Нет данных', c: T.ink3, b: T.panel2 } };
  const RANK = { crit: 0, warn: 1, norm: 2, nodata: 3 };

  function planCol(v) { return v == null ? T.ink3 : v >= 95 ? T.norm : v >= 85 ? T.warn : T.crit; }
  function dtCol(v) { return v == null ? T.ink3 : v <= 3 ? T.norm : v <= 7 ? T.warn : T.crit; }
  function stabCol(v) { return v == null ? T.ink3 : v >= 90 ? T.norm : v >= 75 ? T.norm : v >= 60 ? T.warn : T.crit; }

  // dot-indicator
  function dot(c, k) { return React.createElement('span', { key: k, style: { width: 9, height: 9, borderRadius: '50%', background: c, flex: '0 0 auto' } }); }

  function SectionTable({ f, unit, role, allowed, go }) {
    const sortInit = (() => { try { return JSON.parse(sessionStorage.getItem('cp_an_sort')) || { key: 'status', dir: 1 }; } catch (e) { return { key: 'status', dir: 1 }; } })();
    const [sort, setSort] = useState(sortInit);
    const [q, setQ] = useState('');
    const [stFilter, setStFilter] = useState('all');
    const [master, setMaster] = useState('all');
    const [tech, setTech] = useState('all');
    const [probOnly, setProbOnly] = useState(false);
    const [panel, setPanel] = useState(null); // {code, metric}
    const [vis, setVis] = useState(() => { try { return JSON.parse(sessionStorage.getItem('cp_an_cols')) || {}; } catch (e) { return {}; } });
    const [colMenu, setColMenu] = useState(false);

    const km = unit === 'kg' ? 1000 : 1, uMass = unit === 'kg' ? 'кг' : 'т', f2 = CP.nf;
    const data = useMemo(() => AN.sectionRows(f), [f.mode, f.year, f.month, f.from, f.to, f.shift]);
    let rows = data.rows;
    if (allowed) rows = rows.filter((r) => allowed.includes(r.s.code));

    const masters = [...new Set(data.rows.map((r) => r.s.resp))];
    const techs = [...new Set(data.rows.map((r) => r.s.type))];

    // фильтры
    let view = rows.filter((r) => {
      if (q && !(r.s.code.toLowerCase().includes(q.toLowerCase()) || r.s.type.toLowerCase().includes(q.toLowerCase()) || r.s.resp.toLowerCase().includes(q.toLowerCase()))) return false;
      if (stFilter !== 'all' && r.status !== stFilter) return false;
      if (master !== 'all' && r.s.resp !== master) return false;
      if (tech !== 'all' && r.s.type !== tech) return false;
      if (probOnly && !(r.status === 'crit' || r.status === 'warn')) return false;
      return true;
    });

    const getVal = (r, key) => {
      switch (key) {
        case 'status': return RANK[r.status] * 1000 - (r.ag.planPct == null ? 0 : (100 - r.ag.planPct));
        case 'fact': return r.ag.fact; case 'plan': return r.ag.planPct == null ? -1 : r.ag.planPct;
        case 'share': return r.share == null ? -1 : r.share; case 'avg': return r.ag.avgDaily == null ? -1 : r.ag.avgDaily;
        case 'stab': return r.st == null ? -1 : r.st.pct; case 'prod': return r.ag.productivity == null ? -1 : r.ag.productivity;
        case 'pay': return r.ag.payPerTon == null ? Infinity : r.ag.payPerTon; case 'dt': return r.ag.downtimePct == null ? -1 : r.ag.downtimePct;
        case 'def': return r.ag.defectPct == null ? -1 : r.ag.defectPct; case 'pot': return r.growth.enough ? r.growth.periodKg : -1;
        default: return 0;
      }
    };
    view = [...view].sort((a, b) => (getVal(a, sort.key) - getVal(b, sort.key)) * sort.dir);

    const doSort = (key) => { const dir = sort.key === key ? -sort.dir : (key === 'status' || key === 'pay' || key === 'dt' || key === 'def' ? 1 : -1); const ns = { key, dir }; setSort(ns); try { sessionStorage.setItem('cp_an_sort', JSON.stringify(ns)); } catch (e) {} };

    const cols = [
      { k: 'fact', l: 'Выпуск', u: uMass, metric: 'output' },
      { k: 'plan', l: 'Вып. плана', u: '%', metric: 'plan' },
      { k: 'share', l: 'Доля', u: '%', metric: 'output' },
      { k: 'avg', l: 'Ср/сут', u: uMass, metric: 'avgDaily' },
      { k: 'stab', l: 'Стабильн.', u: '%', metric: 'stability' },
      { k: 'prod', l: 'кг/ч·ч', u: '', metric: 'productivity' },
      { k: 'pay', l: 'ФОТ ₽/т', u: '', metric: 'pay' },
      { k: 'dt', l: 'Простой', u: '%', metric: 'downtime' },
      { k: 'def', l: 'Брак+пер.', u: '%', metric: 'output' },
      { k: 'pot', l: 'Потенциал', u: '', metric: 'output' },
    ];
    const isVis = (k) => vis[k] !== false;
    const shownCols = cols.filter((c) => isVis(c.k));
    const toggleCol = (k) => setVis((o) => { const n = Object.assign({}, o, { [k]: o[k] === false }); try { sessionStorage.setItem('cp_an_cols', JSON.stringify(n)); } catch (e) {} return n; });

    const th = (c) => React.createElement('th', { key: c.k, onClick: () => doSort(c.k), style: { padding: '12px 14px', textAlign: 'right', cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none', color: sort.key === c.k ? T.ink : T.ink3, position: 'sticky', top: 0, background: T.panel2, zIndex: 1 } },
      React.createElement('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 800, letterSpacing: '.03em', textTransform: 'uppercase' } }, [c.l + (c.u ? ', ' + c.u : ''), sort.key === c.k ? React.createElement(CPIcon, { key: 'a', name: sort.dir > 0 ? 'arrowUp' : 'arrowDown', size: 12, stroke: 2.6 }) : null]));

    const cell = (content, code, metric, color, align, kk) => React.createElement('td', { key: kk || metric, onClick: (e) => { e.stopPropagation(); setPanel({ code, metric }); }, style: { padding: '13px 14px', textAlign: align || 'right', whiteSpace: 'nowrap', cursor: 'pointer', color: color || T.ink } }, content);

    const numCell = (r, c) => {
      const a = r.ag, code = r.s.code;
      let main = '—', sub = null, col = T.ink;
      if (a.nRec === 0 || a.prodDays === 0) { /* — */ }
      else switch (c.k) {
        case 'fact': main = CP.mass(a.fact, unit, false); break;
        case 'plan': main = a.planPct == null ? '—' : f2(a.planPct, 1) + '%'; col = planCol(a.planPct); break;
        case 'share': main = r.share == null ? '—' : f2(r.share, 1) + '%'; break;
        case 'avg': main = a.avgDaily == null ? '—' : CP.mass(a.avgDaily, unit, false); break;
        case 'stab': if (r.st) { main = f2(r.st.pct, 0) + '%'; sub = 'разброс ' + f2(r.st.cov, 0) + '%'; col = stabCol(r.st.pct); } else main = '—'; break;
        case 'prod': main = a.productivity == null ? '—' : f2(a.productivity, 1); break;
        case 'pay': main = a.payPerTon == null ? '—' : f2(a.payPerTon, 0); break;
        case 'dt': if (a.downtimePct == null) main = '—'; else { main = f2(a.downtimePct, 1) + '%'; sub = f2(r.dtHours, 1) + ' ч'; col = dtCol(a.downtimePct); } break;
        case 'def': main = a.defectPct == null ? '—' : f2(a.defectPct, 1) + '%'; if (a.defectPct != null) col = a.defectPct > 6 ? T.crit : a.defectPct > CP.meta.defectThresholdPct ? T.warn : T.ink; break;
        case 'pot': if (r.growth.enough && r.growth.perDay > 0) { main = '+' + f2(r.growth.pct, 1) + '%'; sub = '+' + CP.mass(r.growth.periodKg, unit, false) + NB + uMass; col = T.accentDk; } else if (r.growth.enough) { main = '—'; sub = 'у потолка'; } else main = '—'; break;
      }
      const content = [React.createElement('div', { key: 'm', className: 'num', style: { fontWeight: 800, fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 7, justifyContent: 'flex-end' } }, [c.k === 'stab' && r.st ? dot(stabCol(r.st.pct), 'dt') : null, c.k === 'dt' && a.downtimePct != null ? dot(dtCol(a.downtimePct), 'dt') : null, main])];
      if (sub) content.push(React.createElement('div', { key: 's', className: 'num', style: { fontSize: 11.5, fontWeight: 700, color: T.ink3, marginTop: 1 } }, sub));
      return cell(content, code, c.metric, col, 'right', c.k);
    };

    const body = view.length === 0
      ? React.createElement('tr', {}, React.createElement('td', { colSpan: shownCols.length + 2, style: { padding: 40, textAlign: 'center', color: T.ink3, fontWeight: 700 } }, 'Нет участков по выбранным фильтрам'))
      : view.map((r) => {
        const st = STATUS[r.status];
        return React.createElement('tr', { key: r.s.code, onClick: () => setPanel({ code: r.s.code, metric: 'output' }), style: { cursor: 'pointer', borderTop: '1px solid ' + T.lineSoft }, className: 'cp-anrow' }, [
          React.createElement('td', { key: 'name', style: { padding: '13px 16px', position: 'sticky', left: 0, background: T.panel, zIndex: 1, minWidth: 220, boxShadow: '1px 0 0 ' + T.lineSoft } },
            React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 2 } }, [
              React.createElement('div', { key: 'c', style: { display: 'flex', alignItems: 'center', gap: 8 } }, [dot(st.c, 'd'), React.createElement('span', { key: 'code', style: { fontWeight: 800, fontSize: 15 } }, r.s.code), React.createElement('span', { key: 't', style: { color: T.ink2, fontWeight: 700, fontSize: 13.5 } }, r.s.type)]),
              React.createElement('div', { key: 'r', style: { fontSize: 12, color: T.ink3, fontWeight: 600, paddingLeft: 17 } }, r.s.resp)])),
          ...shownCols.map((c) => numCell(r, c)),
          React.createElement('td', { key: 'status', style: { padding: '13px 16px', textAlign: 'right' } }, React.createElement('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 800, color: st.c, background: st.b, padding: '5px 11px', borderRadius: 20, whiteSpace: 'nowrap' } }, st.l)),
        ]);
      });

    const selStyle = { appearance: 'none', WebkitAppearance: 'none', border: '1.5px solid ' + T.line, background: T.panel, borderRadius: 11, padding: '9px 30px 9px 12px', font: 'inherit', fontSize: 13.5, fontWeight: 700, color: T.ink, cursor: 'pointer', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' fill='none' stroke='%235a675f' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M3 5l4 4 4-4'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' };
    const sel = (k, val, set, opts) => React.createElement('select', { key: k, value: val, onChange: (e) => set(e.target.value), style: selStyle }, opts.map((o) => React.createElement('option', { key: o.v, value: o.v }, o.l)));

    const toolbar = React.createElement('div', { key: 'toolbar', style: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', padding: '14px 18px', borderBottom: '1px solid ' + T.lineSoft } }, [
      React.createElement('div', { key: 'srch', style: { position: 'relative', display: 'flex', alignItems: 'center' } }, [
        React.createElement(CPIcon, { key: 'i', name: 'search', size: 16, style: { position: 'absolute', left: 11, color: T.ink3 } }),
        React.createElement('input', { key: 'in', value: q, onChange: (e) => setQ(e.target.value), placeholder: 'Код, тип, мастер…', style: { border: '1.5px solid ' + T.line, borderRadius: 11, padding: '9px 12px 9px 34px', font: 'inherit', fontSize: 13.5, fontWeight: 600, width: 200, color: T.ink } })]),
      sel('stf', 'all' === stFilter ? 'all' : stFilter, setStFilter, [{ v: 'all', l: 'Все статусы' }, { v: 'crit', l: 'Критично' }, { v: 'warn', l: 'Требует внимания' }, { v: 'norm', l: 'Норма' }, { v: 'nodata', l: 'Нет данных' }]),
      sel('mst', master, setMaster, [{ v: 'all', l: 'Все мастера' }].concat(masters.map((m) => ({ v: m, l: m })))),
      sel('tch', tech, setTech, [{ v: 'all', l: 'Все технологии' }].concat(techs.map((m) => ({ v: m, l: m })))),
      React.createElement('button', { key: 'prob', onClick: () => setProbOnly((x) => !x), style: { border: '1.5px solid ' + (probOnly ? T.crit : T.line), background: probOnly ? T.critBg : T.panel, color: probOnly ? T.crit : T.ink2, borderRadius: 11, padding: '9px 13px', font: 'inherit', fontSize: 13.5, fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7 } }, [React.createElement(CPIcon, { key: 'i', name: 'alert', size: 15 }), 'Только проблемные']),
      React.createElement('div', { key: 'sp', style: { flex: 1 } }),
      React.createElement('div', { key: 'cols', style: { position: 'relative' } }, [
        colMenu && React.createElement('div', { key: 'bg', onClick: () => setColMenu(false), style: { position: 'fixed', inset: 0, zIndex: 29 } }),
        React.createElement('button', { key: 'b', onClick: () => setColMenu((x) => !x), style: { border: '1.5px solid ' + (colMenu ? T.accent : T.line), background: colMenu ? T.accentBg : T.panel, color: colMenu ? T.accentDk : T.ink2, borderRadius: 11, padding: '9px 13px', font: 'inherit', fontSize: 13.5, fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7, position: 'relative', zIndex: 30 } }, [React.createElement(CPIcon, { key: 'i', name: 'grid', size: 15 }), 'Колонки', React.createElement('span', { key: 'n', style: { fontSize: 12, color: T.ink3, fontWeight: 700 } }, shownCols.length + '/' + cols.length)]),
        colMenu && React.createElement('div', { key: 'm', style: { position: 'absolute', top: '100%', right: 0, marginTop: 8, background: T.panel, border: '1px solid ' + T.line, borderRadius: 14, boxShadow: '0 16px 40px rgba(0,0,0,.16)', padding: 8, zIndex: 30, minWidth: 232 } }, [
          React.createElement('div', { key: 'h', style: { fontSize: 11.5, fontWeight: 800, color: T.ink3, textTransform: 'uppercase', letterSpacing: '.03em', padding: '4px 8px 8px' } }, 'Видимые колонки'),
          ...cols.map((c) => React.createElement('label', { key: c.k, style: { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 8px', borderRadius: 9, cursor: 'pointer', fontSize: 13.5, fontWeight: 700, color: T.ink }, onMouseEnter: (e) => e.currentTarget.style.background = T.panel2, onMouseLeave: (e) => e.currentTarget.style.background = 'transparent' }, [
            React.createElement('input', { key: 'c', type: 'checkbox', checked: isVis(c.k), onChange: () => toggleCol(c.k), style: { width: 16, height: 16, accentColor: T.accent, cursor: 'pointer' } }),
            c.l + (c.u ? ', ' + c.u : '')])),
          React.createElement('div', { key: 'rs', style: { borderTop: '1px solid ' + T.lineSoft, marginTop: 6, paddingTop: 6 } }, React.createElement('button', { onClick: () => { setVis({}); try { sessionStorage.removeItem('cp_an_cols'); } catch (e) {} }, style: { width: '100%', border: 0, background: 'transparent', color: T.ink2, font: 'inherit', fontSize: 13, fontWeight: 800, cursor: 'pointer', padding: '7px 8px', textAlign: 'left', borderRadius: 9 } }, 'Показать все')),
        ]),
      ]),
      React.createElement('span', { key: 'cnt', style: { fontSize: 13, color: T.ink3, fontWeight: 700 } }, view.length + ' из ' + rows.length),
    ]);

    const table = React.createElement('div', { key: 'table', style: { overflowX: 'auto' } },
      React.createElement('table', { style: { width: '100%', borderCollapse: 'collapse', minWidth: 1080 } }, [
        React.createElement('thead', { key: 'h' }, React.createElement('tr', {}, [
          React.createElement('th', { key: 'n', onClick: () => doSort('status'), style: { padding: '12px 16px', textAlign: 'left', position: 'sticky', left: 0, top: 0, background: T.panel2, zIndex: 2, cursor: 'pointer', boxShadow: '1px 0 0 ' + T.lineSoft } }, React.createElement('span', { style: { fontSize: 11.5, fontWeight: 800, letterSpacing: '.03em', textTransform: 'uppercase', color: T.ink3 } }, 'Участок')),
          ...shownCols.map(th),
          React.createElement('th', { key: 'st', onClick: () => doSort('status'), style: { padding: '12px 16px', textAlign: 'right', position: 'sticky', top: 0, background: T.panel2, zIndex: 1, cursor: 'pointer' } }, React.createElement('span', { style: { fontSize: 11.5, fontWeight: 800, letterSpacing: '.03em', textTransform: 'uppercase', color: T.ink3 } }, 'Статус')),
        ])),
        React.createElement('tbody', { key: 'b' }, body),
      ]));

    return React.createElement(React.Fragment, {}, [
      toolbar, table,
      panel && React.createElement(SectionPanel, { key: 'panel', code: panel.code, metric0: panel.metric, f, unit, go, onClose: () => setPanel(null) }),
    ]);
  }

  // ── Боковая панель: аналитика участка ──
  function SectionPanel({ code, metric0, f, unit, go, onClose }) {
    const [metric, setMetric] = useState(metric0 || 'output');
    const s = CP.sections.find((x) => x.code === code);
    const range = AN.periodRange(f);
    const ag = AN.aggregate(AN.records(range.from, range.to, Object.assign({}, f, { section: code })));
    const st = AN.stability(Object.values(ag.dailyMap));
    const g = AN.growth(f, code);
    const status = AN.rowStatus({ ag, st });
    const sm = STATUS[status];
    const km = unit === 'kg' ? 1000 : 1, uMass = unit === 'kg' ? 'кг' : 'т', f2 = CP.nf;
    const fac = AN.factors(f, code);

    const metrics = [['output', 'Выпуск'], ['plan', 'План'], ['avgDaily', 'Ср/сут'], ['stability', 'Стабильн.'], ['productivity', 'кг/ч·ч'], ['pay', 'ФОТ/т'], ['downtime', 'Простой']];
    const kpi = (lbl, val, sub, col) => React.createElement('div', { key: lbl, style: { background: T.panel2, borderRadius: 13, padding: '12px 14px' } }, [
      React.createElement('div', { key: 'l', style: { fontSize: 12, color: T.ink2, fontWeight: 700 } }, lbl),
      React.createElement('div', { key: 'v', className: 'num', style: { fontSize: 19, fontWeight: 800, color: col || T.ink, marginTop: 2 } }, val),
      sub && React.createElement('div', { key: 's', className: 'num', style: { fontSize: 11.5, color: T.ink3, fontWeight: 700 } }, sub)]);

    return React.createElement('div', { style: { position: 'fixed', inset: 0, zIndex: 50, display: 'flex', justifyContent: 'flex-end' } }, [
      React.createElement('div', { key: 'bd', onClick: onClose, style: { position: 'absolute', inset: 0, background: 'rgba(20,30,24,.4)', backdropFilter: 'blur(2px)' } }),
      React.createElement('div', { key: 'dr', className: 'cp', style: { position: 'relative', width: 'min(560px,94vw)', height: '100%', background: T.bg, boxShadow: '-20px 0 60px rgba(0,0,0,.25)', overflowY: 'auto', animation: 'cpdraw .25s ease' } }, [
        React.createElement('div', { key: 'h', style: { position: 'sticky', top: 0, background: T.panel, borderBottom: '1px solid ' + T.line, padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 12, zIndex: 2 } }, [
          React.createElement('div', { key: 'd', style: { width: 12, height: 12, borderRadius: '50%', background: sm.c } }),
          React.createElement('div', { key: 't', style: { flex: 1 } }, [
            React.createElement('div', { key: 'c', style: { fontSize: 19, fontWeight: 800, letterSpacing: '-.01em' } }, code + ' · ' + s.type),
            React.createElement('div', { key: 'r', style: { fontSize: 13, color: T.ink2, fontWeight: 600 } }, 'Мастер: ' + s.resp)]),
          React.createElement('span', { key: 'st', style: { fontSize: 12.5, fontWeight: 800, color: sm.c, background: sm.b, padding: '6px 12px', borderRadius: 20 } }, sm.l),
          React.createElement('button', { key: 'x', onClick: onClose, style: { width: 36, height: 36, borderRadius: 11, border: 0, background: T.panel2, color: T.ink2, cursor: 'pointer', fontSize: 20, marginLeft: 4 } }, '×')]),
        React.createElement('div', { key: 'b', style: { padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 16 } }, [
          React.createElement('div', { key: 'lbl', style: { fontSize: 13, color: T.ink3, fontWeight: 700 } }, range.label + ' · ' + (f.shift === 'ALL' ? 'все смены' : f.shift === 'DAY' ? 'день' : 'ночь')),
          // KPI grid
          React.createElement('div', { key: 'g', style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 } }, [
            kpi('Выпуск', ag.fact ? CP.mass(ag.fact, unit, false) + NB + uMass : '—'),
            kpi('Вып. плана', ag.planPct == null ? '—' : f2(ag.planPct, 1) + '%', null, planCol(ag.planPct)),
            kpi('Ср/сут', ag.avgDaily == null ? '—' : CP.mass(ag.avgDaily, unit, false) + NB + uMass),
            kpi('Стабильн.', st ? f2(st.pct, 0) + '%' : '—', st ? 'разброс ' + f2(st.cov, 0) + '%' : null, st ? stabCol(st.pct) : null),
            kpi('кг/ч·ч', ag.productivity == null ? '—' : f2(ag.productivity, 1)),
            kpi('ФОТ ₽/т', ag.payPerTon == null ? '—' : f2(ag.payPerTon, 0)),
            kpi('Простой', ag.downtimePct == null ? '—' : f2(ag.downtimePct, 1) + '%', f2(ag.dt, 1) + ' ч', dtCol(ag.downtimePct)),
            kpi('Брак+пер.', ag.defectPct == null ? '—' : f2(ag.defectPct, 1) + '%'),
            kpi('Потенциал', g.enough && g.perDay > 0 ? '+' + f2(g.pct, 1) + '%' : (g.enough ? '—' : '—'), g.enough && g.perDay > 0 ? '+' + CP.mass(g.periodKg, unit, false) + NB + uMass : (g.enough ? 'у потолка' : 'мало данных'), T.accentDk)]),
          // мини-график показателя
          React.createElement('div', { key: 'ch', style: { background: T.panel, border: '1px solid ' + T.line, borderRadius: 16, padding: '14px 16px' } }, [
            React.createElement('div', { key: 'sw', style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 } }, metrics.map((mm) => React.createElement('button', { key: mm[0], onClick: () => setMetric(mm[0]), style: { border: 0, borderRadius: 9, padding: '6px 11px', font: 'inherit', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', background: metric === mm[0] ? T.accent : T.panel2, color: metric === mm[0] ? '#fff' : T.ink2 } }, mm[1]))),
            React.createElement(window.AnalyticsChart, { key: 'c', metric, f, unit, sectionCode: code, prodTarget: AN.aggregate(AN.records(range.from, range.to, Object.assign({}, f, { section: code }))).productivity || 0, payTarget: ag.payPerTon || 0 })]),
          // что повлияло
          React.createElement('div', { key: 'fac', style: { background: T.panel, border: '1px solid ' + T.line, borderRadius: 16, padding: '16px 18px' } }, [
            React.createElement('div', { key: 't', style: { fontSize: 15, fontWeight: 800, marginBottom: 10 } }, 'Что повлияло на результат'),
            fac.length === 0
              ? React.createElement('div', { key: 'e', style: { fontSize: 13.5, color: T.ink2, fontWeight: 600 } }, 'Существенных отклонений не выявлено — показатели в пределах нормы.')
              : React.createElement('div', { key: 'l', style: { display: 'flex', flexDirection: 'column', gap: 9 } }, fac.map((x, i) => React.createElement('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 11 } }, [
                React.createElement('span', { key: 'i', style: { width: 30, height: 30, borderRadius: 9, background: T.warnBg, color: T.warn, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' } }, React.createElement(CPIcon, { name: 'alert', size: 16 })),
                React.createElement('div', { key: 't', style: { flex: 1 } }, [React.createElement('div', { key: 'a', style: { fontSize: 14, fontWeight: 800 } }, x.t), React.createElement('div', { key: 'b', style: { fontSize: 12.5, color: T.ink2, fontWeight: 600 } }, x.v)])])))]),
          React.createElement(A.Btn, { key: 'full', variant: 'soft', icon: 'table', onClick: () => { onClose(); go && go('sections', code); }, style: { width: '100%' } }, 'Открыть полный отчёт участка'),
        ])])]);
  }

  // анимация шторки
  if (!document.getElementById('cp-an-style')) { const s = document.createElement('style'); s.id = 'cp-an-style'; s.textContent = '@keyframes cpdraw{from{transform:translateX(30px);opacity:.4}to{transform:none;opacity:1}} .cp-anrow:hover td{background:' + T.panel2 + '!important}'; document.head.appendChild(s); }

  window.SectionTable = SectionTable;
})();
