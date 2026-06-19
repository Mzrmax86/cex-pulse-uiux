// Цех.Пульс — Направление 1 «Строгий промышленный».
// Светлая «пультовая» тема, сталь/графит, функциональный синий акцент,
// моноширинные числа, плотная сетка, табличный приоритет. → window.Dir1
(function () {
  const { CPIcon } = window;

  // ── Тема ──
  const T = {
    bg: '#e7eaed', panel: '#ffffff', panel2: '#f4f6f8',
    line: '#d3d8dd', lineSoft: '#e4e8ec',
    ink: '#19222b', ink2: '#56636f', ink3: '#8a96a1',
    accent: '#1f5fa8', accentSoft: '#e8f0f9',
    norm: '#1c7a43', warn: '#a96400', crit: '#c22a26',
    normBg: '#e7f3ec', warnBg: '#f9efdc', critBg: '#fae6e4',
    sans: '"IBM Plex Sans", system-ui, sans-serif',
    mono: '"IBM Plex Mono", ui-monospace, monospace',
  };

  const STYLE = `
  .d1{position:relative;width:1440px;font-family:${T.sans};background:${T.bg};color:${T.ink};
      display:grid;grid-template-columns:228px 1fr;font-size:13px;line-height:1.35;-webkit-font-smoothing:antialiased}
  .d1 *{box-sizing:border-box}
  .d1 .mono{font-family:${T.mono};font-feature-settings:"tnum" 1;letter-spacing:-0.02em}
  /* sidebar */
  .d1-side{background:#11181f;color:#aeb9c4;display:flex;flex-direction:column;min-height:100%}
  .d1-brand{padding:18px 18px 16px;border-bottom:1px solid #1e2932}
  .d1-logo{display:flex;align-items:center;gap:9px}
  .d1-logomark{width:26px;height:26px;border-radius:3px;background:${T.accent};display:flex;align-items:center;justify-content:center;color:#fff}
  .d1-logotext{font-weight:600;font-size:15px;letter-spacing:.08em;color:#fff}
  .d1-shop{font-size:11px;color:#7e8b97;margin-top:8px;line-height:1.4}
  .d1-nav{padding:10px 10px;flex:1}
  .d1-navlbl{font-size:10px;letter-spacing:.13em;text-transform:uppercase;color:#5f6d79;padding:12px 10px 6px}
  .d1-navi{display:flex;align-items:center;gap:11px;padding:8px 10px;border-radius:4px;color:#aeb9c4;cursor:pointer;font-size:13px;transition:background .12s,color .12s}
  .d1-navi:hover{background:#1a2530;color:#e6edf3}
  .d1-navi.on{background:${T.accent};color:#fff}
  .d1-navi.on svg{color:#fff}
  .d1-side svg{color:#7e8b97}
  .d1-navi:hover svg{color:#cdd6df}
  .d1-side-foot{border-top:1px solid #1e2932;padding:12px 14px}
  .d1-role{display:flex;align-items:center;gap:10px}
  .d1-avatar{width:30px;height:30px;border-radius:3px;background:#26333f;display:flex;align-items:center;justify-content:center;color:#cdd6df;font-weight:600;font-size:12px}
  /* main */
  .d1-main{display:flex;flex-direction:column;min-width:0}
  .d1-top{height:60px;background:${T.panel};border-bottom:1px solid ${T.line};display:flex;align-items:center;gap:18px;padding:0 22px}
  .d1-ttl{font-weight:600;font-size:16px;letter-spacing:-.01em}
  .d1-sub{font-size:11.5px;color:${T.ink2}}
  .d1-spacer{flex:1}
  .d1-seg{display:flex;border:1px solid ${T.line};border-radius:4px;overflow:hidden;background:${T.panel2}}
  .d1-seg button{border:0;background:transparent;padding:7px 13px;font:inherit;font-size:12px;font-weight:500;color:${T.ink2};cursor:pointer;display:flex;align-items:center;gap:6px;border-right:1px solid ${T.line}}
  .d1-seg button:last-child{border-right:0}
  .d1-seg button.on{background:${T.accent};color:#fff}
  .d1-seg button:not(.on):hover{background:#eaeef2}
  .d1-iconbtn{width:34px;height:34px;border:1px solid ${T.line};border-radius:4px;background:${T.panel2};color:${T.ink2};display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative}
  .d1-iconbtn:hover{background:#eaeef2;color:${T.ink}}
  .d1-dot{position:absolute;top:6px;right:7px;width:7px;height:7px;border-radius:50%;background:${T.crit};border:1.5px solid ${T.panel2}}
  .d1-body{padding:16px 22px 24px;display:flex;flex-direction:column;gap:14px}
  /* critical banner */
  .d1-crit{display:flex;align-items:center;gap:14px;background:${T.critBg};border:1px solid #eeb6b2;border-left:3px solid ${T.crit};border-radius:4px;padding:11px 14px}
  .d1-crit .ic{width:26px;height:26px;border-radius:3px;background:${T.crit};color:#fff;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
  /* kpi */
  .d1-kpis{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}
  .d1-kpi{background:${T.panel};border:1px solid ${T.line};border-radius:5px;padding:13px 14px 12px;position:relative;overflow:hidden}
  .d1-kpi .k-lbl{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:${T.ink2};font-weight:600;display:flex;align-items:center;gap:6px}
  .d1-kpi .k-val{font-size:27px;font-weight:600;margin-top:9px;letter-spacing:-.02em}
  .d1-kpi .k-unit{font-size:13px;color:${T.ink2};font-weight:500;margin-left:3px}
  .d1-kpi .k-sub{font-size:11px;color:${T.ink2};margin-top:6px;display:flex;align-items:center;gap:5px}
  .d1-kpi .k-accent{position:absolute;left:0;top:0;bottom:0;width:3px}
  .d1-trend{display:inline-flex;align-items:center;gap:2px;font-family:${T.mono};font-size:11px;font-weight:600;padding:1px 5px;border-radius:3px}
  /* panels */
  .d1-row{display:grid;gap:14px}
  .d1-card{background:${T.panel};border:1px solid ${T.line};border-radius:5px;display:flex;flex-direction:column;min-width:0}
  .d1-chd{display:flex;align-items:center;gap:10px;padding:11px 15px;border-bottom:1px solid ${T.lineSoft}}
  .d1-chd h3{font-size:13px;font-weight:600;margin:0}
  .d1-chd .cnt{font-family:${T.mono};font-size:11px;color:${T.ink2};background:${T.panel2};border:1px solid ${T.line};border-radius:20px;padding:1px 8px}
  .d1-chd .right{margin-left:auto;font-size:11px;color:${T.ink3}}
  .d1-cbody{padding:14px 15px}
  /* table */
  .d1-tbl{width:100%;border-collapse:collapse;font-size:12.5px}
  .d1-tbl th{text-align:right;font-size:10px;letter-spacing:.05em;text-transform:uppercase;color:${T.ink2};font-weight:600;padding:9px 12px;border-bottom:1px solid ${T.line};background:${T.panel2};white-space:nowrap}
  .d1-tbl th.l,.d1-tbl td.l{text-align:left}
  .d1-tbl td{padding:9px 12px;border-bottom:1px solid ${T.lineSoft};text-align:right;white-space:nowrap}
  .d1-tbl tr:last-child td{border-bottom:0}
  .d1-tbl tbody tr:hover{background:#f5f8fb}
  .d1-tbl tr.warn{background:${T.warnBg}}
  .d1-tbl tr.crit{background:${T.critBg}}
  .d1-tbl tr.warn:hover{background:#f6e9cf}
  .d1-tbl tr.crit:hover{background:#f7dcd9}
  .d1-code{font-family:${T.mono};font-weight:600;font-size:12px}
  .d1-stp{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;padding:2px 8px 2px 6px;border-radius:3px;white-space:nowrap}
  .d1-stp .sd{width:14px;height:14px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff}
  /* mini bar in cell */
  .d1-mbar{display:inline-block;width:54px;height:7px;border-radius:2px;background:${T.lineSoft};position:relative;vertical-align:middle;margin-right:7px;overflow:hidden}
  .d1-mbar i{position:absolute;left:0;top:0;bottom:0;border-radius:2px}
  /* list panels */
  .d1-li{display:flex;align-items:center;gap:11px;padding:10px 15px;border-bottom:1px solid ${T.lineSoft}}
  .d1-li:last-child{border-bottom:0}
  .d1-li:hover{background:#f5f8fb}
  .d1-tag{font-size:10px;font-weight:600;letter-spacing:.03em;padding:2px 7px;border-radius:3px;white-space:nowrap}
  .d1-legend{display:flex;gap:16px;align-items:center;font-size:11px;color:${T.ink2}}
  .d1-legend i{display:inline-block;width:11px;height:11px;border-radius:2px;margin-right:5px;vertical-align:-1px}
  `;

  function injectStyle() {
    if (document.getElementById('d1-style')) return;
    const s = document.createElement('style'); s.id = 'd1-style'; s.textContent = STYLE;
    document.head.appendChild(s);
  }

  const STC = { norm: T.norm, warn: T.warn, crit: T.crit };
  const STBG = { norm: T.normBg, warn: T.warnBg, crit: T.critBg };

  function StatusPill({ st }) {
    const lbl = window.CP.STATUS[st].label;
    const icon = st === 'norm' ? 'check' : st === 'warn' ? 'alert' : 'x';
    return React.createElement('span', { className: 'd1-stp', style: { color: STC[st], background: STBG[st] } },
      React.createElement('span', { className: 'sd', style: { background: STC[st] } },
        React.createElement(CPIcon, { name: icon, size: 9, stroke: 2.6 })),
      lbl);
  }

  function Trend({ pct, good }) {
    const up = pct >= 0;
    const positive = good === undefined ? up : (good ? up : !up);
    const col = positive ? T.norm : T.crit;
    const bg = positive ? T.normBg : T.critBg;
    return React.createElement('span', { className: 'd1-trend', style: { color: col, background: bg } },
      React.createElement(CPIcon, { name: up ? 'arrowUp' : 'arrowDown', size: 10, stroke: 2.6 }),
      Math.abs(pct).toFixed(1) + '%');
  }

  // ── План-факт график: накопительные столбцы факта (день+ночь) + риска плана ──
  function PlanFactChart({ scope, unit }) {
    const CP = window.CP;
    const data = CP.daily;
    const k = unit === 'kg' ? 1000 : 1;
    const maxV = Math.max(...data.map((d) => Math.max(d.plan, d.day + d.night))) * k;
    const W = 760, H = 224, padL = 46, padB = 26, padT = 12, padR = 8;
    const cw = (W - padL - padR) / data.length;
    const bw = Math.min(30, cw * 0.46);
    const y = (v) => padT + (H - padT - padB) * (1 - v / maxV);
    const ticks = 4;
    const showDay = scope !== 'NIGHT', showNight = scope !== 'DAY';
    return React.createElement('svg', { viewBox: `0 0 ${W} ${H}`, style: { width: '100%', height: 'auto', display: 'block' } }, [
      ...Array.from({ length: ticks + 1 }).map((_, i) => {
        const v = (maxV / ticks) * i; const yy = y(v);
        return React.createElement('g', { key: 'g' + i }, [
          React.createElement('line', { key: 'l', x1: padL, x2: W - padR, y1: yy, y2: yy, stroke: i === 0 ? T.line : T.lineSoft, strokeWidth: 1 }),
          React.createElement('text', { key: 't', x: padL - 8, y: yy + 3.5, textAnchor: 'end', fontSize: 10, fill: T.ink3, fontFamily: T.mono }, CP.nf(unit === 'kg' ? Math.round(v) : v.toFixed(0), 0)),
        ]);
      }),
      ...data.map((d, i) => {
        const x = padL + cw * i + (cw - bw) / 2;
        const dayV = d.day * k, nightV = d.night * k, planV = d.plan * k;
        const els = [];
        let top = H - padB;
        if (showDay && dayV > 0) { const h = (H - padT - padB) * (dayV / maxV); top -= h; els.push(React.createElement('rect', { key: 'dy', x, y: top, width: bw, height: h, fill: T.accent })); }
        if (showNight && nightV > 0) { const h = (H - padT - padB) * (nightV / maxV); top -= h; els.push(React.createElement('rect', { key: 'nt', x, y: top, width: bw, height: h, fill: '#8fb4dc' })); }
        // план-риска (план дня ≈ 60%, ночи ≈ 40% от суточного)
        const planFrac = scope === 'ALL' ? 1 : scope === 'DAY' ? 0.6 : 0.4;
        const pY = y(planV * planFrac);
        els.push(React.createElement('line', { key: 'pl', x1: x - 3, x2: x + bw + 3, y1: pY, y2: pY, stroke: T.crit, strokeWidth: 2 }));
        els.push(React.createElement('text', { key: 'lbl', x: x + bw / 2, y: H - padB + 14, textAnchor: 'middle', fontSize: 9.5, fill: i === data.length - 1 ? T.ink : T.ink3, fontFamily: T.mono, fontWeight: i === data.length - 1 ? 700 : 400 }, d.d));
        return React.createElement('g', { key: i }, els);
      }),
    ]);
  }

  function MiniSpark({ unit }) {
    const CP = window.CP; const data = CP.daily; const k = unit === 'kg' ? 1000 : 1;
    const vals = data.map((d) => (d.day + d.night) * k);
    const max = Math.max(...vals), min = Math.min(...vals) * 0.9;
    const W = 230, H = 50;
    const pts = vals.map((v, i) => `${(W / (vals.length - 1)) * i},${H - ((v - min) / (max - min)) * (H - 6) - 3}`).join(' ');
    return React.createElement('svg', { viewBox: `0 0 ${W} ${H}`, style: { width: '100%', height: 50, display: 'block' } }, [
      React.createElement('polyline', { key: 'p', points: pts, fill: 'none', stroke: T.accent, strokeWidth: 2 }),
      React.createElement('circle', { key: 'c', cx: W, cy: H - ((vals[vals.length - 1] - min) / (max - min)) * (H - 6) - 3, r: 3, fill: T.accent }),
    ]);
  }

  function Dir1() {
    injectStyle();
    const CP = window.CP;
    const [scope, setScope] = React.useState('ALL');
    const [unit, setUnit] = React.useState('t');
    const [role, setRole] = React.useState('shop_manager');
    const t = CP.totals(scope);

    const nav = [
      { ic: 'gauge', l: 'Дашборд', on: true }, { ic: 'table', l: 'Участки' },
      { ic: 'clipboard', l: 'Сменные отчёты' }, { ic: 'chart', l: 'Аналитика' },
      { ic: 'alert', l: 'Простои и брак' }, { ic: 'box', l: 'Заявки' },
      { ic: 'layers', l: 'Импорт Excel' }, { ic: 'gear', l: 'Справочники' },
    ];
    const roleObj = CP.roles.find((r) => r.id === role);

    const kpis = [
      { lbl: 'Общий выпуск', icon: 'box', val: CP.mass(t.fact, unit, false), unit: CP.unitLabel(unit), sub: ['План ' + CP.mass(t.plan, unit)], trend: { pct: 4.2, good: true } },
      { lbl: 'Выполнение плана', icon: 'gauge', val: CP.nf(t.planPct, 0), unit: '%', sub: ['Цель ' + CP.meta.planTargetPct + '%'], st: t.planPct >= CP.meta.planTargetPct ? 'norm' : t.planPct >= 85 ? 'warn' : 'crit' },
      { lbl: 'Произв-ть', icon: 'people', val: CP.nf(t.productivity, 1), unit: 'кг/ч·ч', sub: [CP.nf(t.mh, 0) + ' чел-час'], trend: { pct: 1.8, good: true } },
      { lbl: 'ФОТ на тонну', icon: 'chart', val: CP.nf(t.payrollPerTon, 0), unit: 'руб/т', sub: ['ФОТ ' + CP.nf(t.payroll / 1000, 0) + ' тыс'], trend: { pct: 2.1, good: false } },
      { lbl: 'Брак', icon: 'alert', val: CP.nf(t.defectPct, 1), unit: '%', sub: [CP.mass(t.defect, 'kg')], st: t.defectPct <= CP.meta.defectThresholdPct ? 'norm' : 'warn' },
      { lbl: 'Простой', icon: 'clock', val: CP.nf(t.downtime, 1), unit: 'ч', sub: ['4 участка'], st: t.downtime > 6 ? 'warn' : 'norm' },
    ];

    const crit = CP.alerts.find((a) => a.level === 'crit');
    const problemCount = CP.sections.filter((s) => s.status !== 'norm').length;

    return React.createElement('div', { className: 'd1' }, [
      // ── SIDEBAR ──
      React.createElement('aside', { className: 'd1-side', key: 'side' }, [
        React.createElement('div', { className: 'd1-brand', key: 'b' }, [
          React.createElement('div', { className: 'd1-logo', key: 'l' }, [
            React.createElement('div', { className: 'd1-logomark', key: 'm' }, React.createElement(CPIcon, { name: 'gauge', size: 17, stroke: 2.2 })),
            React.createElement('div', { className: 'd1-logotext', key: 't' }, 'ЦЕХ.ПУЛЬС'),
          ]),
          React.createElement('div', { className: 'd1-shop', key: 's' }, [CP.meta.shop, React.createElement('br', { key: 'br' }), CP.meta.org]),
        ]),
        React.createElement('nav', { className: 'd1-nav', key: 'n' }, [
          React.createElement('div', { className: 'd1-navlbl', key: 'l1' }, 'Производство'),
          ...nav.slice(0, 6).map((n, i) => React.createElement('div', { key: i, className: 'd1-navi' + (n.on ? ' on' : '') }, [
            React.createElement(CPIcon, { name: n.ic, size: 17, key: 'i' }), React.createElement('span', { key: 's' }, n.l)])),
          React.createElement('div', { className: 'd1-navlbl', key: 'l2' }, 'Администрирование'),
          ...nav.slice(6).map((n, i) => React.createElement('div', { key: 'a' + i, className: 'd1-navi' }, [
            React.createElement(CPIcon, { name: n.ic, size: 17, key: 'i' }), React.createElement('span', { key: 's' }, n.l)])),
        ]),
        React.createElement('div', { className: 'd1-side-foot', key: 'f' },
          React.createElement('div', { className: 'd1-role', key: 'r' }, [
            React.createElement('div', { className: 'd1-avatar', key: 'a' }, 'НЦ'),
            React.createElement('div', { key: 't', style: { lineHeight: 1.3 } }, [
              React.createElement('div', { key: 'n', style: { color: '#e6edf3', fontWeight: 600, fontSize: 12.5 } }, roleObj.label),
              React.createElement('div', { key: 'o', style: { color: '#7e8b97', fontSize: 11 } }, 'смена 08:00–20:00'),
            ]),
            React.createElement(CPIcon, { name: 'logout', size: 16, key: 'o', style: { marginLeft: 'auto', color: '#5f6d79' } }),
          ])),
      ]),
      // ── MAIN ──
      React.createElement('div', { className: 'd1-main', key: 'main' }, [
        React.createElement('header', { className: 'd1-top', key: 'top' }, [
          React.createElement('div', { key: 'ttl' }, [
            React.createElement('div', { className: 'd1-ttl', key: 't' }, 'Сводка цеха'),
            React.createElement('div', { className: 'd1-sub', key: 's' }, CP.meta.dateLabel + ' · смена ДЕНЬ активна'),
          ]),
          React.createElement('div', { className: 'd1-spacer', key: 'sp' }),
          // роль
          React.createElement('div', { key: 'role', className: 'd1-seg' }, CP.roles.slice(0, 3).map((r) =>
            React.createElement('button', { key: r.id, className: role === r.id ? 'on' : '', onClick: () => setRole(r.id) }, r.label.split(' ')[0]))),
          // scope
          React.createElement('div', { key: 'scope', className: 'd1-seg' }, [
            ['DAY', 'sun', 'День'], ['NIGHT', 'moon', 'Ночь'], ['ALL', 'layers', 'Всё'],
          ].map(([v, ic, l]) => React.createElement('button', { key: v, className: scope === v ? 'on' : '', onClick: () => setScope(v) },
            [React.createElement(CPIcon, { name: ic, size: 13, key: 'i' }), l]))),
          // units
          React.createElement('div', { key: 'unit', className: 'd1-seg' }, [['t', 'т'], ['kg', 'кг']].map(([v, l]) =>
            React.createElement('button', { key: v, className: unit === v ? 'on' : '', onClick: () => setUnit(v) }, l))),
          React.createElement('div', { key: 'search', className: 'd1-iconbtn' }, React.createElement(CPIcon, { name: 'search', size: 17 })),
          React.createElement('div', { key: 'bell', className: 'd1-iconbtn' }, [React.createElement(CPIcon, { name: 'bell', size: 17, key: 'i' }), React.createElement('span', { className: 'd1-dot', key: 'd' })]),
        ]),
        React.createElement('div', { className: 'd1-body', key: 'body' }, [
          // critical banner
          React.createElement('div', { className: 'd1-crit', key: 'crit' }, [
            React.createElement('span', { className: 'ic', key: 'i' }, React.createElement(CPIcon, { name: 'alert', size: 16, stroke: 2.4 })),
            React.createElement('div', { key: 't', style: { flex: 1 } }, [
              React.createElement('span', { key: 'a', style: { fontWeight: 600, color: T.crit } }, 'Критично · ' + crit.section + ' — ' + crit.title + '. '),
              React.createElement('span', { key: 'b', style: { color: T.ink2 } }, crit.text),
            ]),
            React.createElement('span', { key: 'c', style: { color: T.crit, fontWeight: 600, fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap' } }, 'Открыть наряд →'),
          ]),
          // kpis
          React.createElement('div', { className: 'd1-kpis', key: 'kpis' }, kpis.map((k, i) =>
            React.createElement('div', { className: 'd1-kpi', key: i }, [
              k.st && React.createElement('span', { className: 'k-accent', key: 'ac', style: { background: STC[k.st] } }),
              React.createElement('div', { className: 'k-lbl', key: 'l' }, [React.createElement(CPIcon, { name: k.icon, size: 13, key: 'i', style: { color: T.ink3 } }), k.lbl]),
              React.createElement('div', { className: 'k-val mono', key: 'v', style: k.st ? { color: STC[k.st] } : null }, [k.val, React.createElement('span', { className: 'k-unit', key: 'u' }, k.unit)]),
              React.createElement('div', { className: 'k-sub', key: 's' }, [k.sub[0], k.trend && React.createElement(Trend, { key: 'tr', pct: k.trend.pct, good: k.trend.good }), k.st && React.createElement(StatusPill, { key: 'sp', st: k.st })]),
            ]))),
          // charts row
          React.createElement('div', { className: 'd1-row', key: 'charts', style: { gridTemplateColumns: '1fr 360px' } }, [
            React.createElement('div', { className: 'd1-card', key: 'pf' }, [
              React.createElement('div', { className: 'd1-chd', key: 'h' }, [
                React.createElement('h3', { key: 't' }, 'План / факт по дням'),
                React.createElement('div', { className: 'right', key: 'r' },
                  React.createElement('div', { className: 'd1-legend', key: 'lg' }, [
                    React.createElement('span', { key: 'd' }, [React.createElement('i', { key: 'i', style: { background: T.accent } }), 'Факт день']),
                    React.createElement('span', { key: 'n' }, [React.createElement('i', { key: 'i', style: { background: '#8fb4dc' } }), 'Факт ночь']),
                    React.createElement('span', { key: 'p' }, [React.createElement('i', { key: 'i', style: { background: T.crit, height: 3, borderRadius: 1 } }), 'План']),
                  ])),
              ]),
              React.createElement('div', { className: 'd1-cbody', key: 'b' }, React.createElement(PlanFactChart, { scope, unit })),
            ]),
            React.createElement('div', { className: 'd1-card', key: 'dn' }, [
              React.createElement('div', { className: 'd1-chd', key: 'h' }, React.createElement('h3', { key: 't' }, 'День / Ночь и динамика')),
              React.createElement('div', { className: 'd1-cbody', key: 'b', style: { display: 'flex', flexDirection: 'column', gap: 14 } }, [
                ...[['День', t.factDay, T.accent], ['Ночь', t.factNight, '#8fb4dc']].map(([l, v, c], i) => {
                  const tot = t.factDay + t.factNight;
                  return React.createElement('div', { key: i }, [
                    React.createElement('div', { key: 'r', style: { display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 } }, [
                      React.createElement('span', { key: 'l', style: { color: T.ink2, display: 'flex', alignItems: 'center', gap: 6 } }, [React.createElement(CPIcon, { name: i === 0 ? 'sun' : 'moon', size: 13, key: 'i' }), l]),
                      React.createElement('span', { key: 'v', className: 'mono', style: { fontWeight: 600 } }, [CP.mass(v, unit), '  ', React.createElement('span', { key: 'p', style: { color: T.ink3 } }, CP.nf((v / tot) * 100, 0) + '%')]),
                    ]),
                    React.createElement('div', { key: 'b', style: { height: 9, background: T.lineSoft, borderRadius: 2, overflow: 'hidden' } },
                      React.createElement('div', { style: { width: (v / tot) * 100 + '%', height: '100%', background: c } })),
                  ]);
                }),
                React.createElement('div', { key: 'sp', style: { borderTop: '1px solid ' + T.lineSoft, paddingTop: 12 } }, [
                  React.createElement('div', { key: 'l', style: { fontSize: 11, color: T.ink2, marginBottom: 4, display: 'flex', justifyContent: 'space-between' } }, [
                    React.createElement('span', { key: 'a' }, 'Динамика выпуска, 10 дн.'), React.createElement('span', { key: 'b', className: 'mono', style: { color: T.norm, fontWeight: 600 } }, '+4.2%')]),
                  React.createElement(MiniSpark, { key: 'sp', unit }),
                ]),
              ]),
            ]),
          ]),
          // bottom row
          React.createElement('div', { className: 'd1-row', key: 'bottom', style: { gridTemplateColumns: '1fr 420px', alignItems: 'start' } }, [
            // table
            React.createElement('div', { className: 'd1-card', key: 'tbl' }, [
              React.createElement('div', { className: 'd1-chd', key: 'h' }, [
                React.createElement('h3', { key: 't' }, 'Участки цеха'),
                React.createElement('span', { className: 'cnt', key: 'c' }, CP.sections.length + ' из 24'),
                React.createElement('div', { className: 'right', key: 'r', style: { display: 'flex', gap: 8, alignItems: 'center' } }, [
                  React.createElement('span', { key: 'p', className: 'd1-tag', style: { background: T.critBg, color: T.crit } }, problemCount + ' проблемных'),
                ]),
              ]),
              React.createElement('table', { className: 'd1-tbl', key: 'tb' }, [
                React.createElement('thead', { key: 'h' }, React.createElement('tr', {}, [
                  React.createElement('th', { key: 'c', className: 'l' }, 'Участок'),
                  React.createElement('th', { key: 'f' }, 'Факт, ' + CP.unitLabel(unit)),
                  React.createElement('th', { key: 'p', className: 'l' }, 'Выполнение'),
                  React.createElement('th', { key: 'pr' }, 'кг/ч·ч'),
                  React.createElement('th', { key: 'd' }, 'Брак'),
                  React.createElement('th', { key: 'dt' }, 'Простой'),
                  React.createElement('th', { key: 's', className: 'l' }, 'Статус'),
                ])),
                React.createElement('tbody', { key: 'b' }, CP.sections.map((s, i) => {
                  const kp = CP.sectionKpi(s, scope);
                  const pct = kp.planPct;
                  const barCol = pct == null ? T.ink3 : pct >= 95 ? T.norm : pct >= 85 ? T.warn : T.crit;
                  return React.createElement('tr', { key: i, className: s.status === 'norm' ? '' : s.status }, [
                    React.createElement('td', { key: 'c', className: 'l' }, [
                      React.createElement('span', { className: 'd1-code', key: 'code' }, s.code),
                      React.createElement('span', { key: 'tp', style: { color: T.ink2, marginLeft: 8 } }, s.type),
                      React.createElement('div', { key: 'r', style: { fontSize: 10.5, color: T.ink3 } }, s.resp),
                    ]),
                    React.createElement('td', { key: 'f', className: 'mono', style: { fontWeight: 600 } }, kp.fact != null ? CP.mass(kp.fact, unit, false) : '—'),
                    React.createElement('td', { key: 'p', className: 'l' }, [
                      React.createElement('span', { className: 'd1-mbar', key: 'b' }, React.createElement('i', { style: { width: Math.min(100, pct || 0) + '%', background: barCol } })),
                      React.createElement('span', { key: 'v', className: 'mono', style: { fontWeight: 600, color: barCol, fontSize: 11.5 } }, pct != null ? CP.nf(pct, 0) + '%' : '—'),
                    ]),
                    React.createElement('td', { key: 'pr', className: 'mono' }, kp.productivity != null ? CP.nf(kp.productivity, 1) : '—'),
                    React.createElement('td', { key: 'd', className: 'mono', style: { color: kp.defectPct > 3 ? T.crit : T.ink } }, kp.defectPct != null ? CP.nf(kp.defectPct, 1) + '%' : '—'),
                    React.createElement('td', { key: 'dt', className: 'mono', style: { color: kp.downtime >= 3 ? T.crit : kp.downtime > 0 ? T.warn : T.ink3 } }, kp.downtime > 0 ? CP.nf(kp.downtime, 1) + ' ч' : '—'),
                    React.createElement('td', { key: 's', className: 'l' }, React.createElement(StatusPill, { st: s.status })),
                  ]);
                })),
              ]),
            ]),
            // right column
            React.createElement('div', { key: 'right', style: { display: 'flex', flexDirection: 'column', gap: 14 } }, [
              // незакрытые смены
              React.createElement('div', { className: 'd1-card', key: 'open' }, [
                React.createElement('div', { className: 'd1-chd', key: 'h' }, [React.createElement('h3', { key: 't' }, 'Незакрытые смены'), React.createElement('span', { className: 'cnt', key: 'c' }, CP.openShifts.length)]),
                React.createElement('div', { key: 'b' }, CP.openShifts.map((o, i) =>
                  React.createElement('div', { className: 'd1-li', key: i }, [
                    React.createElement('span', { key: 'sh', className: 'd1-tag', style: { background: o.shift === 'DAY' ? '#e8f0f9' : '#eceef2', color: o.shift === 'DAY' ? T.accent : T.ink2 } }, o.shift === 'DAY' ? 'ДЕНЬ' : 'НОЧЬ'),
                    React.createElement('div', { key: 'm', style: { flex: 1, minWidth: 0 } }, [
                      React.createElement('div', { key: 'a', style: { fontWeight: 600, fontSize: 12.5 } }, [React.createElement('span', { className: 'd1-code', key: 'c' }, o.section), '  ', React.createElement('span', { key: 'd', style: { color: T.ink3, fontWeight: 400 } }, o.date)]),
                      React.createElement('div', { key: 'b', style: { fontSize: 11, color: T.ink2 } }, o.resp),
                    ]),
                    React.createElement('span', { key: 'st', className: 'd1-tag', style: { background: o.status === 'DRAFT' ? T.warnBg : '#eef2f6', color: o.status === 'DRAFT' ? T.warn : T.ink2 } }, CP.ST_LABEL[o.status]),
                  ]))),
              ]),
              // активные заявки
              React.createElement('div', { className: 'd1-card', key: 'req' }, [
                React.createElement('div', { className: 'd1-chd', key: 'h' }, [React.createElement('h3', { key: 't' }, 'Активные заявки'), React.createElement('span', { className: 'cnt', key: 'c' }, CP.requests.length)]),
                React.createElement('div', { key: 'b' }, CP.requests.slice(0, 4).map((r, i) =>
                  React.createElement('div', { className: 'd1-li', key: i }, [
                    React.createElement('div', { key: 'm', style: { flex: 1, minWidth: 0 } }, [
                      React.createElement('div', { key: 'a', style: { fontSize: 12.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, r.item),
                      React.createElement('div', { key: 'b', style: { fontSize: 11, color: T.ink2, marginTop: 2 } }, [
                        React.createElement('span', { className: 'd1-code', key: 'c', style: { fontSize: 11 } }, r.section), ' · ', CP.RR_TYPE[r.type], r.qty ? ' · ' + CP.nf(r.qty, 0) + ' ' + r.unit : '', ' · ', r.age]),
                    ]),
                    r.priority === 1 && React.createElement('span', { key: 'p', className: 'd1-tag', style: { background: T.critBg, color: T.crit } }, '!'),
                    React.createElement('span', { key: 'st', className: 'd1-tag', style: { background: r.status === 'NEW' ? '#e8f0f9' : '#eef2f6', color: r.status === 'NEW' ? T.accent : T.ink2 } }, CP.RR_STATUS[r.status]),
                  ]))),
              ]),
            ]),
          ]),
        ]),
      ]),
    ]);
  }

  window.Dir1 = Dir1;
})();
