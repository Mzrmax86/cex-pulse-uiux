// Цех.Пульс — экран «Заявки» (resource-requests): список, создание, назначение/закрытие. → window.ScreenRequests
(function () {
  const A = window.A, CP = window.CP, { T } = A, CPIcon = window.CPIcon;
  const { useState } = React;

  const typeColor = { REPAIR: 'crit', TOOL: 'blue', CONSUMABLE: 'accent', MATERIAL: 'ink', TECHNOLOGIST: 'warn', QUALITY: 'warn' };

  function ScreenRequests({ role, requests, setRequests }) {
    const [filter, setFilter] = useState('ALL');
    const [open, setOpen] = useState(false);
    const [f, setF] = useState({ section: CP.sections[0].code, type: 'TOOL', item: '', qty: '', unit: 'шт', priority: 2 });
    const can = CP.can(role, 'request.manage');

    const list = requests.filter((r) => filter === 'ALL' ? true : filter === 'OPEN' ? r.status !== 'RESOLVED' && r.status !== 'REJECTED' : r.status === filter);
    const chips = [['ALL', 'Все'], ['OPEN', 'Активные'], ['NEW', 'Новые'], ['RESOLVED', 'Закрытые']];

    const create = () => {
      if (!f.item.trim()) { A.toast('Укажите наименование', 'crit'); return; }
      setRequests((rs) => [{ id: 'R' + Date.now(), section: f.section, type: f.type, item: f.item.trim(), qty: f.qty === '' ? null : +f.qty, unit: f.unit, status: 'NEW', priority: +f.priority, age: 'только что' }, ...rs]);
      setOpen(false); setF({ ...f, item: '', qty: '' }); A.toast('Заявка создана', 'norm');
    };
    const setStatus = (id, status, msg) => { setRequests((rs) => rs.map((r) => r.id === id ? { ...r, status } : r)); A.toast(msg, 'norm'); };

    return React.createElement(React.Fragment, {}, [
      React.createElement('div', { key: 'top', style: { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } }, [
        ...chips.map(([v, l]) => React.createElement('button', { key: v, onClick: () => setFilter(v), className: 'cp-btn ' + (filter === v ? 'primary' : 'ghost') + ' sm' }, l)),
        React.createElement('div', { key: 'sp', style: { flex: 1 } }),
        can && React.createElement(A.Btn, { key: 'add', variant: 'primary', icon: 'box', onClick: () => setOpen(true) }, 'Новая заявка'),
      ]),
      React.createElement(A.Card, { key: 'list', pad: false, title: 'Заявки на инструмент и расходники', right: list.length + ' шт' },
        React.createElement('div', {}, list.length ? list.map((r, i) =>
          React.createElement('div', { key: r.id, className: 'cp-row', style: { cursor: 'default' } }, [
            React.createElement(A.Tag, { key: 't', color: typeColor[r.type] || 'ink' }, CP.RR_TYPE[r.type]),
            React.createElement('div', { key: 'm', style: { flex: 1, minWidth: 0 } }, [
              React.createElement('div', { key: 'a', style: { fontWeight: 800, fontSize: 16 } }, [r.item, r.priority === 1 && React.createElement('span', { key: 'p', style: { color: T.crit, marginLeft: 8, fontSize: 13 } }, '● срочно')]),
              React.createElement('div', { key: 'b', style: { fontSize: 13.5, color: T.ink2, fontWeight: 600, marginTop: 2 } }, [React.createElement('span', { className: 'cp-code', key: 'c', style: { fontSize: 13.5 } }, r.section), r.qty ? ' · ' + CP.nf(r.qty, 0) + ' ' + r.unit : '', ' · ', r.age])]),
            React.createElement(A.Tag, { key: 'st', color: r.status === 'NEW' ? 'accent' : r.status === 'RESOLVED' ? 'norm' : r.status === 'REJECTED' ? 'crit' : 'blue' }, CP.RR_STATUS[r.status]),
            can && r.status === 'NEW' && React.createElement(A.Btn, { key: 'as', variant: 'ghost', sm: true, onClick: () => setStatus(r.id, 'ASSIGNED', 'Заявка назначена') }, 'Назначить'),
            can && (r.status === 'ASSIGNED' || r.status === 'IN_PROGRESS') && React.createElement(A.Btn, { key: 'rs', variant: 'soft', sm: true, icon: 'check', onClick: () => setStatus(r.id, 'RESOLVED', 'Заявка закрыта') }, 'Выполнить'),
          ])) : React.createElement('div', { style: { padding: 28, color: T.ink3, fontWeight: 600, textAlign: 'center' } }, 'Нет заявок в этой группе'))),

      React.createElement(A.Modal, { key: 'm', open, onClose: () => setOpen(false), title: 'Новая заявка', icon: 'box',
        footer: [React.createElement(A.Btn, { key: 'c', variant: 'ghost', onClick: () => setOpen(false) }, 'Отмена'), React.createElement(A.Btn, { key: 's', variant: 'primary', onClick: create }, 'Создать заявку')] }, [
        React.createElement('div', { key: 'g', style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, paddingTop: 8 } }, [
          React.createElement(A.Field, { key: 'sec', label: 'Участок' }, React.createElement('select', { className: 'cp-inp', value: f.section, onChange: (e) => setF({ ...f, section: e.target.value }) }, CP.sections.map((s) => React.createElement('option', { key: s.code, value: s.code }, s.code + ' — ' + s.type)))),
          React.createElement(A.Field, { key: 'tp', label: 'Тип' }, React.createElement('select', { className: 'cp-inp', value: f.type, onChange: (e) => setF({ ...f, type: e.target.value }) }, Object.keys(CP.RR_TYPE).map((k) => React.createElement('option', { key: k, value: k }, CP.RR_TYPE[k])))),
          React.createElement(A.Field, { key: 'it', label: 'Наименование', style: { gridColumn: '1 / 3' } }, React.createElement('input', { className: 'cp-inp', value: f.item, onChange: (e) => setF({ ...f, item: e.target.value }), placeholder: 'Например: Сопло лазера ⌀2.0 мм' })),
          React.createElement(A.Field, { key: 'q', label: 'Количество' }, React.createElement('input', { className: 'cp-inp num', type: 'number', value: f.qty, onChange: (e) => setF({ ...f, qty: e.target.value }), placeholder: '—' })),
          React.createElement(A.Field, { key: 'u', label: 'Ед. изм.' }, React.createElement('input', { className: 'cp-inp', value: f.unit, onChange: (e) => setF({ ...f, unit: e.target.value }) })),
          React.createElement(A.Field, { key: 'pr', label: 'Приоритет', style: { gridColumn: '1 / 3' } }, React.createElement(A.Seg, { options: [{ v: 1, label: 'Срочно' }, { v: 2, label: 'Обычный' }, { v: 3, label: 'Низкий' }], value: +f.priority, onChange: (v) => setF({ ...f, priority: v }) })),
        ]),
      ]),
    ]);
  }
  window.ScreenRequests = ScreenRequests;
})();
