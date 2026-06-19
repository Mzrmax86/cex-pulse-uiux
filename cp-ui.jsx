// Цех.Пульс — общие иконки (тонкие линейные, viewBox 24, stroke=currentColor).
// Используются всеми тремя направлениями; стиль обводки задаётся через CSS.
(function () {
  const P = {
    gauge: 'M12 13a3 3 0 1 0 0-6M12 13l4-4M5 19a9 9 0 1 1 14 0',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    table: 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v14',
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    clipboard: 'M9 4h6v3H9zM7 5H5v15h14V5h-2M9 12h6M9 16h4',
    wrench: 'M14 7a4 4 0 0 1-5 5l-5 5 2 2 5-5a4 4 0 0 0 5-5l-2 2-2-2 2-2z',
    box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
    alert: 'M12 3l9 16H3zM12 10v4M12 17h.01',
    bell: 'M6 9a6 6 0 1 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 21h4',
    gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M19 12l2-1-1-3-2 .4a7 7 0 0 0-1.6-1.6L17 4l-3-1-1 2a7 7 0 0 0-2 0L10 3 7 4l.2 2.8A7 7 0 0 0 5.6 8.4L3 8l-1 3 2 1a7 7 0 0 0 0 2l-2 1 1 3 2.6-.4a7 7 0 0 0 1.6 1.6L7 20l3 1 1-2a7 7 0 0 0 2 0l1 2 3-1-.2-2.8a7 7 0 0 0 1.6-1.6L21 16l1-3-2-1a7 7 0 0 0 0-2z',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4',
    sun: 'M12 4V2M12 22v-2M5 5L3.5 3.5M20.5 20.5L19 19M4 12H2M22 12h-2M5 19l-1.5 1.5M20.5 3.5L19 5M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
    moon: 'M20 14a8 8 0 1 1-9-11 7 7 0 0 0 9 11z',
    check: 'M5 12l5 5 9-10',
    x: 'M6 6l12 12M18 6L6 18',
    arrowUp: 'M12 19V5M6 11l6-6 6 6',
    arrowDown: 'M12 5v14M6 13l6 6 6-6',
    clock: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18',
    chevron: 'M9 6l6 6-6 6',
    logout: 'M14 8V6a2 2 0 0 0-2-2H5v16h7a2 2 0 0 0 2-2v-2M9 12h12M18 9l3 3-3 3',
    people: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 20a6 6 0 0 1 12 0M17 11a3 3 0 1 0 0-6M16 20a6 6 0 0 1 5-3',
    flame: 'M12 3c1 3 4 4 4 8a4 4 0 0 1-8 0c0-1 .5-2 1-2.5C9 10 12 8 12 3z',
    layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 18l9 5 9-5',
  };
  function CPIcon({ name, size = 18, stroke = 2, style, className }) {
    const d = P[name] || P.grid;
    return React.createElement('svg', {
      width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
      stroke: 'currentColor', strokeWidth: stroke, strokeLinecap: 'round',
      strokeLinejoin: 'round', style, className, 'aria-hidden': true,
    }, React.createElement('path', { d }));
  }
  window.CPIcon = CPIcon;
  window.CPIconPaths = P;
})();
