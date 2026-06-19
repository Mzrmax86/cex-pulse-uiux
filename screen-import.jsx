// Цех.Пульс — экран «Импорт Excel»: загрузка → предпросмотр → подтверждение. → window.ScreenImport
(function () {
  const A = window.A, CP = window.CP, { T } = A, CPIcon = window.CPIcon;
  const { useState } = React;

  const preview = {
    workbook: 'Месячная книга цеха №10',
    file: 'Цех10_выработка.xlsx',
    sheets: [
      { name: 'Май', shift: 'DAY', month: 'Май 2026', days: 31, blocks: 24, range: '01.05–31.05' },
      { name: 'Май_ночь', shift: 'NIGHT', month: 'Май 2026', days: 31, blocks: 24, range: '01.05–31.05' },
      { name: 'Июнь', shift: 'DAY', month: 'Июнь 2026', days: 12, blocks: 24, range: '01.06–12.06' },
      { name: 'Июнь_ночь', shift: 'NIGHT', month: 'Июнь 2026', days: 12, blocks: 24, range: '01.06–12.06' },
      { name: 'Июль', shift: 'DAY', month: 'даты июня', days: 12, blocks: 24, range: '01.06–12.06', bad: true },
    ],
    blocks: ['Участок 1.1 — Ручная сборка', 'Участок 1.2 — Лазер 6 кВт', 'Участок 1.3 — Лазер 6 кВт', 'Участок 1.4 — Лазер 6 кВт', '… ещё 20 участков'],
    diagnostics: [
      { level: 'INFO', text: 'Распознано 24 блока-участка, 5 листов, 1 104 дней-смен.' },
      { level: 'WARNING', text: 'Лист «Июль» содержит даты июня — будет пропущен при подтверждении (конфликт месяца).' },
      { level: 'WARNING', text: 'У-1.1: пустой «Выход продукта» в 3 днях — импортируются как «нет данных» (null), не 0.' },
    ],
    error_count: 0, warning_count: 2, info_count: 1, can_confirm: true,
  };
  const result = { created: 1080, skipped: 24, warnings: 2, errors: 0, batch: 'IMP-2406-10' };

  const lvl = { INFO: ['accent', 'box'], WARNING: ['warn', 'alert'], ERROR: ['crit', 'x'] };

  function ScreenImport({ role }) {
    const [step, setStep] = useState('upload');
    if (!CP.can(role, 'import.run')) {
      return React.createElement(A.Card, { title: 'Импорт Excel' }, React.createElement('div', { style: { color: T.ink2, fontWeight: 600 } }, 'Недостаточно прав. Импорт доступен начальнику цеха и администратору.'));
    }

    const Steps = React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 } },
      [['upload', '1. Загрузка'], ['preview', '2. Предпросмотр'], ['done', '3. Готово']].map(([s, l], i) => {
        const active = step === s, done = ['upload', 'preview', 'done'].indexOf(step) > i;
        return React.createElement('div', { key: s, style: { display: 'flex', alignItems: 'center', gap: 10 } }, [
          React.createElement('span', { key: 'b', style: { display: 'flex', alignItems: 'center', gap: 9, fontWeight: 800, color: active ? T.accentDk : done ? T.norm : T.ink3 } }, [
            React.createElement('span', { key: 'n', style: { width: 28, height: 28, borderRadius: 9, background: active ? T.accentBg : done ? T.normBg : T.panel2, color: active ? T.accentDk : done ? T.norm : T.ink3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 } }, done ? React.createElement(CPIcon, { name: 'check', size: 15, stroke: 3 }) : (i + 1)), l]),
          i < 2 && React.createElement('span', { key: 'd', style: { width: 26, height: 2, background: T.line } })]);
      }));

    let body;
    if (step === 'upload') {
      body = React.createElement(A.Card, {}, React.createElement('div', { style: { border: '2px dashed ' + T.line, borderRadius: 18, padding: '48px 24px', textAlign: 'center' } }, [
        React.createElement('div', { key: 'i', style: { width: 64, height: 64, borderRadius: 18, background: T.accentBg, color: T.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' } }, React.createElement(CPIcon, { name: 'layers', size: 30, stroke: 2 })),
        React.createElement('div', { key: 't', style: { fontSize: 19, fontWeight: 800 } }, 'Перетащите файл .xlsx или выберите'),
        React.createElement('div', { key: 's', style: { color: T.ink2, fontWeight: 600, marginTop: 6, marginBottom: 20 } }, 'Месячная книга выработки цеха (дневная и ночная смены)'),
        React.createElement(A.Btn, { key: 'b', variant: 'primary', icon: 'box', onClick: () => setStep('preview') }, 'Загрузить демо-файл'),
      ]));
    } else if (step === 'preview') {
      body = React.createElement(React.Fragment, {}, [
        React.createElement('div', { key: 'sum', style: { display: 'flex', gap: 12, flexWrap: 'wrap' } }, [
          React.createElement(A.Tag, { key: 'a', color: 'accent', style: { fontSize: 14, padding: '7px 14px' } }, [React.createElement(CPIcon, { name: 'box', size: 15, key: 'i' }), React.createElement('span', { key: 't' }, preview.info_count + ' инфо')]),
          React.createElement(A.Tag, { key: 'b', color: 'warn', style: { fontSize: 14, padding: '7px 14px' } }, [React.createElement(CPIcon, { name: 'alert', size: 15, key: 'i' }), React.createElement('span', { key: 't' }, preview.warning_count + ' предупреждения')]),
          React.createElement(A.Tag, { key: 'c', color: preview.error_count ? 'crit' : 'norm', style: { fontSize: 14, padding: '7px 14px' } }, [React.createElement(CPIcon, { name: preview.error_count ? 'x' : 'check', size: 15, key: 'i' }), React.createElement('span', { key: 't' }, preview.error_count + ' ошибок')]),
          React.createElement('div', { key: 'f', style: { marginLeft: 'auto', color: T.ink2, fontWeight: 700, alignSelf: 'center' } }, [preview.workbook, ' · ', preview.file]),
        ]),
        React.createElement(A.Card, { key: 'sh', pad: false, title: 'Листы книги' }, React.createElement('div', {}, preview.sheets.map((s, i) =>
          React.createElement('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 14, padding: '14px 22px', borderTop: i ? '1px solid ' + T.lineSoft : 0, opacity: s.bad ? .85 : 1 } }, [
            React.createElement(A.Tag, { key: 't', color: s.shift === 'DAY' ? 'blue' : 'ink' }, s.shift === 'DAY' ? 'ДЕНЬ' : 'НОЧЬ'),
            React.createElement('div', { key: 'm', style: { flex: 1 } }, [React.createElement('div', { key: 'a', style: { fontWeight: 800, fontSize: 16 } }, s.name), React.createElement('div', { key: 'b', style: { fontSize: 13, color: T.ink2, fontWeight: 600 } }, [s.month, ' · ', s.days, ' дней · ', s.blocks, ' участков · ', s.range])]),
            s.bad ? React.createElement(A.Tag, { key: 's', color: 'warn' }, 'Будет пропущен') : React.createElement(A.Tag, { key: 's', color: 'norm' }, 'К импорту')]))),
        ),
        React.createElement(A.Card, { key: 'dg', pad: false, title: 'Диагностика' }, React.createElement('div', {}, preview.diagnostics.map((d, i) => {
          const [c, ic] = lvl[d.level];
          return React.createElement('div', { key: i, style: { display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 22px', borderTop: i ? '1px solid ' + T.lineSoft : 0 } }, [
            React.createElement(A.Tag, { key: 't', color: c }, d.level), React.createElement('div', { key: 'm', style: { flex: 1, fontWeight: 600, color: T.ink2, paddingTop: 3 } }, d.text)]);
        }))),
        React.createElement('div', { key: 'act', style: { display: 'flex', gap: 12, justifyContent: 'flex-end' } }, [
          React.createElement(A.Btn, { key: 'c', variant: 'ghost', onClick: () => setStep('upload') }, 'Назад'),
          React.createElement(A.Btn, { key: 's', variant: 'primary', icon: 'check', disabled: !preview.can_confirm, onClick: () => { setStep('done'); A.toast('Импорт выполнен', 'norm'); } }, 'Подтвердить импорт'),
        ]),
      ]);
    } else {
      body = React.createElement(A.Card, {}, React.createElement('div', { style: { textAlign: 'center', padding: '24px 12px' } }, [
        React.createElement('div', { key: 'i', style: { width: 70, height: 70, borderRadius: 20, background: T.normBg, color: T.norm, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' } }, React.createElement(CPIcon, { name: 'check', size: 34, stroke: 3 })),
        React.createElement('div', { key: 't', style: { fontSize: 22, fontWeight: 800 } }, 'Импорт завершён'),
        React.createElement('div', { key: 's', style: { color: T.ink3, fontWeight: 600, marginTop: 4 } }, 'Партия ' + result.batch),
        React.createElement('div', { key: 'g', style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, maxWidth: 620, margin: '24px auto 0' } }, [
          ['Создано записей', result.created, T.norm], ['Пропущено', result.skipped, T.warn], ['Предупреждений', result.warnings, T.warn], ['Ошибок', result.errors, T.norm],
        ].map(([l, v, c], i) => React.createElement('div', { key: i, style: { background: T.panel2, borderRadius: 14, padding: '16px 12px' } }, [
          React.createElement('div', { key: 'v', className: 'num', style: { fontSize: 28, fontWeight: 800, color: c } }, CP.nf(v, 0)),
          React.createElement('div', { key: 'l', style: { fontSize: 13, color: T.ink2, fontWeight: 700, marginTop: 2 } }, l)]))),
        React.createElement('div', { key: 'b', style: { marginTop: 24 } }, React.createElement(A.Btn, { variant: 'ghost', onClick: () => setStep('upload') }, 'Импортировать ещё')),
      ]));
    }
    return React.createElement(React.Fragment, {}, Steps, body);
  }
  window.ScreenImport = ScreenImport;
})();
