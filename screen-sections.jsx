// Цех.Пульс — экран «Участки»: список + карточка участка. → window.ScreenSections
(function () {
  const A = window.A, CP = window.CP, { T } = A, CPIcon = window.CPIcon;
  const { useState } = React;

  function SectionList({ scope, unit, onOpen }) {
    const problems = CP.sections.filter((s) => s.status !== 'norm').length;
    return React.createElement(A.Card, { pad: false, title: 'Участки цеха', right: CP.sections.length + ' из 24 · ' + problems + ' с проблемами' },
      React.createElement('div', {}, CP.sections.map((s, i) => {
        const kp = CP.sectionKpi(s, scope), pct = kp.planPct;
        const col = pct == null ? T.ink3 : pct >= 95 ? T.norm : pct >= 85 ? T.warn : T.crit;
        return React.createElement('div', { className: 'cp-row', key: i, onClick: () => onOpen(s.code) }, [
          React.createElement('div', { key: 'c', style: { width: 240, flex: '0 0 auto' } }, [
            React.createElement('div', { key: 'a', style: { display: 'flex', alignItems: 'baseline', gap: 10 } }, [React.createElement('span', { className: 'cp-code', key: 'c' }, s.code), React.createElement('span', { key: 't', style: { fontWeight: 700, color: T.ink2, fontSize: 15 } }, s.type)]),
            React.createElement('div', { key: 'b', style: { fontSize: 13, color: T.ink3, fontWeight: 600 } }, s.resp)]),
          React.createElement('div', { key: 'f', style: { width: 104, flex: '0 0 auto', textAlign: 'right' } }, [
            React.createElement('span', { className: 'cp-big num', key: 'v' }, kp.fact != null ? CP.mass(kp.fact, unit, false) : '—'),
            React.createElement('span', { key: 'u', style: { fontSize: 13, color: T.ink3, fontWeight: 700, marginLeft: 4 } }, CP.unitLabel(unit))]),
          React.createElement('div', { key: 'p', style: { flex: 1, minWidth: 0 } }, [
            React.createElement('div', { key: 'r', style: { display: 'flex', justifyContent: 'space-between', marginBottom: 7 } }, [
              React.createElement('span', { key: 'n', style: { fontSize: 13.5, fontWeight: 700, color: s.note ? T.crit : T.ink3 } }, s.note || ('из плана ' + CP.mass(kp.plan, unit))),
              React.createElement('span', { key: 'v', className: 'num', style: { fontSize: 16, fontWeight: 800, color: col } }, pct != null ? CP.nf(pct, 0) + '%' : '—')]),
            React.createElement(A.Bar, { key: 'b', pct, color: col })]),
          React.createElement('div', { key: 's', style: { width: 150, flex: '0 0 auto', textAlign: 'right' } }, React.createElement(A.StatusPill, { st: s.status, sm: true })),
          React.createElement(CPIcon, { key: 'ch', name: 'chevron', size: 20, style: { color: T.ink3 } }),
        ]);
      })));
  }

  function SectionDetail({ code, scope, unit, onBack, go }) {
    const s = CP.sections.find((x) => x.code === code);
    const kp = CP.sectionKpi(s, scope);
    const reps = CP.shiftReports.filter((r) => r.section === code && r.date === '12.06.2026');
    const reqs = CP.requests.filter((r) => r.section === code);
    const mini = [
      { lbl: 'Факт за смену', icon: 'box', col: T.accent, val: kp.fact != null ? CP.mass(kp.fact, unit, false) : '—', u: CP.unitLabel(unit) },
      { lbl: 'Выполнение плана', icon: 'gauge', col: kp.planPct >= 95 ? T.norm : kp.planPct >= 85 ? T.warn : T.crit, val: kp.planPct != null ? CP.nf(kp.planPct, 0) : '—', u: '%' },
      { lbl: 'Производительность', icon: 'people', col: T.blue, val: kp.productivity != null ? CP.nf(kp.productivity, 1) : '—', u: 'кг/ч·ч' },
      { lbl: 'ФОТ на тонну', icon: 'chart', col: T.violet, val: kp.payrollPerTon != null ? CP.nf(kp.payrollPerTon / 1000, 1) : '—', u: 'тыс ₽/т' },
      { lbl: 'Брак', icon: 'alert', col: kp.defectPct > 3 ? T.warn : T.norm, val: kp.defectPct != null ? CP.nf(kp.defectPct, 1) : '—', u: '%' },
      { lbl: 'Простой', icon: 'clock', col: kp.downtime >= 3 ? T.crit : kp.downtime > 0 ? T.warn : T.norm, val: CP.nf(kp.downtime, 1), u: 'ч' },
    ];
    return React.createElement(React.Fragment, {}, [
      React.createElement('div', { key: 'bk', style: { display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' } }, [
        React.createElement(A.Btn, { key: 'b', variant: 'ghost', sm: true, icon: 'logout', onClick: onBack, style: { transform: 'scaleX(-1)' } }, ''),
        React.createElement('div', { key: 'h', style: { flex: 1 } }, [
          React.createElement('div', { key: 'a', style: { fontSize: 22, fontWeight: 800, letterSpacing: '-.02em' } }, [s.code, ' · ', s.type]),
          React.createElement('div', { key: 'b', style: { color: T.ink2, fontWeight: 600, fontSize: 14, marginTop: 2 } }, ['Ответственный: ', s.resp, ' · бригада ', (s.wD + s.wN), ' чел · Остаток ', CP.nf(s.remainT, 1), ' т'])]),
        React.createElement(A.StatusPill, { key: 's', st: s.status }),
      ]),
      s.note && React.createElement('div', { key: 'note', style: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderRadius: 16, background: s.status === 'crit' ? T.critBg : T.warnBg, border: '1.5px solid ' + (s.status === 'crit' ? '#f3b9b5' : '#eed9ad'), fontWeight: 700, color: s.status === 'crit' ? T.crit : T.warn } }, [
        React.createElement(CPIcon, { name: 'alert', size: 20, key: 'i' }), s.note]),
      React.createElement('div', { className: 'cp-grid-kpi', key: 'kpi' }, mini.map((k, i) =>
        React.createElement('div', { className: 'cp-kpi', key: i }, [
          React.createElement('div', { className: 'cp-kchip', key: 'c', style: { background: k.col + '1f', color: k.col } }, React.createElement(CPIcon, { name: k.icon, size: 24, stroke: 2.2 })),
          React.createElement('div', { key: 'v' }, [React.createElement('div', { className: 'cp-klbl', key: 'l' }, k.lbl), React.createElement('div', { key: 'val', style: { marginTop: 2 } }, [React.createElement('span', { className: 'cp-kval num', key: 'a', style: { color: k.col } }, k.val), React.createElement('span', { className: 'cp-ku', key: 'u' }, k.u)])])]))),
      React.createElement('div', { key: 'rep', style: { display: 'grid', gridTemplateColumns: reqs.length ? '1fr 1fr' : '1fr', gap: 20, alignItems: 'start' } }, [
        React.createElement(A.Card, { key: 'sh', pad: false, title: 'Смены сегодня' },
          React.createElement('div', {}, reps.length ? reps.map((r, i) =>
            React.createElement('div', { className: 'cp-row', key: i, onClick: () => go('shifts', r.id) }, [
              React.createElement(A.Tag, { key: 'sh', color: r.shift === 'DAY' ? 'blue' : 'ink' }, r.shift === 'DAY' ? 'ДЕНЬ' : 'НОЧЬ'),
              React.createElement('div', { key: 'm', style: { flex: 1 } }, [
                React.createElement('div', { key: 'a', style: { fontWeight: 800 } }, r.actualKg != null ? CP.mass(r.actualKg, unit) + ' факт' : 'Факт не внесён'),
                React.createElement('div', { key: 'b', style: { fontSize: 13, color: T.ink2, fontWeight: 600 } }, r.planKg ? 'план ' + CP.mass(r.planKg, unit) : '—')]),
              React.createElement(A.Tag, { key: 'st', color: r.status === 'APPROVED' ? 'norm' : r.status === 'SUBMITTED' ? 'blue' : r.status === 'DRAFT' ? 'warn' : 'ink' }, CP.ST_LABEL[r.status]),
              React.createElement(CPIcon, { key: 'c', name: 'chevron', size: 18, style: { color: T.ink3 } })]),
          ) : React.createElement('div', { style: { padding: 22, color: T.ink3, fontWeight: 600 } }, 'Смен нет'))),
        reqs.length > 0 && React.createElement(A.Card, { key: 'rq', pad: false, title: 'Заявки участка' },
          React.createElement('div', {}, reqs.map((r, i) =>
            React.createElement('div', { className: 'cp-row', key: i, onClick: () => go('requests') }, [
              React.createElement('div', { key: 'm', style: { flex: 1, minWidth: 0 } }, [React.createElement('div', { key: 'a', style: { fontWeight: 700, fontSize: 14.5 } }, r.item), React.createElement('div', { key: 'b', style: { fontSize: 13, color: T.ink2, fontWeight: 600, marginTop: 2 } }, CP.RR_TYPE[r.type] + (r.qty ? ' · ' + CP.nf(r.qty, 0) + ' ' + r.unit : ''))]),
              React.createElement(A.Tag, { key: 'st', color: r.status === 'NEW' ? 'accent' : 'ink' }, CP.RR_STATUS[r.status])]))),
        ),
      ]),
    ]);
  }

  function ScreenSections({ scope, unit, go, param, clearParam }) {
    const [sel, setSel] = useState(param && CP.sections.some((s) => s.code === param) ? param : null);
    React.useEffect(() => { if (param && CP.sections.some((s) => s.code === param)) { setSel(param); clearParam && clearParam(); } }, [param]);
    return sel
      ? React.createElement(SectionDetail, { code: sel, scope, unit, onBack: () => setSel(null), go })
      : React.createElement(SectionList, { scope, unit, onOpen: setSel });
  }
  window.ScreenSections = ScreenSections;
})();
