// Цех.Пульс — дизайн-система прототипа (вариант 3 «Максимально простой»):
// тема, общие компоненты, оболочка приложения, тосты. → window.A
(function () {
  const { useState, useEffect, useRef } = React;
  const CPIcon = window.CPIcon, CP = window.CP;

  const T = {
    bg: '#eef1ee', panel: '#ffffff', panel2: '#f3f6f3', panel3: '#e9ede9',
    line: '#e0e5e0', lineSoft: '#ecefec',
    ink: '#1a241e', ink2: '#5a675f', ink3: '#8a968d',
    accent: '#1f9d5f', accentDk: '#16794a', accentBg: '#e7f4ec',
    blue: '#2f74c0', violet: '#7a5bd0',
    norm: '#1f9d5f', warn: '#c47d09', crit: '#d23b34',
    normBg: '#e6f4ec', warnBg: '#fbefd8', critBg: '#fbe4e2',
    sans: '"Manrope", system-ui, sans-serif',
  };
  const STC = { norm: T.norm, warn: T.warn, crit: T.crit };
  const STBG = { norm: T.normBg, warn: T.warnBg, crit: T.critBg };

  const CSS = `
  .cp,.cp *{box-sizing:border-box}
  .cp{font-family:${T.sans};color:${T.ink};font-size:15px;line-height:1.45;-webkit-font-smoothing:antialiased}
  .cp .num{font-variant-numeric:tabular-nums;letter-spacing:-.01em}
  .cp-app{display:grid;grid-template-columns:248px 1fr;height:100%;background:${T.bg}}
  /* sidebar */
  .cp-side{background:${T.panel};border-right:1px solid ${T.line};display:flex;flex-direction:column;padding:20px 14px;min-height:0}
  .cp-brand{display:flex;align-items:center;gap:12px;padding:6px 10px 20px}
  .cp-mark{width:42px;height:42px;border-radius:13px;background:${T.accent};display:flex;align-items:center;justify-content:center;color:#fff;flex:0 0 auto}
  .cp-bt{font-weight:800;font-size:19px;letter-spacing:-.01em}
  .cp-bs{font-size:12px;color:${T.ink3};font-weight:600}
  .cp-nav{display:flex;flex-direction:column;gap:3px;overflow:auto}
  .cp-navi{display:flex;align-items:center;gap:14px;padding:13px 14px;border-radius:13px;color:${T.ink2};cursor:pointer;font-weight:700;font-size:15.5px;transition:.12s;border:0;background:transparent;text-align:left;width:100%;font-family:inherit}
  .cp-navi:hover{background:${T.panel2}}
  .cp-navi.on{background:${T.accentBg};color:${T.accentDk}}
  .cp-navi svg{color:${T.ink3};flex:0 0 auto}.cp-navi.on svg{color:${T.accent}}
  .cp-navi .badge{margin-left:auto;font-size:12px;font-weight:800;background:${T.critBg};color:${T.crit};padding:2px 9px;border-radius:20px}
  .cp-foot{margin-top:auto;padding-top:14px}
  .cp-rolecard{display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:${T.panel2};cursor:pointer}
  .cp-rolecard:hover{background:${T.panel3}}
  .cp-av{width:42px;height:42px;border-radius:12px;background:${T.accent};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;flex:0 0 auto}
  /* main */
  .cp-main{display:flex;flex-direction:column;min-width:0;min-height:0;overflow:auto}
  .cp-top{position:sticky;top:0;z-index:5;min-height:84px;background:rgba(255,255,255,.9);backdrop-filter:blur(8px);border-bottom:1px solid ${T.line};display:flex;align-items:center;gap:16px;padding:16px 30px}
  .cp-ttl{font-size:25px;font-weight:800;letter-spacing:-.02em}
  .cp-subt{font-size:14px;color:${T.ink2};font-weight:600;margin-top:2px}
  .cp-sp{flex:1}
  .cp-body{padding:24px 30px 40px;display:flex;flex-direction:column;gap:20px;max-width:1380px;width:100%}
  /* controls */
  .cp-seg{display:flex;gap:4px;padding:5px;background:${T.panel2};border-radius:14px}
  .cp-seg button{border:0;background:transparent;color:${T.ink2};padding:10px 16px;border-radius:10px;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:7px;transition:.12s;min-height:42px}
  .cp-seg button.on{background:${T.panel};color:${T.accentDk};box-shadow:0 2px 7px rgba(0,0,0,.09)}
  .cp-seg.acc button.on{background:${T.accent};color:#fff;box-shadow:0 4px 12px rgba(31,157,95,.3)}
  .cp-seg button:not(.on):hover{color:${T.ink}}
  .cp-ico{width:48px;height:48px;border-radius:13px;background:${T.panel2};color:${T.ink2};display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;border:0}
  .cp-ico:hover{background:${T.line}}
  .cp-ndot{position:absolute;top:11px;right:12px;width:9px;height:9px;border-radius:50%;background:${T.crit};border:2px solid ${T.panel2}}
  .cp-btn{border:0;border-radius:13px;font-family:inherit;font-weight:800;font-size:15px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:46px;padding:0 20px;transition:.13s;white-space:nowrap}
  .cp-btn.sm{min-height:38px;font-size:14px;padding:0 14px;border-radius:11px;gap:7px}
  .cp-btn.primary{background:${T.accent};color:#fff}.cp-btn.primary:hover{background:${T.accentDk}}
  .cp-btn.danger{background:${T.crit};color:#fff}.cp-btn.danger:hover{filter:brightness(.93)}
  .cp-btn.ghost{background:transparent;color:${T.ink2};box-shadow:inset 0 0 0 1.5px ${T.line}}.cp-btn.ghost:hover{background:${T.panel2};color:${T.ink}}
  .cp-btn.soft{background:${T.accentBg};color:${T.accentDk}}.cp-btn.soft:hover{background:#d8eede}
  .cp-btn:disabled{opacity:.45;cursor:not-allowed}
  /* card */
  .cp-card{background:${T.panel};border:1px solid ${T.line};border-radius:20px}
  .cp-chd{display:flex;align-items:center;gap:12px;padding:20px 24px}
  .cp-chd.bd{border-bottom:1px solid ${T.lineSoft}}
  .cp-chd h3{font-size:18px;font-weight:800;margin:0;letter-spacing:-.01em}
  .cp-chd .r{margin-left:auto;font-size:14px;color:${T.ink3};font-weight:700;display:flex;align-items:center;gap:10px}
  /* status pill */
  .cp-stp{display:inline-flex;align-items:center;gap:8px;font-size:14.5px;font-weight:800;padding:7px 15px 7px 10px;border-radius:30px;white-space:nowrap}
  .cp-stp .sd{width:21px;height:21px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;flex:0 0 auto}
  .cp-stp.sm{font-size:13px;padding:5px 12px 5px 7px}.cp-stp.sm .sd{width:18px;height:18px}
  /* tag */
  .cp-tag{font-size:13px;font-weight:800;padding:5px 12px;border-radius:9px;white-space:nowrap;display:inline-flex;align-items:center;gap:6px}
  /* bar */
  .cp-bar{height:14px;border-radius:8px;background:${T.lineSoft};position:relative;overflow:hidden}
  .cp-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:8px;transition:width .5s cubic-bezier(.2,.7,.3,1)}
  /* big row */
  .cp-row{display:flex;align-items:center;gap:18px;padding:18px 24px;border-top:1px solid ${T.lineSoft};cursor:pointer;transition:.1s}
  .cp-row:hover{background:${T.panel2}}
  .cp-code{font-weight:800;font-size:16px}
  .cp-big{font-size:28px;font-weight:800;letter-spacing:-.02em}
  /* field */
  .cp-fl{font-size:13px;font-weight:800;color:${T.ink2};margin-bottom:7px;letter-spacing:.01em}
  .cp-inp{width:100%;border:1.5px solid ${T.line};background:${T.panel};border-radius:12px;padding:12px 14px;font:inherit;font-size:15px;font-weight:600;color:${T.ink};min-height:46px}
  .cp-inp:focus{outline:0;border-color:${T.accent};box-shadow:0 0 0 3px ${T.accentBg}}
  .cp-inp.num{font-variant-numeric:tabular-nums;text-align:right}
  /* modal */
  .cp-ov{position:absolute;inset:0;z-index:40;background:rgba(20,30,24,.42);backdrop-filter:blur(3px);display:flex;align-items:flex-start;justify-content:center;padding:60px 20px;overflow:auto}
  .cp-modal{background:${T.panel};border-radius:22px;width:100%;max-width:560px;box-shadow:0 30px 80px rgba(0,0,0,.3);overflow:hidden}
  .cp-mhd{display:flex;align-items:center;gap:12px;padding:22px 24px 16px}
  .cp-mhd h3{margin:0;font-size:20px;font-weight:800;letter-spacing:-.01em}
  .cp-mclose{margin-left:auto;width:38px;height:38px;border-radius:11px;border:0;background:${T.panel2};color:${T.ink2};cursor:pointer;font-size:20px;display:flex;align-items:center;justify-content:center}
  .cp-mclose:hover{background:${T.line}}
  /* toast */
  .cp-toasts{position:absolute;bottom:24px;left:50%;transform:translateX(-50%);z-index:60;display:flex;flex-direction:column;gap:10px;align-items:center}
  .cp-toast{display:flex;align-items:center;gap:11px;background:${T.ink};color:#fff;padding:13px 18px;border-radius:14px;font-weight:700;font-size:14.5px;box-shadow:0 12px 34px rgba(0,0,0,.3);animation:cprise .25s ease}
  @keyframes cprise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  .cp-toast .sd{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
  /* misc */
  .cp-grid-kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
  .cp-kpi{background:${T.panel};border:1px solid ${T.line};border-radius:18px;padding:20px 22px;display:flex;align-items:center;gap:18px}
  .cp-kchip{width:54px;height:54px;border-radius:15px;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
  .cp-klbl{font-size:14px;color:${T.ink2};font-weight:700}
  .cp-kval{font-size:32px;font-weight:800;letter-spacing:-.03em;line-height:1.05}
  .cp-ku{font-size:16px;color:${T.ink2};font-weight:700;margin-left:4px}
  .cp-ksub{font-size:13px;color:${T.ink3};font-weight:600;margin-top:3px}
  .cp-divh{height:1px;background:${T.lineSoft}}
  `;
  function inject() { if (document.getElementById('cp-app-style')) return; const s = document.createElement('style'); s.id = 'cp-app-style'; s.textContent = CSS; document.head.appendChild(s); }

  // ── Components ──
  function Btn({ variant = 'primary', sm, icon, iconR, children, ...p }) {
    return React.createElement('button', { className: 'cp-btn ' + variant + (sm ? ' sm' : ''), ...p }, [
      icon && React.createElement(CPIcon, { name: icon, size: sm ? 16 : 18, stroke: 2.4, key: 'i' }),
      children, iconR && React.createElement(CPIcon, { name: iconR, size: sm ? 16 : 18, stroke: 2.4, key: 'r' })]);
  }
  function Tag({ color = 'ink', bg, children, style }) {
    const map = { norm: [T.norm, T.normBg], warn: [T.warn, T.warnBg], crit: [T.crit, T.critBg], blue: [T.blue, '#e6eff7'], accent: [T.accentDk, T.accentBg], ink: [T.ink2, T.panel2] };
    const [c, b] = map[color] || map.ink;
    return React.createElement('span', { className: 'cp-tag', style: { color: c, background: bg || b, ...style } }, children);
  }
  function StatusPill({ st, sm }) {
    const icon = st === 'norm' ? 'check' : st === 'warn' ? 'alert' : 'x';
    return React.createElement('span', { className: 'cp-stp' + (sm ? ' sm' : ''), style: { color: STC[st], background: STBG[st] } }, [
      React.createElement('span', { className: 'sd', key: 's', style: { background: STC[st] } }, React.createElement(CPIcon, { name: icon, size: sm ? 11 : 12, stroke: 3 })),
      CP.STATUS[st].label]);
  }
  function Bar({ pct, color }) { return React.createElement('div', { className: 'cp-bar' }, React.createElement('i', { style: { width: Math.max(0, Math.min(100, pct || 0)) + '%', background: color } })); }
  function Seg({ options, value, onChange, acc }) {
    return React.createElement('div', { className: 'cp-seg' + (acc ? ' acc' : '') }, options.map((o) =>
      React.createElement('button', { key: o.v, className: value === o.v ? 'on' : '', onClick: () => onChange(o.v) }, [
        o.icon && React.createElement(CPIcon, { name: o.icon, size: 17, key: 'i' }), o.label])));
  }
  function Ring({ pct, color, size = 130, stroke = 16, children }) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    return React.createElement('svg', { width: size, height: size, viewBox: `0 0 ${size} ${size}`, style: { flex: '0 0 auto' } }, [
      React.createElement('circle', { key: 'b', cx: size / 2, cy: size / 2, r, fill: 'none', stroke: T.lineSoft, strokeWidth: stroke }),
      React.createElement('circle', { key: 'f', cx: size / 2, cy: size / 2, r, fill: 'none', stroke: color, strokeWidth: stroke, strokeLinecap: 'round', strokeDasharray: `${c * Math.min(1, (pct || 0) / 100)} ${c}`, transform: `rotate(-90 ${size / 2} ${size / 2})` }),
      children && React.createElement('text', { key: 't', x: size / 2, y: size / 2 + 9, textAnchor: 'middle', fontSize: 27, fontWeight: 800, fill: color, fontFamily: T.sans }, children),
    ]);
  }
  function Card({ title, right, children, pad, head, style }) {
    return React.createElement('div', { className: 'cp-card', style }, [
      (title || head) && React.createElement('div', { className: 'cp-chd' + (children ? ' bd' : ''), key: 'h' }, head || [React.createElement('h3', { key: 't' }, title), right && React.createElement('div', { className: 'r', key: 'r' }, right)]),
      children && React.createElement('div', { key: 'b', style: { padding: pad === false ? 0 : (pad || 22) } }, children),
    ]);
  }
  function Modal({ open, onClose, title, icon, children, footer, width }) {
    if (!open) return null;
    return React.createElement('div', { className: 'cp-ov', onClick: onClose },
      React.createElement('div', { className: 'cp-modal', style: width ? { maxWidth: width } : null, onClick: (e) => e.stopPropagation() }, [
        React.createElement('div', { className: 'cp-mhd', key: 'h' }, [
          icon && React.createElement('span', { key: 'i', style: { width: 40, height: 40, borderRadius: 12, background: T.accentBg, color: T.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' } }, React.createElement(CPIcon, { name: icon, size: 21 })),
          React.createElement('h3', { key: 't' }, title),
          React.createElement('button', { className: 'cp-mclose', key: 'x', onClick: onClose }, '×')]),
        React.createElement('div', { key: 'b', style: { padding: '0 24px 8px' } }, children),
        footer && React.createElement('div', { key: 'f', style: { padding: '16px 24px 22px', display: 'flex', gap: 12, justifyContent: 'flex-end', borderTop: '1px solid ' + T.lineSoft, marginTop: 12 } }, footer),
      ]));
  }
  function Field({ label, children, style }) {
    return React.createElement('label', { style: { display: 'block', ...style } }, [
      React.createElement('div', { className: 'cp-fl', key: 'l' }, label), children]);
  }

  // ── Toasts ──
  let pushFn = null;
  function ToastHost() {
    const [items, set] = useState([]);
    useEffect(() => { pushFn = (t) => { const id = Math.random(); set((x) => [...x, { id, ...t }]); setTimeout(() => set((x) => x.filter((i) => i.id !== id)), 2800); }; return () => { pushFn = null; }; }, []);
    return React.createElement('div', { className: 'cp-toasts' }, items.map((it) =>
      React.createElement('div', { className: 'cp-toast', key: it.id }, [
        it.kind && React.createElement('span', { className: 'sd', key: 's', style: { background: STC[it.kind] || T.accent } }, React.createElement(CPIcon, { name: it.kind === 'crit' ? 'x' : 'check', size: 12, stroke: 3 })),
        it.msg])));
  }
  const toast = (msg, kind) => pushFn && pushFn({ msg, kind });

  window.A = { T, STC, STBG, Btn, Tag, StatusPill, Bar, Seg, Ring, Card, Modal, Field, ToastHost, toast, inject, Icon: CPIcon };
})();
