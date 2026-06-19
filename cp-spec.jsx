// Цех.Пульс — карточки «Дизайн-ДНК» направления: палитра, типографика,
// статусы, акцент. Каждая карточка отрисована в собственной теме направления.
// → window.SpecCard, window.CPThemes
(function () {
  const { CPIcon } = window;

  const CPThemes = [
    {
      key: 'd1', name: 'Строгий промышленный', tagline: 'Пультовая плотность · моночисла · табличный приоритет',
      dark: false, bg: '#e7eaed', panel: '#ffffff', line: '#d3d8dd', ink: '#19222b', ink2: '#56636f',
      accent: '#1f5fa8', accentName: 'Сталь-синий',
      fontSans: '"IBM Plex Sans"', fontMono: '"IBM Plex Mono"', fontNames: 'IBM Plex Sans · IBM Plex Mono',
      status: { norm: '#1c7a43', warn: '#a96400', crit: '#c22a26' },
      palette: [['Графит', '#19222b'], ['Сталь', '#56636f'], ['Линия', '#d3d8dd'], ['Фон', '#e7eaed'], ['Панель', '#ffffff'], ['Акцент', '#1f5fa8']],
      radius: 4,
    },
    {
      key: 'd2', name: 'Современный технологичный', tagline: 'Тёмная тема · мягкое свечение · карточная компоновка',
      dark: true, bg: '#0d1320', panel: '#141d2e', line: '#26324b', ink: '#eaf0fa', ink2: '#9aa8c2',
      accent: '#5b8def', accentName: 'Неон-синий',
      fontSans: '"Onest"', fontMono: '"JetBrains Mono"', fontNames: 'Onest · JetBrains Mono',
      status: { norm: '#34d399', warn: '#fbbf24', crit: '#f87171' },
      palette: [['Фон', '#0d1320'], ['Панель', '#141d2e'], ['Линия', '#26324b'], ['Текст', '#eaf0fa'], ['Вторичн.', '#9aa8c2'], ['Акцент', '#5b8def']],
      radius: 14,
    },
    {
      key: 'd3', name: 'Максимально простой', tagline: 'Воздух · крупный кегль · большие зоны нажатия (планшет)',
      dark: false, bg: '#eef1ee', panel: '#ffffff', line: '#e0e5e0', ink: '#1a241e', ink2: '#5a675f',
      accent: '#1f9d5f', accentName: 'Зелёный',
      fontSans: '"Manrope"', fontMono: '"Manrope"', fontNames: 'Manrope',
      status: { norm: '#1f9d5f', warn: '#c47d09', crit: '#d23b34' },
      palette: [['Фон', '#eef1ee'], ['Панель', '#ffffff'], ['Линия', '#e0e5e0'], ['Текст', '#1a241e'], ['Вторичн.', '#5a675f'], ['Акцент', '#1f9d5f']],
      radius: 18,
    },
  ];

  function Swatch({ name, hex, ink, ink2, line }) {
    return React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } }, [
      React.createElement('div', { key: 'c', style: { height: 46, borderRadius: 8, background: hex, border: '1px solid ' + line } }),
      React.createElement('div', { key: 'n', style: { fontSize: 12, fontWeight: 700, color: ink } }, name),
      React.createElement('div', { key: 'h', style: { fontSize: 11, color: ink2, fontFamily: 'ui-monospace,monospace', textTransform: 'uppercase' } }, hex),
    ]);
  }

  function StatusChip({ st, theme }) {
    const labels = { norm: 'Норма', warn: 'Внимание', crit: 'Критично' };
    const icon = st === 'norm' ? 'check' : st === 'warn' ? 'alert' : 'x';
    const col = theme.status[st];
    const bg = theme.dark ? col + '24' : col + '1c';
    return React.createElement('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 700, color: col, background: bg, padding: '6px 12px 6px 8px', borderRadius: 20 } }, [
      React.createElement('span', { key: 's', style: { width: 17, height: 17, borderRadius: 50, background: col, color: theme.dark ? theme.bg : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, React.createElement(CPIcon, { name: icon, size: 9, stroke: 3 })),
      labels[st]]);
  }

  function Sect({ title, theme, children }) {
    return React.createElement('div', {}, [
      React.createElement('div', { key: 't', style: { fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', fontWeight: 700, color: theme.ink2, marginBottom: 12 } }, title),
      children,
    ]);
  }

  function SpecCard({ theme }) {
    const tm = theme;
    return React.createElement('div', { style: {
      width: 720, fontFamily: tm.fontSans + ', system-ui, sans-serif', background: tm.bg, color: tm.ink,
      padding: 30, display: 'flex', flexDirection: 'column', gap: 26,
    } }, [
      // header
      React.createElement('div', { key: 'h', style: { display: 'flex', alignItems: 'flex-start', gap: 14 } }, [
        React.createElement('div', { key: 'm', style: { width: 44, height: 44, borderRadius: tm.radius, background: tm.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' } }, React.createElement(CPIcon, { name: 'gauge', size: 24, stroke: 2.3 })),
        React.createElement('div', { key: 't', style: { flex: 1 } }, [
          React.createElement('div', { key: 'a', style: { fontSize: 22, fontWeight: 800, letterSpacing: '-.02em' } }, tm.name),
          React.createElement('div', { key: 'b', style: { fontSize: 13.5, color: tm.ink2, fontWeight: 600, marginTop: 3 } }, tm.tagline),
        ]),
        React.createElement('div', { key: 'f', style: { fontSize: 12, color: tm.ink2, fontWeight: 600, textAlign: 'right', maxWidth: 150 } }, tm.fontNames),
      ]),
      // palette
      React.createElement(Sect, { key: 'pal', title: 'Цветовая палитра', theme: tm },
        React.createElement('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 12 } },
          tm.palette.map(([n, h], i) => React.createElement(Swatch, { key: i, name: n, hex: h, ink: tm.ink, ink2: tm.ink2, line: tm.line })))),
      // type
      React.createElement(Sect, { key: 'type', title: 'Типографика', theme: tm },
        React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid ' + tm.line, paddingTop: 14 } }, [
          React.createElement('div', { key: 'a', style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' } }, [
            React.createElement('span', { key: 'l', style: { fontSize: 30, fontWeight: 800, letterSpacing: '-.02em' } }, 'Выпуск 41,5 т'),
            React.createElement('span', { key: 'r', style: { fontSize: 11.5, color: tm.ink2, fontWeight: 600 } }, 'Заголовок · 800'),
          ]),
          React.createElement('div', { key: 'b', style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' } }, [
            React.createElement('span', { key: 'l', style: { fontSize: 17, fontWeight: 600 } }, 'Участок 1.2 — Лазер 6 кВт'),
            React.createElement('span', { key: 'r', style: { fontSize: 11.5, color: tm.ink2, fontWeight: 600 } }, 'Подзаголовок · 600'),
          ]),
          React.createElement('div', { key: 'c', style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' } }, [
            React.createElement('span', { key: 'l', style: { fontSize: 14, color: tm.ink2 } }, 'План / факт по сменам, человеко-часы, ФОТ'),
            React.createElement('span', { key: 'r', style: { fontSize: 11.5, color: tm.ink2, fontWeight: 600 } }, 'Текст · 400'),
          ]),
          React.createElement('div', { key: 'd', style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' } }, [
            React.createElement('span', { key: 'l', style: { fontSize: 19, fontWeight: 700, fontFamily: tm.fontMono + ', ui-monospace, monospace', fontVariantNumeric: 'tabular-nums' } }, '1 318,4  ·  90 %  ·  3,2 ч'),
            React.createElement('span', { key: 'r', style: { fontSize: 11.5, color: tm.ink2, fontWeight: 600 } }, tm.key === 'd3' ? 'Числа · tabular' : 'Числа · моно'),
          ]),
        ])),
      // statuses + accent
      React.createElement('div', { key: 'st', style: { display: 'grid', gridTemplateColumns: '1fr auto', gap: 24, borderTop: '1px solid ' + tm.line, paddingTop: 20 } }, [
        React.createElement(Sect, { key: 's', title: 'Статусы (цвет + значок + текст)', theme: tm },
          React.createElement('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } }, ['norm', 'warn', 'crit'].map((s) => React.createElement(StatusChip, { key: s, st: s, theme: tm })))),
        React.createElement(Sect, { key: 'a', title: 'Акцент / действие', theme: tm },
          React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, [
            React.createElement('span', { key: 'd', style: { width: 26, height: 26, borderRadius: 6, background: tm.accent, flex: '0 0 auto' }, title: tm.accentName }),
            React.createElement('button', { key: 'b', style: { border: 0, background: tm.accent, color: '#fff', fontWeight: 700, fontSize: 13.5, padding: '9px 16px', borderRadius: tm.radius > 10 ? 10 : tm.radius, fontFamily: 'inherit', cursor: 'pointer' } }, 'Открыть наряд'),
          ])),
      ]),
    ]);
  }

  window.CPThemes = CPThemes;
  window.SpecCard = SpecCard;
})();
