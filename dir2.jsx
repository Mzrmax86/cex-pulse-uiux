// Цех.Пульс — Направление 2 «Современный технологичный».
// Тёмная тема, мягкое синее свечение, карточная композиция, воздух,
// area-график план/факт, кольцо День/Ночь. → window.Dir2
(function () {
  const { CPIcon } = window;

  const T = {
    bg: '#0d1320', bgGrad: 'radial-gradient(900px 400px at 78% -8%, rgba(91,141,239,.16), transparent 60%)',
    panel: '#141d2e', panel2: '#192338', line: '#26324b', lineSoft: '#1e2839',
    ink: '#eaf0fa', ink2: '#9aa8c2', ink3: '#647394',
    accent: '#5b8def', accent2: '#7aa6ff', accentGlow: 'rgba(91,141,239,.35)',
    norm: '#34d399', warn: '#fbbf24', crit: '#f87171',
    normBg: 'rgba(52,211,153,.12)', warnBg: 'rgba(251,191,36,.13)', critBg: 'rgba(248,113,113,.13)',
    sans: '"Onest", system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
  };

  const STYLE = `
  .d2{position:relative;width:1440px;font-family:${T.sans};background:${T.bg};background-image:${T.bgGrad};
      color:${T.ink};display:grid;grid-template-columns:236px 1fr;font-size:13.5px;line-height:1.4;-webkit-font-smoothing:antialiased}
  .d2 *{box-sizing:border-box}
  .d2 .mono{font-family:${T.mono};font-feature-settings:"tnum" 1;letter-spacing:-.02em}
  .d2-side{padding:22px 16px;display:flex;flex-direction:column;gap:6px;border-right:1px solid ${T.line}}
  .d2-brand{display:flex;align-items:center;gap:11px;padding:4px 8px 18px}
  .d2-mark{width:34px;height:34px;border-radius:10px;background:linear-gradient(150deg,${T.accent},#3f6fd8);display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 6px 18px ${T.accentGlow}}
  .d2-bt{font-weight:700;font-size:16px;letter-spacing:.02em}
  .d2-bs{font-size:11px;color:${T.ink3}}
  .d2-navlbl{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:${T.ink3};padding:14px 10px 6px;font-weight:600}
  .d2-navi{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:11px;color:${T.ink2};cursor:pointer;font-weight:500;transition:.14s;position:relative}
  .d2-navi:hover{background:${T.panel};color:${T.ink}}
  .d2-navi.on{background:linear-gradient(100deg,rgba(91,141,239,.22),rgba(91,141,239,.06));color:#fff;box-shadow:inset 0 0 0 1px rgba(91,141,239,.32)}
  .d2-navi.on::before{content:'';position:absolute;left:-16px;top:9px;bottom:9px;width:3px;border-radius:3px;background:${T.accent};box-shadow:0 0 10px ${T.accent}}
  .d2-navi svg{color:${T.ink3}}.d2-navi.on svg,.d2-navi:hover svg{color:${T.accent2}}
  .d2-side-foot{margin-top:auto;display:flex;align-items:center;gap:11px;padding:12px;border-radius:12px;background:${T.panel};border:1px solid ${T.line}}
  .d2-av{width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;color:${T.accent2};background:#1d2840}
  .d2-main{display:flex;flex-direction:column;min-width:0}
  .d2-top{height:70px;display:flex;align-items:center;gap:16px;padding:0 26px;border-bottom:1px solid ${T.line}}
  .d2-ttl{font-size:19px;font-weight:700;letter-spacing:-.02em}
  .d2-sub{font-size:12px;color:${T.ink2};display:flex;align-items:center;gap:7px;margin-top:2px}
  .d2-live{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:${T.norm};background:${T.normBg};padding:3px 9px;border-radius:20px}
  .d2-live i{width:7px;height:7px;border-radius:50%;background:${T.norm};box-shadow:0 0 8px ${T.norm}}
  .d2-sp{flex:1}
  .d2-seg{display:flex;gap:3px;padding:3px;background:${T.panel};border:1px solid ${T.line};border-radius:11px}
  .d2-seg button{border:0;background:transparent;color:${T.ink2};padding:7px 13px;border-radius:8px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;transition:.13s}
  .d2-seg button.on{background:${T.accent};color:#fff;box-shadow:0 3px 12px ${T.accentGlow}}
  .d2-seg button:not(.on):hover{background:${T.panel2};color:${T.ink}}
  .d2-ico{width:38px;height:38px;border-radius:11px;background:${T.panel};border:1px solid ${T.line};color:${T.ink2};display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative}
  .d2-ico:hover{color:${T.ink};border-color:${T.accent}}
  .d2-ndot{position:absolute;top:8px;right:9px;width:7px;height:7px;border-radius:50%;background:${T.crit};box-shadow:0 0 6px ${T.crit}}
  .d2-body{padding:20px 26px 28px;display:flex;flex-direction:column;gap:18px}
  .d2-card{background:${T.panel};border:1px solid ${T.line};border-radius:16px;position:relative;overflow:hidden}
  .d2-card.glow::after{content:'';position:absolute;inset:0 0 auto 0;height:1px;background:linear-gradient(90deg,transparent,rgba(122,166,255,.5),transparent)}
  .d2-chd{display:flex;align-items:center;gap:11px;padding:16px 18px 12px}
  .d2-chd h3{font-size:14.5px;font-weight:700;margin:0;letter-spacing:-.01em}
  .d2-chd .cnt{font-family:${T.mono};font-size:11px;color:${T.ink2};background:${T.panel2};border-radius:20px;padding:2px 9px}
  .d2-chd .r{margin-left:auto;font-size:12px;color:${T.ink3}}
  .d2-crit{display:flex;align-items:center;gap:15px;padding:15px 18px;border-radius:16px;background:linear-gradient(100deg,rgba(248,113,113,.16),rgba(248,113,113,.05));border:1px solid rgba(248,113,113,.32)}
  .d2-crit .ic{width:38px;height:38px;border-radius:11px;background:rgba(248,113,113,.2);color:${T.crit};display:flex;align-items:center;justify-content:center;flex:0 0 auto;box-shadow:0 0 16px rgba(248,113,113,.25)}
  .d2-kpis{display:grid;grid-template-columns:repeat(6,1fr);gap:14px}
  .d2-kpi{background:${T.panel};border:1px solid ${T.line};border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;transition:.16s}
  .d2-kpi:hover{border-color:${T.accent};box-shadow:0 8px 26px rgba(0,0,0,.4),0 0 0 1px ${T.accent}}
  .d2-kc{display:flex;align-items:center;justify-content:space-between}
  .d2-chip{width:30px;height:30px;border-radius:9px;background:${T.panel2};display:flex;align-items:center;justify-content:center;color:${T.accent2}}
  .d2-klbl{font-size:11px;color:${T.ink2};font-weight:600;letter-spacing:.02em}
  .d2-kval{font-size:25px;font-weight:700;letter-spacing:-.03em;line-height:1}
  .d2-ku{font-size:12.5px;color:${T.ink2};font-weight:600;margin-left:3px}
  .d2-delta{display:inline-flex;align-items:center;gap:3px;font-family:${T.mono};font-size:11px;font-weight:700;padding:2px 7px;border-radius:7px}
  .d2-tbl{width:100%;border-collapse:collapse;font-size:13px}
  .d2-tbl th{text-align:right;font-size:10.5px;letter-spacing:.04em;text-transform:uppercase;color:${T.ink3};font-weight:600;padding:11px 16px;border-bottom:1px solid ${T.line}}
  .d2-tbl th.l,.d2-tbl td.l{text-align:left}
  .d2-tbl td{padding:13px 16px;border-bottom:1px solid ${T.lineSoft};text-align:right}
  .d2-tbl tbody tr{transition:.12s}
  .d2-tbl tbody tr:hover{background:${T.panel2}}
  .d2-tbl tr:last-child td{border-bottom:0}
  .d2-code{font-family:${T.mono};font-weight:700;color:${T.accent2}}
  .d2-stp{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;padding:4px 10px 4px 7px;border-radius:20px}
  .d2-stp .sd{width:15px;height:15px;border-radius:50%;display:flex;align-items:center;justify-content:center}
  .d2-mbar{display:inline-block;width:62px;height:6px;border-radius:6px;background:${T.lineSoft};position:relative;overflow:hidden;vertical-align:middle;margin-right:9px}
  .d2-mbar i{position:absolute;left:0;top:0;bottom:0;border-radius:6px}
  .d2-li{display:flex;align-items:center;gap:12px;padding:13px 18px;border-top:1px solid ${T.lineSoft}}
  .d2-li:hover{background:${T.panel2}}
  .d2-tag{font-size:10.5px;font-weight:700;letter-spacing:.02em;padding:3px 9px;border-radius:7px;white-space:nowrap}
  .d2-legend{display:flex;gap:16px;font-size:11.5px;color:${T.ink2}}
  .d2-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
  `;
  function injectStyle() { if (document.getElementById('d2-style')) return; const s = document.createElement('style'); s.id = 'd2-style'; s.textContent = STYLE; document.head.appendChild(s); }

  const STC = { norm: T.norm, warn: T.warn, crit: T.crit };
  const STBG = { norm: T.normBg, warn: T.warnBg, crit: T.critBg };
  function StatusPill({ st }) {
    const icon = st === 'norm' ? 'check' : st === 'warn' ? 'alert' : 'x';
    return React.createElement('span', { className: 'd2-stp', style: { color: STC[st], background: STBG[st] } }, [
      React.createElement('span', { className: 'sd', key: 's', style: { background: STC[st], color: T.bg } }, React.createElement(CPIcon, { name: icon, size: 9, stroke: 3 })),
      window.CP.STATUS[st].label]);
  }
  function Delta({ pct, good }) {
    const up = pct >= 0; const positive = good === undefined ? up : (good ? up : !up);
    const col = positive ? T.norm : T.crit, bg = positive ? T.normBg : T.critBg;
    return React.createElement('span', { className: 'd2-delta', style: { color: col, background: bg } }, [
      React.createElement(CPIcon, { name: up ? 'arrowUp' : 'arrowDown', size: 10, stroke: 3, key: 'i' }), Math.abs(pct).toFixed(1) + '%']);
  }

  // Area-график: факт (заливка-градиент + линия) + план (пунктир) ──
  function AreaChart({ scope, unit }) {
    const CP = window.CP, data = CP.daily, k = unit === 'kg' ? 1000 : 1;
    const fac = data.map((d) => (scope === 'DAY' ? d.day : scope === 'NIGHT' ? d.night : d.day + d.night) * k);
    const planFrac = scope === 'ALL' ? 1 : scope === 'DAY' ? 0.6 : 0.4;
    const pla = data.map((d) => d.plan * k * planFrac);
    const W = 740, H = 240, padL = 46, padB = 28, padT = 16, padR = 12;
    const maxV = Math.max(...fac, ...pla) * 1.12;
    const X = (i) => padL + (W - padL - padR) * (i / (data.length - 1));
    const Y = (v) => padT + (H - padT - padB) * (1 - v / maxV);
    const linePts = fac.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
    const areaPts = `${X(0)},${H - padB} ` + linePts + ` ${X(data.length - 1)},${H - padB}`;
    const planPts = pla.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
    const ticks = 4;
    return React.createElement('svg', { viewBox: `0 0 ${W} ${H}`, style: { width: '100%', height: 'auto', display: 'block' } }, [
      React.createElement('defs', { key: 'def' }, React.createElement('linearGradient', { id: 'd2area', x1: 0, y1: 0, x2: 0, y2: 1 }, [
        React.createElement('stop', { key: 'a', offset: '0%', stopColor: T.accent, stopOpacity: 0.42 }),
        React.createElement('stop', { key: 'b', offset: '100%', stopColor: T.accent, stopOpacity: 0.02 })])),
      ...Array.from({ length: ticks + 1 }).map((_, i) => { const v = (maxV / ticks) * i, yy = Y(v);
        return React.createElement('g', { key: 'g' + i }, [
          React.createElement('line', { key: 'l', x1: padL, x2: W - padR, y1: yy, y2: yy, stroke: T.lineSoft, strokeWidth: 1 }),
          React.createElement('text', { key: 't', x: padL - 9, y: yy + 3.5, textAnchor: 'end', fontSize: 10, fill: T.ink3, fontFamily: T.mono }, CP.nf(v, 0))]); }),
      React.createElement('polygon', { key: 'area', points: areaPts, fill: 'url(#d2area)' }),
      React.createElement('polyline', { key: 'pl', points: planPts, fill: 'none', stroke: T.ink3, strokeWidth: 2, strokeDasharray: '5 5' }),
      React.createElement('polyline', { key: 'fl', points: linePts, fill: 'none', stroke: T.accent2, strokeWidth: 2.6, strokeLinejoin: 'round' }),
      ...fac.map((v, i) => React.createElement('circle', { key: 'c' + i, cx: X(i), cy: Y(v), r: i === fac.length - 1 ? 4.5 : 2.6, fill: i === fac.length - 1 ? '#fff' : T.accent2, stroke: i === fac.length - 1 ? T.accent : 'none', strokeWidth: 2.5 })),
      ...data.map((d, i) => React.createElement('text', { key: 'x' + i, x: X(i), y: H - padB + 15, textAnchor: 'middle', fontSize: 9.5, fill: i === data.length - 1 ? T.ink : T.ink3, fontFamily: T.mono, fontWeight: i === data.length - 1 ? 700 : 400 }, d.d)),
    ]);
  }

  // Кольцо День/Ночь
  function DonutDN({ unit }) {
    const CP = window.CP, t = CP.totals('ALL');
    const day = t.factDay, night = t.factNight, tot = day + night;
    const r = 58, c = 2 * Math.PI * r, dayLen = c * (day / tot);
    return React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 18 } }, [
      React.createElement('svg', { key: 'svg', width: 140, height: 140, viewBox: '0 0 140 140' }, [
        React.createElement('circle', { key: 'bg', cx: 70, cy: 70, r, fill: 'none', stroke: '#243049', strokeWidth: 15 }),
        React.createElement('circle', { key: 'n', cx: 70, cy: 70, r, fill: 'none', stroke: '#3a5694', strokeWidth: 15, strokeDasharray: `${c} ${c}`, transform: 'rotate(-90 70 70)' }),
        React.createElement('circle', { key: 'd', cx: 70, cy: 70, r, fill: 'none', stroke: T.accent, strokeWidth: 15, strokeLinecap: 'round', strokeDasharray: `${dayLen} ${c}`, transform: 'rotate(-90 70 70)' }),
        React.createElement('text', { key: 't1', x: 70, y: 66, textAnchor: 'middle', fontSize: 22, fontWeight: 700, fill: T.ink, fontFamily: T.mono }, CP.mass(tot, unit, false)),
        React.createElement('text', { key: 't2', x: 70, y: 84, textAnchor: 'middle', fontSize: 11, fill: T.ink3 }, CP.unitLabel(unit) + ' всего'),
      ]),
      React.createElement('div', { key: 'leg', style: { display: 'flex', flexDirection: 'column', gap: 12 } }, [['День', day, T.accent, 'sun'], ['Ночь', night, '#3a5694', 'moon']].map(([l, v, col, ic], i) =>
        React.createElement('div', { key: i }, [
          React.createElement('div', { key: 'a', style: { display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: T.ink2 } }, [React.createElement('span', { key: 'd', style: { width: 9, height: 9, borderRadius: 3, background: col } }), React.createElement(CPIcon, { name: ic, size: 13, key: 'i' }), l]),
          React.createElement('div', { key: 'b', className: 'mono', style: { fontSize: 17, fontWeight: 700, marginTop: 3 } }, [CP.mass(v, unit), React.createElement('span', { key: 'p', style: { color: T.ink3, fontSize: 12, marginLeft: 6, fontWeight: 500 } }, CP.nf((v / tot) * 100, 0) + '%')]),
        ]))),
    ]);
  }

  function Dir2() {
    injectStyle();
    const CP = window.CP;
    const [scope, setScope] = React.useState('ALL');
    const [unit, setUnit] = React.useState('t');
    const [role, setRole] = React.useState('director');
    const t = CP.totals(scope);
    const roleObj = CP.roles.find((r) => r.id === role);
    const crit = CP.alerts.find((a) => a.level === 'crit');
    const problems = CP.sections.filter((s) => s.status !== 'norm');

    const nav = [['gauge', 'Обзор', true], ['table', 'Участки'], ['clipboard', 'Сменные отчёты'], ['chart', 'Аналитика'], ['alert', 'Простои · брак'], ['box', 'Заявки'], ['gear', 'Настройки']];
    const kpis = [
      { lbl: 'Общий выпуск', icon: 'box', val: CP.mass(t.fact, unit, false), unit: CP.unitLabel(unit), delta: { pct: 4.2, good: true } },
      { lbl: 'Выполнение плана', icon: 'gauge', val: CP.nf(t.planPct, 0), unit: '%', st: t.planPct >= 95 ? 'norm' : t.planPct >= 85 ? 'warn' : 'crit' },
      { lbl: 'Произв-ть', icon: 'people', val: CP.nf(t.productivity, 1), unit: 'кг/ч·ч', delta: { pct: 1.8, good: true } },
      { lbl: 'ФОТ / тонну', icon: 'chart', val: CP.nf(t.payrollPerTon / 1000, 1), unit: 'тыс/т', delta: { pct: 2.1, good: false } },
      { lbl: 'Брак', icon: 'alert', val: CP.nf(t.defectPct, 1), unit: '%', st: t.defectPct <= 3 ? 'norm' : 'warn' },
      { lbl: 'Простой', icon: 'clock', val: CP.nf(t.downtime, 1), unit: 'ч', st: t.downtime > 6 ? 'warn' : 'norm' },
    ];

    return React.createElement('div', { className: 'd2' }, [
      React.createElement('aside', { className: 'd2-side', key: 's' }, [
        React.createElement('div', { className: 'd2-brand', key: 'b' }, [
          React.createElement('div', { className: 'd2-mark', key: 'm' }, React.createElement(CPIcon, { name: 'gauge', size: 20, stroke: 2.2 })),
          React.createElement('div', { key: 't' }, [React.createElement('div', { className: 'd2-bt', key: 'a' }, 'Цех.Пульс'), React.createElement('div', { className: 'd2-bs', key: 'b' }, CP.meta.shop.replace('Цех №10 — ', ''))]),
        ]),
        React.createElement('div', { className: 'd2-navlbl', key: 'l1' }, 'Производство'),
        ...nav.slice(0, 6).map((n, i) => React.createElement('div', { key: i, className: 'd2-navi' + (n[2] ? ' on' : '') }, [React.createElement(CPIcon, { name: n[0], size: 18, key: 'i' }), React.createElement('span', { key: 's' }, n[1])])),
        React.createElement('div', { className: 'd2-navlbl', key: 'l2' }, 'Система'),
        ...nav.slice(6).map((n, i) => React.createElement('div', { key: 'g' + i, className: 'd2-navi' }, [React.createElement(CPIcon, { name: n[0], size: 18, key: 'i' }), React.createElement('span', { key: 's' }, n[1])])),
        React.createElement('div', { className: 'd2-side-foot', key: 'f' }, [
          React.createElement('div', { className: 'd2-av', key: 'a' }, 'ДР'),
          React.createElement('div', { key: 't', style: { minWidth: 0, flex: 1 } }, [
            React.createElement('div', { key: 'a', style: { fontWeight: 600, fontSize: 13 } }, roleObj.label),
            React.createElement('div', { key: 'b', style: { fontSize: 11, color: T.ink3 } }, CP.meta.org.replace('ООО ', '')),
          ]),
          React.createElement(CPIcon, { name: 'logout', size: 16, key: 'o', style: { color: T.ink3 } }),
        ]),
      ]),
      React.createElement('div', { className: 'd2-main', key: 'm' }, [
        React.createElement('header', { className: 'd2-top', key: 't' }, [
          React.createElement('div', { key: 'h' }, [
            React.createElement('div', { className: 'd2-ttl', key: 'a' }, 'Обзор производства'),
            React.createElement('div', { className: 'd2-sub', key: 'b' }, [CP.meta.dateLabel, React.createElement('span', { className: 'd2-live', key: 'l' }, [React.createElement('i', { key: 'i' }), 'смена ДЕНЬ · онлайн'])]),
          ]),
          React.createElement('div', { className: 'd2-sp', key: 'sp' }),
          React.createElement('div', { className: 'd2-seg', key: 'role' }, CP.roles.slice(0, 3).map((r) => React.createElement('button', { key: r.id, className: role === r.id ? 'on' : '', onClick: () => setRole(r.id) }, r.label.split(' ')[0]))),
          React.createElement('div', { className: 'd2-seg', key: 'scope' }, [['DAY', 'sun', 'День'], ['NIGHT', 'moon', 'Ночь'], ['ALL', 'layers', 'Всё']].map(([v, ic, l]) => React.createElement('button', { key: v, className: scope === v ? 'on' : '', onClick: () => setScope(v) }, [React.createElement(CPIcon, { name: ic, size: 14, key: 'i' }), l]))),
          React.createElement('div', { className: 'd2-seg', key: 'unit' }, [['t', 'т'], ['kg', 'кг']].map(([v, l]) => React.createElement('button', { key: v, className: unit === v ? 'on' : '', onClick: () => setUnit(v) }, l))),
          React.createElement('div', { className: 'd2-ico', key: 'bell' }, [React.createElement(CPIcon, { name: 'bell', size: 18, key: 'i' }), React.createElement('span', { className: 'd2-ndot', key: 'd' })]),
        ]),
        React.createElement('div', { className: 'd2-body', key: 'b' }, [
          React.createElement('div', { className: 'd2-crit', key: 'crit' }, [
            React.createElement('span', { className: 'ic', key: 'i' }, React.createElement(CPIcon, { name: 'alert', size: 19, stroke: 2.3 })),
            React.createElement('div', { key: 't', style: { flex: 1 } }, [
              React.createElement('div', { key: 'a', style: { fontWeight: 700, color: '#ffd0cd', fontSize: 14 } }, 'Критическое отклонение · ' + crit.section + ' — ' + crit.title),
              React.createElement('div', { key: 'b', style: { color: T.ink2, fontSize: 12.5, marginTop: 2 } }, crit.text),
            ]),
            React.createElement('button', { key: 'c', style: { border: 0, background: 'rgba(248,113,113,.2)', color: '#ffd0cd', fontWeight: 600, fontSize: 12.5, padding: '9px 14px', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' } }, 'Открыть наряд →'),
          ]),
          React.createElement('div', { className: 'd2-kpis', key: 'kpis' }, kpis.map((k, i) => React.createElement('div', { className: 'd2-kpi', key: i }, [
            React.createElement('div', { className: 'd2-kc', key: 'c' }, [
              React.createElement('span', { className: 'd2-chip', key: 'ch' }, React.createElement(CPIcon, { name: k.icon, size: 16 })),
              k.delta ? React.createElement(Delta, { key: 'd', pct: k.delta.pct, good: k.delta.good }) : React.createElement('span', { key: 'd', className: 'd2-stp', style: { color: STC[k.st], background: STBG[k.st], padding: '3px 9px 3px 6px' } }, [React.createElement('span', { className: 'sd', key: 's', style: { background: STC[k.st], color: T.bg } }, React.createElement(CPIcon, { name: k.st === 'norm' ? 'check' : k.st === 'warn' ? 'alert' : 'x', size: 8, stroke: 3 })), CP.STATUS[k.st].label]),
            ]),
            React.createElement('div', { key: 'v' }, [
              React.createElement('div', { className: 'd2-klbl', key: 'l' }, k.lbl),
              React.createElement('div', { key: 'val', style: { marginTop: 6 } }, [React.createElement('span', { className: 'd2-kval mono', key: 'a', style: k.st ? { color: STC[k.st] } : null }, k.val), React.createElement('span', { className: 'd2-ku', key: 'u' }, k.unit)]),
            ]),
          ]))),
          React.createElement('div', { key: 'charts', style: { display: 'grid', gridTemplateColumns: '1fr 380px', gap: 18 } }, [
            React.createElement('div', { className: 'd2-card glow', key: 'pf' }, [
              React.createElement('div', { className: 'd2-chd', key: 'h' }, [React.createElement('h3', { key: 't' }, 'Динамика план / факт'), React.createElement('span', { className: 'r', key: 'r' }, React.createElement('div', { className: 'd2-legend' }, [React.createElement('span', { key: 'f' }, [React.createElement('i', { key: 'i', style: { background: T.accent2 } }), 'Факт']), React.createElement('span', { key: 'p' }, [React.createElement('i', { key: 'i', style: { background: T.ink3, height: 3, borderRadius: 2 } }), 'План'])]))]),
              React.createElement('div', { key: 'b', style: { padding: '4px 16px 16px' } }, React.createElement(AreaChart, { scope, unit })),
            ]),
            React.createElement('div', { className: 'd2-card', key: 'dn' }, [
              React.createElement('div', { className: 'd2-chd', key: 'h' }, React.createElement('h3', { key: 't' }, 'День / Ночь')),
              React.createElement('div', { key: 'b', style: { padding: '8px 18px 18px' } }, React.createElement(DonutDN, { unit })),
            ]),
          ]),
          React.createElement('div', { key: 'bottom', style: { display: 'grid', gridTemplateColumns: '1fr 420px', gap: 18, alignItems: 'start' } }, [
            React.createElement('div', { className: 'd2-card', key: 'tbl' }, [
              React.createElement('div', { className: 'd2-chd', key: 'h' }, [React.createElement('h3', { key: 't' }, 'Участки'), React.createElement('span', { className: 'cnt', key: 'c' }, CP.sections.length + ' / 24'), React.createElement('span', { className: 'r', key: 'r', style: { color: T.crit, fontWeight: 600 } }, problems.length + ' требуют внимания')]),
              React.createElement('table', { className: 'd2-tbl', key: 'tb' }, [
                React.createElement('thead', { key: 'h' }, React.createElement('tr', {}, [
                  React.createElement('th', { key: 'c', className: 'l' }, 'Участок'),
                  React.createElement('th', { key: 'f' }, 'Факт ' + CP.unitLabel(unit)),
                  React.createElement('th', { key: 'p', className: 'l' }, 'Выполнение'),
                  React.createElement('th', { key: 'pr' }, 'кг/ч·ч'),
                  React.createElement('th', { key: 'd' }, 'Брак'),
                  React.createElement('th', { key: 's', className: 'l' }, 'Статус')])),
                React.createElement('tbody', { key: 'b' }, CP.sections.map((s, i) => {
                  const kp = CP.sectionKpi(s, scope), pct = kp.planPct;
                  const col = pct == null ? T.ink3 : pct >= 95 ? T.norm : pct >= 85 ? T.warn : T.crit;
                  return React.createElement('tr', { key: i }, [
                    React.createElement('td', { key: 'c', className: 'l' }, [React.createElement('div', { key: 'a', style: { display: 'flex', alignItems: 'baseline', gap: 9 } }, [React.createElement('span', { className: 'd2-code', key: 'c' }, s.code), React.createElement('span', { key: 't', style: { fontWeight: 600 } }, s.type)]), React.createElement('div', { key: 'b', style: { fontSize: 11.5, color: T.ink3, marginTop: 2 } }, s.resp)]),
                    React.createElement('td', { key: 'f', className: 'mono', style: { fontWeight: 700 } }, kp.fact != null ? CP.mass(kp.fact, unit, false) : '—'),
                    React.createElement('td', { key: 'p', className: 'l' }, [React.createElement('span', { className: 'd2-mbar', key: 'b' }, React.createElement('i', { style: { width: Math.min(100, pct || 0) + '%', background: col, boxShadow: '0 0 8px ' + col } })), React.createElement('span', { key: 'v', className: 'mono', style: { fontWeight: 700, color: col } }, pct != null ? CP.nf(pct, 0) + '%' : '—')]),
                    React.createElement('td', { key: 'pr', className: 'mono', style: { color: T.ink2 } }, kp.productivity != null ? CP.nf(kp.productivity, 1) : '—'),
                    React.createElement('td', { key: 'd', className: 'mono', style: { color: kp.defectPct > 3 ? T.crit : T.ink2 } }, kp.defectPct != null ? CP.nf(kp.defectPct, 1) + '%' : '—'),
                    React.createElement('td', { key: 's', className: 'l' }, React.createElement(StatusPill, { st: s.status })),
                  ]);
                })),
              ]),
            ]),
            React.createElement('div', { key: 'right', style: { display: 'flex', flexDirection: 'column', gap: 18 } }, [
              React.createElement('div', { className: 'd2-card', key: 'open' }, [
                React.createElement('div', { className: 'd2-chd', key: 'h' }, [React.createElement('h3', { key: 't' }, 'Незакрытые смены'), React.createElement('span', { className: 'cnt', key: 'c' }, CP.openShifts.length)]),
                ...CP.openShifts.map((o, i) => React.createElement('div', { className: 'd2-li', key: i }, [
                  React.createElement('span', { key: 'sh', className: 'd2-tag', style: { background: o.shift === 'DAY' ? 'rgba(91,141,239,.15)' : T.panel2, color: o.shift === 'DAY' ? T.accent2 : T.ink2 } }, o.shift === 'DAY' ? 'ДЕНЬ' : 'НОЧЬ'),
                  React.createElement('div', { key: 'm', style: { flex: 1, minWidth: 0 } }, [React.createElement('div', { key: 'a', style: { fontWeight: 600 } }, [React.createElement('span', { className: 'd2-code', key: 'c' }, o.section), ' ', React.createElement('span', { key: 'd', style: { color: T.ink3, fontWeight: 400, fontFamily: T.mono, fontSize: 12 } }, o.date)]), React.createElement('div', { key: 'b', style: { fontSize: 11.5, color: T.ink2 } }, o.resp)]),
                  React.createElement('span', { key: 'st', className: 'd2-tag', style: { background: o.status === 'DRAFT' ? T.warnBg : T.panel2, color: o.status === 'DRAFT' ? T.warn : T.ink2 } }, CP.ST_LABEL[o.status]),
                ])),
              ]),
              React.createElement('div', { className: 'd2-card', key: 'req' }, [
                React.createElement('div', { className: 'd2-chd', key: 'h' }, [React.createElement('h3', { key: 't' }, 'Активные заявки'), React.createElement('span', { className: 'cnt', key: 'c' }, CP.requests.length)]),
                ...CP.requests.slice(0, 4).map((r, i) => React.createElement('div', { className: 'd2-li', key: i }, [
                  React.createElement('div', { key: 'm', style: { flex: 1, minWidth: 0 } }, [React.createElement('div', { key: 'a', style: { fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, r.item), React.createElement('div', { key: 'b', style: { fontSize: 11.5, color: T.ink2, marginTop: 2 } }, [React.createElement('span', { className: 'd2-code', key: 'c', style: { fontSize: 11.5 } }, r.section), ' · ', CP.RR_TYPE[r.type], r.qty ? ' · ' + CP.nf(r.qty, 0) + ' ' + r.unit : '', ' · ', r.age])]),
                  r.priority === 1 && React.createElement('span', { key: 'p', className: 'd2-tag', style: { background: T.critBg, color: T.crit } }, '⚑'),
                  React.createElement('span', { key: 'st', className: 'd2-tag', style: { background: r.status === 'NEW' ? 'rgba(91,141,239,.15)' : T.panel2, color: r.status === 'NEW' ? T.accent2 : T.ink2 } }, CP.RR_STATUS[r.status]),
                ])),
              ]),
            ]),
          ]),
        ]),
      ]),
    ]);
  }
  window.Dir2 = Dir2;
})();
