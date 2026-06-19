// Цех.Пульс — экран «Смены»: список отчётов + карточка сменного отчёта со
// статусной машиной (DRAFT→SUBMITTED→APPROVED→ревизия), права по роли. → window.ScreenShifts
(function () {
  const A = window.A, CP = window.CP, { T } = A, CPIcon = window.CPIcon;
  const { useState } = React;

  const stColor = (st) => st === 'APPROVED' ? 'norm' : st === 'SUBMITTED' ? 'blue' : st === 'DRAFT' ? 'warn' : 'ink';

  function ShiftList({ reports, unit, role, setReports, onOpen }) {
    const [filter, setFilter] = useState('ALL');
    const [open, setOpen] = useState(false);
    const canCreate = CP.can(role, 'report.create');
    const sec0 = CP.sections[0];
    const [f, setF] = useState({ section: sec0.code, shift: 'DAY', date: CP.meta.dateShort, resp: sec0.resp });
    const onSection = (code) => { const s = CP.sections.find((x) => x.code === code) || sec0; setF((p) => ({ ...p, section: code, resp: s.resp })); };
    const create = () => {
      const s = CP.sections.find((x) => x.code === f.section); if (!s) return;
      const dShort = (f.date || '').slice(0, 5) || f.date;
      const dup = reports.find((r) => r.section === f.section && r.shift === f.shift && r.dateShort === dShort);
      if (dup) { A.toast('Такая смена уже существует — открыта', 'warn'); setOpen(false); onOpen(dup.id); return; }
      const stamp = dShort + ' ' + new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      const resp = (f.resp || '').trim() || s.resp;
      const id = f.section + '-' + f.shift + '-new' + Date.now();
      const rep = {
        id, section: f.section, type: s.type, resp, shift: f.shift, date: f.date, dateShort: dShort,
        status: 'DRAFT', revisionNo: 1, isCurrent: true,
        planKg: CP.planOf(s, f.shift) || null,
        actualKg: null, acceptedKg: null, defectKg: null, reworkKg: null,
        workers: null, manMinutes: null, payroll: null, wipEndKg: null,
        downtimeMin: 0, comment: '', downtimes: [], quality: [],
        revisions: [{ no: 1, by: resp, at: stamp, reason: 'Смена создана' }],
        statusKind: 'norm',
      };
      setReports((rs) => [rep, ...rs]);
      setOpen(false); A.toast('Смена создана — внесите факт', 'norm'); onOpen(id);
    };
    const counts = {
      ALL: reports.length,
      DRAFT: reports.filter((r) => r.status === 'DRAFT').length,
      SUBMITTED: reports.filter((r) => r.status === 'SUBMITTED').length,
      APPROVED: reports.filter((r) => r.status === 'APPROVED').length,
    };
    const list = reports.filter((r) => filter === 'ALL' || r.status === filter);
    const chips = [['ALL', 'Все'], ['DRAFT', 'Черновики'], ['SUBMITTED', 'На утверждении'], ['APPROVED', 'Утверждённые']];
    return React.createElement(React.Fragment, {}, [
      React.createElement('div', { key: 'f', style: { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } }, [
        ...chips.map(([v, l]) =>
          React.createElement('button', { key: v, onClick: () => setFilter(v), className: 'cp-btn ' + (filter === v ? 'primary' : 'ghost') + ' sm' }, [l, ' ', React.createElement('span', { key: 'c', style: { opacity: .7, fontWeight: 700 } }, counts[v])])),
        React.createElement('div', { key: 'sp', style: { flex: 1 } }),
        canCreate && React.createElement(A.Btn, { key: 'add', variant: 'primary', icon: 'clipboard', onClick: () => setOpen(true) }, 'Создать смену'),
      ]),
      React.createElement(A.Card, { key: 'list', pad: false, title: 'Сменные отчёты', right: list.length + ' смен' },
        React.createElement('div', {}, list.map((r, i) => {
          const pct = r.planKg && r.actualKg != null ? (r.actualKg / r.planKg) * 100 : null;
          const col = pct == null ? T.ink3 : pct >= 95 ? T.norm : pct >= 85 ? T.warn : T.crit;
          return React.createElement('div', { className: 'cp-row', key: r.id, onClick: () => onOpen(r.id) }, [
            React.createElement(A.Tag, { key: 'sh', color: r.shift === 'DAY' ? 'blue' : 'ink' }, r.shift === 'DAY' ? 'ДЕНЬ' : 'НОЧЬ'),
            React.createElement('div', { key: 'c', style: { width: 230, flex: '0 0 auto' } }, [
              React.createElement('div', { key: 'a', style: { display: 'flex', alignItems: 'baseline', gap: 9 } }, [React.createElement('span', { className: 'cp-code', key: 'c' }, r.section), React.createElement('span', { key: 't', style: { fontWeight: 700, color: T.ink2, fontSize: 14.5 } }, r.type)]),
              React.createElement('div', { key: 'b', style: { fontSize: 13, color: T.ink3, fontWeight: 600 } }, r.resp + ' · ' + r.dateShort)]),
            React.createElement('div', { key: 'f', style: { width: 150, flex: '0 0 auto', textAlign: 'right' } }, r.actualKg != null
              ? [React.createElement('span', { key: 'v', className: 'num', style: { fontSize: 20, fontWeight: 800 } }, CP.mass(r.actualKg, unit, false)), React.createElement('span', { key: 'u', style: { color: T.ink3, fontWeight: 700, fontSize: 13, marginLeft: 3 } }, CP.unitLabel(unit)), React.createElement('span', { key: 'p', className: 'num', style: { display: 'block', fontSize: 13, fontWeight: 700, color: col } }, pct != null ? CP.nf(pct, 0) + '% плана' : '')]
              : React.createElement('span', { style: { color: T.ink3, fontWeight: 700, fontSize: 14 } }, 'Факт не внесён')),
            React.createElement('div', { key: 'sp', style: { flex: 1 } }),
            React.createElement(A.Tag, { key: 'st', color: stColor(r.status) }, CP.ST_LABEL[r.status]),
            React.createElement(CPIcon, { key: 'ch', name: 'chevron', size: 20, style: { color: T.ink3 } })]);
        }))),
      React.createElement(A.Modal, { key: 'new', open, onClose: () => setOpen(false), title: 'Создать смену', icon: 'clipboard',
        footer: [React.createElement(A.Btn, { key: 'c', variant: 'ghost', onClick: () => setOpen(false) }, 'Отмена'), React.createElement(A.Btn, { key: 's', variant: 'primary', icon: 'check', onClick: create }, 'Создать смену')] }, [
        React.createElement('div', { key: 'g', style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, paddingTop: 8 } }, [
          React.createElement(A.Field, { key: 'sec', label: 'Участок', style: { gridColumn: '1 / 3' } }, React.createElement('select', { className: 'cp-inp', value: f.section, onChange: (e) => onSection(e.target.value) }, CP.sections.map((s) => React.createElement('option', { key: s.code, value: s.code }, s.code + ' — ' + s.type)))),
          React.createElement(A.Field, { key: 'sh', label: 'Смена', style: { gridColumn: '1 / 3' } }, React.createElement(A.Seg, { acc: true, options: [{ v: 'DAY', icon: 'sun', label: 'Дневная' }, { v: 'NIGHT', icon: 'moon', label: 'Ночная' }], value: f.shift, onChange: (v) => setF({ ...f, shift: v }) })),
          React.createElement(A.Field, { key: 'dt', label: 'Дата' }, React.createElement('input', { className: 'cp-inp', value: f.date, onChange: (e) => setF({ ...f, date: e.target.value }), placeholder: '12.06.2026' })),
          React.createElement(A.Field, { key: 'rs', label: 'Ответственный' }, React.createElement('input', { className: 'cp-inp', value: f.resp, onChange: (e) => setF({ ...f, resp: e.target.value }), placeholder: 'ФИО мастера' })),
        ]),
        React.createElement('div', { key: 'n', style: { fontSize: 13, color: T.ink3, fontWeight: 600, marginTop: 12 } }, 'Смена создаётся в статусе «Черновик». План смены подставится автоматически; факт внесёте на следующем шаге.'),
      ]),
    ]);
  }

  function FactCell({ label, plan, value, unit, warn }) {
    return React.createElement('div', { style: { padding: '14px 16px', background: T.panel2, borderRadius: 14 } }, [
      React.createElement('div', { key: 'l', style: { fontSize: 13, color: T.ink2, fontWeight: 700 } }, label),
      React.createElement('div', { key: 'v', className: 'num', style: { fontSize: 23, fontWeight: 800, marginTop: 4, color: warn && value !== '—' ? T.warn : T.ink } }, value),
      plan != null && React.createElement('div', { key: 'p', style: { fontSize: 12.5, color: T.ink3, fontWeight: 600, marginTop: 2 } }, 'план ' + plan),
    ]);
  }

  function ReportDetail({ id, reports, setReports, role, unit, onBack }) {
    const r = reports.find((x) => x.id === id);
    const [correctOpen, setCorrectOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [revOpen, setRevOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [form, setForm] = useState({ actual: '', defect: '', workers: '', hours: '' });
    if (!r) return null;

    const can = (p) => CP.can(role, p);
    const upd = (patch) => setReports((rs) => rs.map((x) => x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch) } : x));
    const stamp = () => '12.06 ' + new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const roleLabel = (CP.roles.find((x) => x.id === role) || {}).label || role;

    const doSubmit = () => { upd((x) => ({ status: 'SUBMITTED', revisions: [...x.revisions, { no: x.revisionNo, by: roleLabel, at: stamp(), reason: 'Отправлено на утверждение' }] })); A.toast('Отчёт отправлен на утверждение', 'norm'); };
    const doApprove = () => { upd((x) => ({ status: 'APPROVED', revisions: [...x.revisions, { no: x.revisionNo, by: roleLabel, at: stamp(), reason: 'Утверждён' }] })); A.toast('Отчёт утверждён', 'norm'); };
    const doReject = () => { upd((x) => ({ status: 'DRAFT', revisions: [...x.revisions, { no: x.revisionNo, by: roleLabel, at: stamp(), reason: 'Возвращён в черновик' }] })); A.toast('Возвращён мастеру', 'warn'); };
    const doCorrect = () => { if (!reason.trim()) return; upd((x) => ({ revisionNo: x.revisionNo + 1, revisions: [...x.revisions, { no: x.revisionNo + 1, by: roleLabel, at: stamp(), reason: reason.trim() }] })); setCorrectOpen(false); setReason(''); A.toast('Создана ревизия №' + (r.revisionNo + 1), 'norm'); };
    const doSaveFacts = () => {
      const actual = form.actual === '' ? null : Math.round(+form.actual);
      const defect = form.defect === '' ? 0 : Math.round(+form.defect);
      if (actual != null && defect > actual) { A.toast('Принято не может превышать выпуск', 'crit'); return; }
      const hours = form.hours === '' ? null : +form.hours;
      const workers = form.workers === '' ? null : +form.workers;
      upd({ actualKg: actual, defectKg: actual != null ? defect : null, acceptedKg: actual != null ? actual - defect : null, workers, manMinutes: hours != null ? Math.round(hours * 60) : null, payroll: hours != null ? Math.round(hours * CP.PAY_RATE) : null });
      setEditOpen(false); A.toast('Факт сохранён в черновике', 'norm');
    };

    const facts = [
      { label: 'Выход продукта', value: r.actualKg != null ? CP.mass(r.actualKg, unit) : '—', plan: r.planKg ? CP.mass(r.planKg, unit) : null },
      { label: 'Принято ОТК', value: r.acceptedKg != null ? CP.mass(r.acceptedKg, unit) : '—' },
      { label: 'Брак', value: r.defectKg != null ? CP.nf(r.defectKg, 0) + ' кг' : '—', warn: true },
      { label: 'Переделка', value: r.reworkKg != null ? CP.nf(r.reworkKg, 0) + ' кг' : '—' },
      { label: 'Работников', value: r.workers != null ? r.workers + ' чел' : '—' },
      { label: 'Человеко-часы', value: r.manMinutes != null ? CP.nf(r.manMinutes / 60, 0) + ' ч' : '—' },
      { label: 'ФОТ смены', value: r.payroll != null ? CP.nf(r.payroll, 0) + ' ₽' : '—' },
      { label: 'Остаток (НЗП)', value: r.wipEndKg != null ? CP.mass(r.wipEndKg, unit) : '—' },
    ];

    // action bar
    const actions = [];
    if (r.status === 'DRAFT') {
      if (can('report.create')) actions.push(React.createElement(A.Btn, { key: 'e', variant: 'ghost', icon: 'clipboard', onClick: () => { setForm({ actual: r.actualKg ?? '', defect: r.defectKg ?? '', workers: r.workers ?? '', hours: r.manMinutes != null ? r.manMinutes / 60 : '' }); setEditOpen(true); } }, 'Внести факт'));
      if (can('report.submit')) actions.push(React.createElement(A.Btn, { key: 's', variant: 'primary', icon: 'arrowUp', onClick: doSubmit }, 'Отправить на утверждение'));
    } else if (r.status === 'SUBMITTED') {
      if (can('report.approve')) { actions.push(React.createElement(A.Btn, { key: 'a', variant: 'primary', icon: 'check', onClick: doApprove }, 'Утвердить')); actions.push(React.createElement(A.Btn, { key: 'r', variant: 'ghost', icon: 'x', onClick: doReject }, 'Вернуть')); }
      else actions.push(React.createElement('span', { key: 'w', style: { color: T.ink3, fontWeight: 700 } }, 'Ожидает утверждения начальником цеха'));
    } else if (r.status === 'APPROVED') {
      if (can('report.correct')) actions.push(React.createElement(A.Btn, { key: 'c', variant: 'soft', icon: 'clipboard', onClick: () => setCorrectOpen(true) }, 'Исправить (ревизия)'));
    }
    actions.push(React.createElement(A.Btn, { key: 'h', variant: 'ghost', sm: false, onClick: () => setRevOpen(true) }, 'История ревизий'));

    return React.createElement(React.Fragment, {}, [
      React.createElement('div', { key: 'bk', style: { display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' } }, [
        React.createElement(A.Btn, { key: 'b', variant: 'ghost', sm: true, icon: 'logout', onClick: onBack, style: { transform: 'scaleX(-1)' } }, ''),
        React.createElement(A.Tag, { key: 'sh', color: r.shift === 'DAY' ? 'blue' : 'ink', style: { fontSize: 14 } }, r.shift === 'DAY' ? 'ДЕНЬ' : 'НОЧЬ'),
        React.createElement('div', { key: 'h', style: { flex: 1 } }, [
          React.createElement('div', { key: 'a', style: { fontSize: 22, fontWeight: 800, letterSpacing: '-.02em' } }, [r.section, ' · ', r.type]),
          React.createElement('div', { key: 'b', style: { color: T.ink2, fontWeight: 600, fontSize: 14, marginTop: 2 } }, [r.resp, ' · ', r.date, ' · ревизия №', r.revisionNo])]),
        React.createElement(A.Tag, { key: 'st', color: stColor(r.status), style: { fontSize: 14.5, padding: '7px 14px' } }, CP.ST_LABEL[r.status]),
      ]),
      // facts
      React.createElement(A.Card, { key: 'facts', title: 'Факты смены', right: r.actualKg == null ? 'не заполнено' : 'кг · хранение в килограммах' },
        React.createElement('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 } }, facts.map((f, i) => React.createElement(FactCell, { key: i, ...f, unit })))),
      // downtimes + quality
      React.createElement('div', { key: 'dq', style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' } }, [
        React.createElement(A.Card, { key: 'dt', pad: false, title: 'Простои', right: can('downtime.manage') && r.status !== 'APPROVED' ? React.createElement(A.Btn, { variant: 'soft', sm: true, icon: 'gear', onClick: () => A.toast('Форма простоя (демо)', 'norm') }, 'Добавить') : (CP.nf(r.downtimeMin / 60, 1) + ' ч') },
          React.createElement('div', {}, r.downtimes.length ? r.downtimes.map((d, i) =>
            React.createElement('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 22px', borderTop: i ? '1px solid ' + T.lineSoft : 0 } }, [
              React.createElement('span', { key: 'i', style: { width: 38, height: 38, borderRadius: 11, background: T.warnBg, color: T.warn, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' } }, React.createElement(CPIcon, { name: 'clock', size: 19 })),
              React.createElement('div', { key: 'm', style: { flex: 1 } }, [React.createElement('div', { key: 'a', style: { fontWeight: 800 } }, d.reason), React.createElement('div', { key: 'b', style: { fontSize: 13, color: T.ink2, fontWeight: 600 } }, d.fromT + '–' + d.toT + ' · ' + d.min + ' мин' + (d.lossRub ? ' · потери ~' + CP.nf(d.lossRub, 0) + ' ₽' : ''))]),
            ])) : React.createElement('div', { style: { padding: 22, color: T.ink3, fontWeight: 600 } }, 'Простоев нет'))),
        React.createElement(A.Card, { key: 'qe', pad: false, title: 'Брак и переделка', right: can('quality.input') && r.status !== 'APPROVED' ? React.createElement(A.Btn, { variant: 'soft', sm: true, icon: 'alert', onClick: () => A.toast('Форма события качества (демо)', 'norm') }, 'Добавить') : null },
          React.createElement('div', {}, r.quality.length ? r.quality.map((q, i) =>
            React.createElement('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 22px', borderTop: i ? '1px solid ' + T.lineSoft : 0 } }, [
              React.createElement(A.Tag, { key: 't', color: q.type === 'DEFECT' || q.type === 'SCRAP' ? 'crit' : 'warn' }, CP.QE_TYPE[q.type]),
              React.createElement('div', { key: 'm', style: { flex: 1 } }, [React.createElement('div', { key: 'a', style: { fontWeight: 800 } }, CP.nf(q.qtyKg, 0) + ' кг · ' + q.reason), React.createElement('div', { key: 'b', style: { fontSize: 13, color: T.ink2, fontWeight: 600 } }, 'обнаружено: ' + q.section)]),
              q.status === 'OPEN'
                ? (can('quality.approve') ? React.createElement(A.Btn, { key: 'r', variant: 'ghost', sm: true, onClick: () => { upd((x) => ({ quality: x.quality.map((z) => z.id === q.id ? { ...z, status: 'RESOLVED' } : z) })); A.toast('Событие закрыто ОТК', 'norm'); } }, 'Закрыть') : React.createElement(A.Tag, { key: 'o', color: 'warn' }, 'Открыто'))
                : React.createElement(A.Tag, { key: 'o', color: 'norm' }, 'Решено')])) : React.createElement('div', { style: { padding: 22, color: T.ink3, fontWeight: 600 } }, 'Брака нет'))),
      ]),
      // comment + actions
      r.comment && React.createElement(A.Card, { key: 'cm', title: 'Комментарий смены' }, React.createElement('div', { style: { fontSize: 15.5, fontWeight: 600, color: T.ink2, lineHeight: 1.5 } }, r.comment)),
      React.createElement('div', { key: 'act', style: { display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', position: 'sticky', bottom: 0, background: T.bg, padding: '14px 0 4px', borderTop: '1px solid ' + T.line } }, actions),

      // modals
      React.createElement(A.Modal, { key: 'm1', open: editOpen, onClose: () => setEditOpen(false), title: 'Внести факт смены', icon: 'clipboard',
        footer: [React.createElement(A.Btn, { key: 'c', variant: 'ghost', onClick: () => setEditOpen(false) }, 'Отмена'), React.createElement(A.Btn, { key: 's', variant: 'primary', onClick: doSaveFacts }, 'Сохранить')] }, [
        React.createElement('div', { key: 'g', style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, paddingTop: 8 } }, [
          React.createElement(A.Field, { key: 'a', label: 'Выход продукта, кг' }, React.createElement('input', { className: 'cp-inp num', type: 'number', value: form.actual, onChange: (e) => setForm({ ...form, actual: e.target.value }), placeholder: '0' })),
          React.createElement(A.Field, { key: 'b', label: 'Брак, кг' }, React.createElement('input', { className: 'cp-inp num', type: 'number', value: form.defect, onChange: (e) => setForm({ ...form, defect: e.target.value }), placeholder: '0' })),
          React.createElement(A.Field, { key: 'c', label: 'Работников, чел' }, React.createElement('input', { className: 'cp-inp num', type: 'number', value: form.workers, onChange: (e) => setForm({ ...form, workers: e.target.value }), placeholder: '0' })),
          React.createElement(A.Field, { key: 'd', label: 'Человеко-часы, ч' }, React.createElement('input', { className: 'cp-inp num', type: 'number', value: form.hours, onChange: (e) => setForm({ ...form, hours: e.target.value }), placeholder: '0' })),
        ]),
        React.createElement('div', { key: 'n', style: { fontSize: 13, color: T.ink3, fontWeight: 600, marginTop: 12 } }, 'Принято ОТК рассчитается как «Выход − Брак». Масса хранится в кг.'),
      ]),
      React.createElement(A.Modal, { key: 'm2', open: correctOpen, onClose: () => setCorrectOpen(false), title: 'Исправление утверждённого отчёта', icon: 'alert',
        footer: [React.createElement(A.Btn, { key: 'c', variant: 'ghost', onClick: () => setCorrectOpen(false) }, 'Отмена'), React.createElement(A.Btn, { key: 's', variant: 'primary', disabled: !reason.trim(), onClick: doCorrect }, 'Создать ревизию')] }, [
        React.createElement('div', { key: 'd', style: { fontSize: 14.5, color: T.ink2, fontWeight: 600, paddingTop: 4, marginBottom: 14 } }, 'Будет создана новая ревизия №' + (r.revisionNo + 1) + '. Прежняя версия сохранится в истории (аудит).'),
        React.createElement(A.Field, { key: 'r', label: 'Причина исправления' }, React.createElement('textarea', { className: 'cp-inp', rows: 3, value: reason, onChange: (e) => setReason(e.target.value), placeholder: 'Например: уточнён факт по накладной №…', style: { resize: 'vertical', minHeight: 80 } })),
      ]),
      React.createElement(A.Modal, { key: 'm3', open: revOpen, onClose: () => setRevOpen(false), title: 'История ревизий', icon: 'clipboard',
        footer: [React.createElement(A.Btn, { key: 'c', variant: 'primary', onClick: () => setRevOpen(false) }, 'Закрыть')] },
        React.createElement('div', { style: { paddingTop: 4 } }, [...r.revisions].reverse().map((rev, i) =>
          React.createElement('div', { key: i, style: { display: 'flex', gap: 12, padding: '12px 0', borderTop: i ? '1px solid ' + T.lineSoft : 0 } }, [
            React.createElement('span', { key: 'n', style: { width: 34, height: 34, borderRadius: 10, background: T.accentBg, color: T.accentDk, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, flex: '0 0 auto' } }, '№' + rev.no),
            React.createElement('div', { key: 'm' }, [React.createElement('div', { key: 'a', style: { fontWeight: 700 } }, rev.reason), React.createElement('div', { key: 'b', style: { fontSize: 13, color: T.ink3, fontWeight: 600 } }, rev.by + ' · ' + rev.at)])])))),
    ]);
  }

  function ScreenShifts({ role, unit, reports, setReports, param, clearParam }) {
    const [sel, setSel] = useState(param && reports.some((r) => r.id === param) ? param : null);
    React.useEffect(() => { if (param && reports.some((r) => r.id === param)) { setSel(param); clearParam && clearParam(); } }, [param]);
    return sel
      ? React.createElement(ReportDetail, { id: sel, reports, setReports, role, unit, onBack: () => setSel(null) })
      : React.createElement(ShiftList, { reports, unit, role, setReports, onOpen: setSel });
  }
  window.ScreenShifts = ScreenShifts;
})();
