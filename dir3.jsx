// Цех.Пульс — Направление 3 «Максимально простой».
// Светлая воздушная тема, зелёный акцент, крупная типографика и кнопки,
// низкая плотность — для производственного персонала и планшета. → window.Dir3
(function () {
  const { CPIcon } = window;

  const T = {
    bg: '#eef1ee', panel: '#ffffff', panel2: '#f3f6f3',
    line: '#e0e5e0', lineSoft: '#ecefec',
    ink: '#1a241e', ink2: '#5a675f', ink3: '#8a968d',
    accent: '#1f9d5f', accentDk: '#16794a', accentBg: '#e7f4ec',
    norm: '#1f9d5f', warn: '#c47d09', crit: '#d23b34',
    normBg: '#e6f4ec', warnBg: '#fbefd8', critBg: '#fbe4e2',
    sans: '"Manrope", system-ui, sans-serif',
  };

  const STYLE = `
  .d3{position:relative;width:1440px;font-family:${T.sans};background:${T.bg};color:${T.ink};
      display:grid;grid-template-columns:248px 1fr;font-size:15px;line-height:1.45;-webkit-font-smoothing:antialiased}
  .d3 *{box-sizing:border-box}
  .d3 .num{font-variant-numeric:tabular-nums;letter-spacing:-.01em}
  .d3-side{background:${T.panel};border-right:1px solid ${T.line};display:flex;flex-direction:column;padding:20px 14px}
  .d3-brand{display:flex;align-items:center;gap:12px;padding:6px 10px 22px}
  .d3-mark{width:42px;height:42px;border-radius:13px;background:${T.accent};display:flex;align-items:center;justify-content:center;color:#fff}
  .d3-bt{font-weight:800;font-size:19px;letter-spacing:-.01em}
  .d3-bs{font-size:12px;color:${T.ink3};font-weight:600}
  .d3-navi{display:flex;align-items:center;gap:14px;padding:14px 14px;border-radius:13px;color:${T.ink2};cursor:pointer;font-weight:700;font-size:15.5px;transition:.13s;margin-bottom:3px}
  .d3-navi:hover{background:${T.panel2}}
  .d3-navi.on{background:${T.accentBg};color:${T.accentDk}}
  .d3-navi svg{color:${T.ink3}}.d3-navi.on svg{color:${T.accent}}
  .d3-side-foot{margin-top:auto;display:flex;align-items:center;gap:12px;padding:14px;border-radius:14px;background:${T.panel2}}
  .d3-av{width:42px;height:42px;border-radius:12px;background:${T.accent};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px}
  .d3-main{display:flex;flex-direction:column;min-width:0}
  .d3-top{min-height:84px;background:${T.panel};border-bottom:1px solid ${T.line};display:flex;align-items:center;gap:18px;padding:16px 30px}
  .d3-ttl{font-size:25px;font-weight:800;letter-spacing:-.02em}
  .d3-sub{font-size:14px;color:${T.ink2};font-weight:600;margin-top:2px}
  .d3-sp{flex:1}
  .d3-seg{display:flex;gap:4px;padding:5px;background:${T.panel2};border-radius:14px}
  .d3-seg button{border:0;background:transparent;color:${T.ink2};padding:11px 18px;border-radius:10px;font:inherit;font-size:15px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:8px;transition:.12s;min-height:44px}
  .d3-seg button.on{background:${T.panel};color:${T.accentDk};box-shadow:0 2px 8px rgba(0,0,0,.09)}
  .d3-seg.acc button.on{background:${T.accent};color:#fff;box-shadow:0 4px 12px rgba(31,157,95,.3)}
  .d3-seg button:not(.on):hover{color:${T.ink}}
  .d3-ico{width:48px;height:48px;border-radius:13px;background:${T.panel2};color:${T.ink2};display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative}
  .d3-ico:hover{background:${T.line}}
  .d3-ndot{position:absolute;top:11px;right:12px;width:9px;height:9px;border-radius:50%;background:${T.crit};border:2px solid ${T.panel2}}
  .d3-body{padding:24px 30px 32px;display:flex;flex-direction:column;gap:20px}
  .d3-card{background:${T.panel};border:1px solid ${T.line};border-radius:20px}
  .d3-chd{display:flex;align-items:center;gap:12px;padding:20px 24px 0}
  .d3-chd h3{font-size:18px;font-weight:800;margin:0;letter-spacing:-.01em}
  .d3-chd .r{margin-left:auto;font-size:14px;color:${T.ink3};font-weight:700}
  .d3-crit{display:flex;align-items:center;gap:18px;padding:20px 24px;border-radius:20px;background:${T.critBg};border:2px solid #f3b9b5}
  .d3-crit .ic{width:54px;height:54px;border-radius:15px;background:${T.crit};color:#fff;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
  .d3-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
  .d3-kpi{background:${T.panel};border:1px solid ${T.line};border-radius:18px;padding:20px 22px;display:flex;align-items:center;gap:18px}
  .d3-kchip{width:54px;height:54px;border-radius:15px;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
  .d3-klbl{font-size:14px;color:${T.ink2};font-weight:700}
  .d3-kval{font-size:34px;font-weight:800;letter-spacing:-.03em;line-height:1.05}
  .d3-ku{font-size:17px;color:${T.ink2};font-weight:700;margin-left:4px}
  .d3-ksub{font-size:13px;color:${T.ink3};font-weight:600;margin-top:3px;display:flex;align-items:center;gap:6px}
  .d3-stp{display:inline-flex;align-items:center;gap:8px;font-size:15px;font-weight:800;padding:8px 16px 8px 11px;border-radius:30px}
  .d3-stp .sd{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff}
  .d3-stp.sm{font-size:13.5px;padding:6px 13px 6px 8px}
  .d3-stp.sm .sd{width:19px;height:19px}
  .d3-row{display:flex;align-items:center;gap:18px;padding:18px 24px;border-top:1px solid ${T.lineSoft}}
  .d3-row:hover{background:${T.panel2}}
  .d3-code{font-weight:800;font-size:16px}
  .d3-big{font-size:30px;font-weight:800;letter-spacing:-.02em}
  .d3-bar{height:14px;border-radius:8px;background:${T.lineSoft};position:relative;overflow:hidden}
  .d3-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:8px}
  .d3-tag{font-size:13px;font-weight:800;padding:5px 12px;border-radius:9px;white-space:nowrap}
  .d3-trend{display:inline-flex;align-items:center;gap:3px;font-weight:800;font-size:14px}
  `;
  function injectStyle() { if (document.getElementById('d3-style')) return; const s = document.createElement('style'); s.id = 'd3-style'; s.textContent = STYLE; document.head.appendChild(s); }

  const STC = { norm: T.norm, warn: T.warn, crit: T.crit };
  const STBG = { norm: T.normBg, warn: T.warnBg, crit: T.critBg };
  function StatusPill({ st, sm }) {
    const icon = st === 'norm' ? 'check' : st === 'warn' ? 'alert' : 'x';
    return React.createElement('span', { className: 'd3-stp' + (sm ? ' sm' : ''), style: { color: STC[st], background: STBG[st] } }, [
      React.createElement('span', { className: 'sd', key: 's', style: { background: STC[st] } }, React.createElement(CPIcon, { name: icon, size: sm ? 11 : 13, stroke: 3 })),
      window.CP.STATUS[st].label]);
  }

  // Большой простой столбчатый график выпуска по дням
  function Columns({ scope, unit }) {
    const CP = window.CP, data = CP.daily, k = unit === 'kg' ? 1000 : 1;
    const fac = data.map((d) => (scope === 'DAY' ? d.day : scope === 'NIGHT' ? d.night : d.day + d.night) * k);
    const planFrac = scope === 'ALL' ? 1 : scope === 'DAY' ? 0.6 : 0.4;
    const W = 760, H = 230, padL = 8, padB = 30, padT = 26;
    const maxV = Math.max(...fac, ...data.map((d) => d.plan * k * planFrac)) * 1.1;
    const cw = (W - padL) / data.length, bw = Math.min(40, cw * 0.56);
    const Y = (v) => padT + (H - padT - padB) * (1 - v / maxV);
    return React.createElement('svg', { viewBox: `0 0 ${W} ${H}`, style: { width: '100%', height: 'auto', display: 'block' } },
      data.map((d, i) => {
        const x = padL + cw * i + (cw - bw) / 2;
        const v = fac[i], planV = d.plan * k * planFrac;
        const top = Y(v), pY = Y(planV);
        const ok = v >= planV * 0.95, mid = v >= planV * 0.85;
        const col = ok ? T.accent : mid ? T.warn : T.crit;
        const isToday = i === data.length - 1;
        return React.createElement('g', { key: i }, [
          React.createElement('rect', { key: 'b', x, y: top, width: bw, height: H - padB - top, rx: 6, fill: col, opacity: isToday ? 1 : 0.82 }),
          React.createElement('line', { key: 'p', x1: x - 4, x2: x + bw + 4, y1: pY, y2: pY, stroke: T.ink2, strokeWidth: 2.5, strokeLinecap: 'round' }),
          isToday && React.createElement('text', { key: 'v', x: x + bw / 2, y: top - 7, textAnchor: 'middle', fontSize: 13, fontWeight: 800, fill: T.ink }, CP.mass(v, unit, false)),
          React.createElement('text', { key: 'l', x: x + bw / 2, y: H - padB + 18, textAnchor: 'middle', fontSize: 12, fontWeight: isToday ? 800 : 600, fill: isToday ? T.ink : T.ink3 }, d.d),
        ]);
      }));
  }

  function Dir3() {
    injectStyle();
    const CP = window.CP;
    const [scope, setScope] = React.useState('ALL');
    const [unit, setUnit] = React.useState('t');
    const [role, setRole] = React.useState('master');
    const t = CP.totals(scope);
    const roleObj = CP.roles.find((r) => r.id === role);
    const crit = CP.alerts.find((a) => a.level === 'crit');
    const problems = CP.sections.filter((s) => s.status !== 'norm');
    const ringPct = Math.min(100, t.planPct || 0);
    const ringCol = ringPct >= 95 ? T.norm : ringPct >= 85 ? T.warn : T.crit;
    const dayT = t.factDay, nightT = t.factNight, sumDN = dayT + nightT;

    const nav = [['gauge', 'Главная', true], ['table', 'Участки'], ['clipboard', 'Смены'], ['box', 'Заявки'], ['chart', 'Отчёты']];
    const kpis = [
      { lbl: 'Общий выпуск', icon: 'box', col: T.accent, val: CP.mass(t.fact, unit, false), unit: CP.unitLabel(unit), sub: ['План ' + CP.mass(t.plan, unit)] },
      { lbl: 'Производительность', icon: 'people', col: '#2f74c0', val: CP.nf(t.productivity, 1), unit: 'кг/ч·ч', sub: [CP.nf(t.mh, 0) + ' человеко-часов'] },
      { lbl: 'ФОТ на тонну', icon: 'chart', col: '#7a5bd0', val: CP.nf(t.payrollPerTon / 1000, 1), unit: 'тыс ₽/т', sub: ['ФОТ ' + CP.nf(t.payroll / 1000, 0) + ' тыс ₽'] },
      { lbl: 'Брак', icon: 'alert', col: t.defectPct <= 3 ? T.norm : T.warn, val: CP.nf(t.defectPct, 1), unit: '%', sub: [CP.mass(t.defect, 'kg')], st: t.defectPct <= 3 ? 'norm' : 'warn' },
      { lbl: 'Часы простоя', icon: 'clock', col: t.downtime > 6 ? T.warn : T.norm, val: CP.nf(t.downtime, 1), unit: 'ч', sub: ['по 4 участкам'], st: t.downtime > 6 ? 'warn' : 'norm' },
      { lbl: 'Незакрытые смены', icon: 'clipboard', col: T.warn, val: String(CP.openShifts.length), unit: 'шт', sub: ['2 просрочены'] },
    ];

    return React.createElement('div', { className: 'd3' }, [
      React.createElement('aside', { className: 'd3-side', key: 's' }, [
        React.createElement('div', { className: 'd3-brand', key: 'b' }, [
          React.createElement('div', { className: 'd3-mark', key: 'm' }, React.createElement(CPIcon, { name: 'gauge', size: 24, stroke: 2.4 })),
          React.createElement('div', { key: 't' }, [React.createElement('div', { className: 'd3-bt', key: 'a' }, 'Цех.Пульс'), React.createElement('div', { className: 'd3-bs', key: 'b' }, 'Цех №10')]),
        ]),
        ...nav.map((n, i) => React.createElement('div', { key: i, className: 'd3-navi' + (n[2] ? ' on' : '') }, [React.createElement(CPIcon, { name: n[0], size: 22, key: 'i' }), React.createElement('span', { key: 's' }, n[1])])),
        React.createElement('div', { className: 'd3-side-foot', key: 'f' }, [
          React.createElement('div', { className: 'd3-av', key: 'a' }, 'МУ'),
          React.createElement('div', { key: 't', style: { minWidth: 0, flex: 1 } }, [
            React.createElement('div', { key: 'a', style: { fontWeight: 800, fontSize: 14.5 } }, roleObj.label),
            React.createElement('div', { key: 'b', style: { fontSize: 12.5, color: T.ink3, fontWeight: 600 } }, 'смена ДЕНЬ'),
          ]),
          React.createElement(CPIcon, { name: 'logout', size: 19, key: 'o', style: { color: T.ink3 } }),
        ]),
      ]),
      React.createElement('div', { className: 'd3-main', key: 'm' }, [
        React.createElement('header', { className: 'd3-top', key: 't' }, [
          React.createElement('div', { key: 'h' }, [
            React.createElement('div', { className: 'd3-ttl', key: 'a' }, 'Сводка за смену'),
            React.createElement('div', { className: 'd3-sub', key: 'b' }, CP.meta.dateLabel),
          ]),
          React.createElement('div', { className: 'd3-sp', key: 'sp' }),
          React.createElement('div', { className: 'd3-seg acc', key: 'scope' }, [['DAY', 'sun', 'День'], ['NIGHT', 'moon', 'Ночь'], ['ALL', 'layers', 'Всё']].map(([v, ic, l]) => React.createElement('button', { key: v, className: scope === v ? 'on' : '', onClick: () => setScope(v) }, [React.createElement(CPIcon, { name: ic, size: 18, key: 'i' }), l]))),
          React.createElement('div', { className: 'd3-seg', key: 'unit' }, [['t', 'тонны'], ['kg', 'кг']].map(([v, l]) => React.createElement('button', { key: v, className: unit === v ? 'on' : '', onClick: () => setUnit(v) }, l))),
          React.createElement('div', { className: 'd3-ico', key: 'bell' }, [React.createElement(CPIcon, { name: 'bell', size: 22, key: 'i' }), React.createElement('span', { className: 'd3-ndot', key: 'd' })]),
        ]),
        React.createElement('div', { className: 'd3-body', key: 'b' }, [
          // hero: план ring + critical
          React.createElement('div', { key: 'hero', style: { display: 'grid', gridTemplateColumns: '340px 1fr', gap: 20 } }, [
            React.createElement('div', { className: 'd3-card', key: 'ring', style: { padding: 24, display: 'flex', alignItems: 'center', gap: 20 } }, [
              React.createElement('svg', { key: 'svg', width: 130, height: 130, viewBox: '0 0 130 130', style: { flex: '0 0 auto' } }, [
                React.createElement('circle', { key: 'bg', cx: 65, cy: 65, r: 54, fill: 'none', stroke: T.lineSoft, strokeWidth: 16 }),
                React.createElement('circle', { key: 'fg', cx: 65, cy: 65, r: 54, fill: 'none', stroke: ringCol, strokeWidth: 16, strokeLinecap: 'round', strokeDasharray: `${2 * Math.PI * 54 * (ringPct / 100)} ${2 * Math.PI * 54}`, transform: 'rotate(-90 65 65)' }),
                React.createElement('text', { key: 't', x: 65, y: 72, textAnchor: 'middle', fontSize: 30, fontWeight: 800, fill: ringCol, fontFamily: T.sans }, CP.nf(ringPct, 0) + '%'),
              ]),
              React.createElement('div', { key: 'tx' }, [
                React.createElement('div', { key: 'a', style: { fontSize: 15, color: T.ink2, fontWeight: 700 } }, 'Выполнение плана'),
                React.createElement('div', { key: 'b', style: { fontSize: 22, fontWeight: 800, margin: '4px 0 10px', letterSpacing: '-.02em' } }, CP.mass(t.fact, unit) + ' из ' + CP.mass(t.plan, unit)),
                React.createElement(StatusPill, { key: 'c', st: ringPct >= 95 ? 'norm' : ringPct >= 85 ? 'warn' : 'crit' }),
              ]),
            ]),
            React.createElement('div', { className: 'd3-crit', key: 'crit' }, [
              React.createElement('span', { className: 'ic', key: 'i' }, React.createElement(CPIcon, { name: 'alert', size: 26, stroke: 2.3 })),
              React.createElement('div', { key: 't', style: { flex: 1 } }, [
                React.createElement('div', { key: 'l', style: { fontSize: 13, fontWeight: 800, color: T.crit, letterSpacing: '.04em' } }, 'КРИТИЧНО'),
                React.createElement('div', { key: 'a', style: { fontWeight: 800, fontSize: 18, margin: '2px 0 3px' } }, crit.section + ' · ' + crit.title),
                React.createElement('div', { key: 'b', style: { color: T.ink2, fontSize: 14.5, fontWeight: 600 } }, crit.text),
              ]),
              React.createElement('button', { key: 'c', style: { border: 0, background: T.crit, color: '#fff', fontWeight: 800, fontSize: 15, padding: '13px 20px', borderRadius: 13, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', minHeight: 44 } }, 'Открыть'),
            ]),
          ]),
          // KPI 3x2
          React.createElement('div', { className: 'd3-kpis', key: 'kpis' }, kpis.map((k, i) => React.createElement('div', { className: 'd3-kpi', key: i }, [
            React.createElement('div', { className: 'd3-kchip', key: 'c', style: { background: k.col + '1f', color: k.col } }, React.createElement(CPIcon, { name: k.icon, size: 24, stroke: 2.2 })),
            React.createElement('div', { key: 'v', style: { minWidth: 0 } }, [
              React.createElement('div', { className: 'd3-klbl', key: 'l' }, k.lbl),
              React.createElement('div', { key: 'val', style: { marginTop: 2 } }, [React.createElement('span', { className: 'd3-kval num', key: 'a', style: { color: k.st ? STC[k.st] : T.ink } }, k.val), React.createElement('span', { className: 'd3-ku', key: 'u' }, k.unit)]),
              React.createElement('div', { className: 'd3-ksub', key: 's' }, k.sub[0]),
            ]),
          ]))),
          // chart + day/night
          React.createElement('div', { key: 'charts', style: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 } }, [
            React.createElement('div', { className: 'd3-card', key: 'col' }, [
              React.createElement('div', { className: 'd3-chd', key: 'h' }, [React.createElement('h3', { key: 't' }, 'Выпуск по дням'), React.createElement('span', { className: 'r', key: 'r', style: { display: 'flex', alignItems: 'center', gap: 7 } }, [React.createElement('span', { key: 'd', style: { display: 'inline-block', width: 18, height: 3, background: T.ink2, borderRadius: 2 } }), '— план'])]),
              React.createElement('div', { key: 'b', style: { padding: '14px 20px 20px' } }, React.createElement(Columns, { scope, unit })),
            ]),
            React.createElement('div', { className: 'd3-card', key: 'dn', style: { padding: '20px 24px 24px' } }, [
              React.createElement('h3', { key: 'h', style: { fontSize: 18, fontWeight: 800, margin: '0 0 18px' } }, 'День и Ночь сегодня'),
              ...[['День', dayT, T.accent, 'sun'], ['Ночь', nightT, '#2f74c0', 'moon']].map(([l, v, c, ic], i) =>
                React.createElement('div', { key: i, style: { marginBottom: 18 } }, [
                  React.createElement('div', { key: 'r', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 } }, [
                    React.createElement('span', { key: 'l', style: { display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: T.ink2 } }, [React.createElement(CPIcon, { name: ic, size: 19, key: 'i', style: { color: c } }), l]),
                    React.createElement('span', { key: 'v', className: 'num', style: { fontSize: 22, fontWeight: 800 } }, CP.mass(v, unit)),
                  ]),
                  React.createElement('div', { key: 'b', className: 'd3-bar', style: { height: 16 } }, React.createElement('i', { style: { width: (v / sumDN) * 100 + '%', background: c } })),
                ])),
              React.createElement('div', { key: 'dyn', style: { marginTop: 22, paddingTop: 18, borderTop: '1px solid ' + T.lineSoft, display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
                React.createElement('span', { key: 'l', style: { fontWeight: 700, color: T.ink2, fontSize: 14.5 } }, 'Динамика за 10 дней'),
                React.createElement('span', { key: 'v', className: 'd3-trend', style: { color: T.norm } }, [React.createElement(CPIcon, { name: 'arrowUp', size: 17, stroke: 3, key: 'i' }), '4,2%']),
              ]),
            ]),
          ]),
          // sections (large rows)
          React.createElement('div', { className: 'd3-card', key: 'tbl' }, [
            React.createElement('div', { className: 'd3-chd', key: 'h', style: { paddingBottom: 14, borderBottom: '1px solid ' + T.lineSoft } }, [React.createElement('h3', { key: 't' }, 'Участки'), React.createElement('span', { className: 'r', key: 'r' }, CP.sections.length + ' из 24 · ' + problems.length + ' с проблемами')]),
            ...CP.sections.map((s, i) => {
              const kp = CP.sectionKpi(s, scope), pct = kp.planPct;
              const col = pct == null ? T.ink3 : pct >= 95 ? T.norm : pct >= 85 ? T.warn : T.crit;
              return React.createElement('div', { className: 'd3-row', key: i }, [
                React.createElement('div', { key: 'c', style: { width: 250, flex: '0 0 auto' } }, [
                  React.createElement('div', { key: 'a', style: { display: 'flex', alignItems: 'baseline', gap: 10 } }, [React.createElement('span', { className: 'd3-code', key: 'c' }, s.code), React.createElement('span', { key: 't', style: { fontWeight: 700, color: T.ink2, fontSize: 15 } }, s.type)]),
                  React.createElement('div', { key: 'b', style: { fontSize: 13, color: T.ink3, fontWeight: 600 } }, s.resp + (s.note ? '' : '')),
                ]),
                React.createElement('div', { key: 'f', style: { width: 110, flex: '0 0 auto', textAlign: 'right' } }, [
                  React.createElement('span', { className: 'd3-big num', key: 'v' }, kp.fact != null ? CP.mass(kp.fact, unit, false) : '—'),
                  React.createElement('span', { key: 'u', style: { fontSize: 14, color: T.ink3, fontWeight: 700, marginLeft: 4 } }, CP.unitLabel(unit)),
                ]),
                React.createElement('div', { key: 'p', style: { flex: 1, minWidth: 0 } }, [
                  React.createElement('div', { key: 'r', style: { display: 'flex', justifyContent: 'space-between', marginBottom: 7 } }, [
                    React.createElement('span', { key: 'n', style: { fontSize: 14, fontWeight: 700, color: s.note ? T.crit : T.ink3 } }, s.note || ('из плана ' + CP.mass(kp.plan, unit))),
                    React.createElement('span', { key: 'v', className: 'num', style: { fontSize: 16, fontWeight: 800, color: col } }, pct != null ? CP.nf(pct, 0) + '%' : '—'),
                  ]),
                  React.createElement('div', { key: 'b', className: 'd3-bar' }, React.createElement('i', { style: { width: Math.min(100, pct || 0) + '%', background: col } })),
                ]),
                React.createElement('div', { key: 's', style: { width: 150, flex: '0 0 auto', textAlign: 'right' } }, React.createElement(StatusPill, { st: s.status, sm: true })),
              ]);
            }),
          ]),
        ]),
      ]),
    ]);
  }
  window.Dir3 = Dir3;
})();
