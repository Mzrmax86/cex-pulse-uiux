/* Цех.Пульс — общий демонабор данных (Цех №10 — Металлоконструкции).
   Терминология и сущности взяты из openapi.json / frontend-integration-guide.md
   и реальных Excel-таблиц (участки, типы, ответственные, смены DAY/NIGHT).
   Все массы хранятся в КИЛОГРАММАХ (ТЗ §4.7, §9.1). UUID наружу не показываются —
   используются человекочитаемые коды участков (У-1.2 и т.п.). */
(function () {
  // ── Справочники ──────────────────────────────────────────────
  const meta = {
    org: 'Строй проект сервис',
    shop: 'Цех №10 — Металлоконструкции',
    city: 'г. Иркутск',
    dateLabel: '12 июня 2026, чт',
    dateShort: '12.06.2026',
    planTargetPct: 95, // целевой % выполнения плана
    defectThresholdPct: 3, // порог брака
  };

  const roles = [
    { id: 'shop_manager', label: 'Начальник цеха' },
    { id: 'director', label: 'Директор' },
    { id: 'master', label: 'Мастер участка' },
    { id: 'quality_controller', label: 'ОТК' },
    { id: 'economist', label: 'Экономист' },
    { id: 'administrator', label: 'Администратор' },
  ];

  // ── Участки (sections). Массы — кг за сутки 12.06.2026.
  // planDay/planNight — план смены; factDay/factNight — actual_output_kg.
  // defect/rework — кг (всего за сутки). wD/wN — workers_count по сменам.
  // mhD/mhN — человеко-часы (man_minutes/60). dtD/dtN — простой, ч.
  // remainT — Остаток (wip_end), т. status: norm|warn|crit.
  const sections = [
    { code: 'У-1.1', type: 'Ручная сборка',      resp: 'Лопухин А. Р.',  planDay: 4200, planNight: 3000, factDay: 4050, factNight: 2880, defect: 70, rework: 40, wD: 9, wN: 6, mhD: 99, mhN: 66, dtD: 0,   dtN: 0,   remainT: 3.2, status: 'norm' },
    { code: 'У-1.2', type: 'Лазер 6 кВт',        resp: 'Гичев Д. М.',    planDay: 1400, planNight: 1200, factDay: 1413, factNight: 1100, defect: 18, rework: 0,  wD: 2, wN: 2, mhD: 22, mhN: 22, dtD: 0.3, dtN: 0.2, remainT: 0.9, status: 'norm' },
    { code: 'У-1.3', type: 'Лазер 6 кВт',        resp: 'Боровицкий Д. А.', planDay: 1400, planNight: 1200, factDay: 1318, factNight: 1024, defect: 22, rework: 10, wD: 2, wN: 2, mhD: 22, mhN: 22, dtD: 0.4, dtN: 0.4, remainT: 1.1, status: 'warn', note: 'Ночной выпуск −22% · простой 0.8 ч' },
    { code: 'У-1.4', type: 'Лазер 6 кВт',        resp: 'Арзымов С. Х.',  planDay: 1400, planNight: 1200, factDay: 706,  factNight: 0,    defect: 60, rework: 30, wD: 2, wN: 0, mhD: 14, mhN: 0,  dtD: 0.2, dtN: 3.0, remainT: 2.4, status: 'crit', note: 'Простой 3.2 ч · ночная смена не велась · план 27%' },
    { code: 'У-1.5', type: 'Лазер 6 кВт',        resp: 'Гаркушев В. И.', planDay: 1400, planNight: 1200, factDay: 1342, factNight: 1100, defect: 16, rework: 0,  wD: 2, wN: 2, mhD: 22, mhN: 22, dtD: 0.2, dtN: 0.2, remainT: 0.7, status: 'norm' },
    { code: 'У-2.1', type: 'Гибочный (пресс)',   resp: 'Сафин Р. Т.',    planDay: 2600, planNight: 1800, factDay: 2480, factNight: 1700, defect: 30, rework: 20, wD: 3, wN: 2, mhD: 33, mhN: 22, dtD: 0.4, dtN: 0.2, remainT: 1.8, status: 'norm' },
    { code: 'У-2.2', type: 'Плазменная резка',   resp: 'Демидов К. С.',  planDay: 1800, planNight: 0,    factDay: 1520, factNight: 0,    defect: 95, rework: 60, wD: 2, wN: 0, mhD: 22, mhN: 0,  dtD: 1.4, dtN: 0,   remainT: 1.2, status: 'warn', note: 'Брак 6.2% — выше порога 3%' },
    { code: 'У-3.1', type: 'Сварка п/а',         resp: 'Ковальчук И. П.', planDay: 3400, planNight: 2600, factDay: 3300, factNight: 2520, defect: 88, rework: 110, wD: 8, wN: 6, mhD: 88, mhN: 66, dtD: 0.4, dtN: 0.3, remainT: 4.1, status: 'norm' },
    { code: 'У-3.2', type: 'Сварка автомат.',    resp: 'Назаров Е. В.',  planDay: 2200, planNight: 1600, factDay: 2180, factNight: 1560, defect: 40, rework: 35, wD: 4, wN: 3, mhD: 44, mhN: 33, dtD: 0.2, dtN: 0.1, remainT: 2.2, status: 'norm' },
    { code: 'У-4.1', type: 'Дробемёт',           resp: 'Титов А. Н.',    planDay: 2000, planNight: 1400, factDay: 1940, factNight: 1360, defect: 12, rework: 0,  wD: 3, wN: 2, mhD: 33, mhN: 22, dtD: 0.1, dtN: 0.1, remainT: 0.8, status: 'norm' },
    { code: 'У-4.2', type: 'Окраска',            resp: 'Юсупов Б. К.',   planDay: 2400, planNight: 1600, factDay: 2300, factNight: 1500, defect: 25, rework: 18, wD: 4, wN: 3, mhD: 44, mhN: 33, dtD: 0.3, dtN: 0.2, remainT: 1.5, status: 'norm' },
    { code: 'У-5.1', type: 'Комплектация',       resp: 'Лебедев М. О.',  planDay: 2600, planNight: 1800, factDay: 2510, factNight: 1720, defect: 8,  rework: 0,  wD: 5, wN: 4, mhD: 55, mhN: 44, dtD: 0,   dtN: 0,   remainT: 0,   status: 'norm' },
  ];

  const PAY_RATE = 2180; // руб / человеко-час — для расчёта ФОТ (payroll_amount); даёт ~45 тыс ₽/т

  // ── Динамика выпуска (план-факт), последние рабочие дни. Значения в тоннах. ──
  const daily = [
    { d: '02.06', plan: 45.4, day: 24.9, night: 17.2 },
    { d: '03.06', plan: 45.4, day: 25.6, night: 18.0 },
    { d: '04.06', plan: 45.4, day: 24.2, night: 16.4 },
    { d: '05.06', plan: 45.4, day: 23.1, night: 15.8 },
    { d: '06.06', plan: 45.4, day: 26.0, night: 18.4 },
    { d: '07.06', plan: 30.0, day: 16.2, night: 0.0 },
    { d: '09.06', plan: 45.4, day: 25.1, night: 17.6 },
    { d: '10.06', plan: 45.4, day: 24.7, night: 17.0 },
    { d: '11.06', plan: 45.4, day: 25.9, night: 18.1 },
    { d: '12.06', plan: 45.4, day: 25.06, night: 16.46 },
  ];

  // ── Активные заявки (resource-requests). type из ResourceRequestType. ──
  const RR_TYPE = { CONSUMABLE: 'Расходник', TOOL: 'Инструмент', REPAIR: 'Ремонт', MATERIAL: 'Материал', TECHNOLOGIST: 'Технолог', QUALITY: 'ОТК' };
  const RR_STATUS = { NEW: 'Новая', ASSIGNED: 'Назначена', IN_PROGRESS: 'В работе', RESOLVED: 'Закрыта', REJECTED: 'Отклонена' };
  const requests = [
    { section: 'У-1.4', type: 'REPAIR',     item: 'Привод подачи стола — ремонт', qty: null, unit: '',    status: 'IN_PROGRESS', priority: 1, age: '2 ч' },
    { section: 'У-1.2', type: 'TOOL',       item: 'Сопло лазера ⌀2.0 мм',          qty: 4,    unit: 'шт',  status: 'NEW',         priority: 2, age: '40 мин' },
    { section: 'У-3.1', type: 'CONSUMABLE', item: 'Проволока СВ-08Г2С ⌀1.2',       qty: 120,  unit: 'кг',  status: 'NEW',         priority: 2, age: '1 ч' },
    { section: 'У-2.2', type: 'CONSUMABLE', item: 'Газ плазмообразующий (азот)',   qty: 2,    unit: 'бал', status: 'ASSIGNED',    priority: 1, age: '3 ч' },
    { section: 'У-4.2', type: 'MATERIAL',   item: 'Грунт-эмаль 3-в-1, серый',      qty: 80,   unit: 'кг',  status: 'NEW',         priority: 3, age: '25 мин' },
  ];

  // ── Незакрытые смены (отчёты не APPROVED). ──
  const ST_LABEL = { DRAFT: 'Черновик', SUBMITTED: 'На утверждении', APPROVED: 'Утверждён', CORRECTED: 'Исправлен', CANCELLED: 'Отменён' };
  const openShifts = [
    { section: 'У-1.4', shift: 'NIGHT', date: '12.06', resp: 'Арзымов С. Х.',  status: 'DRAFT',     overdue: true  },
    { section: 'У-2.2', shift: 'NIGHT', date: '12.06', resp: 'Демидов К. С.',  status: 'DRAFT',     overdue: true  },
    { section: 'У-3.1', shift: 'DAY',   date: '12.06', resp: 'Ковальчук И. П.', status: 'SUBMITTED', overdue: false },
    { section: 'У-5.1', shift: 'NIGHT', date: '11.06', resp: 'Лебедев М. О.',  status: 'SUBMITTED', overdue: false },
  ];

  // ── Критические предупреждения (производные). ──
  const alerts = [
    { level: 'crit', section: 'У-1.4', title: 'Лазер 6 кВт — срыв ночной смены', text: 'Простой 3.2 ч (нет СОЖ), выпуск 27% плана, отчёт не закрыт.' },
    { level: 'warn', section: 'У-2.2', title: 'Плазменная резка — брак 6.2%', text: 'Превышен порог брака 3%. Требуется проверка ОТК.' },
    { level: 'warn', section: null,    title: '2 смены не закрыты дольше 12 ч', text: 'У-1.4 (ночь) и У-2.2 (ночь) — отчёты в черновике.' },
  ];

  // ── Хелперы форматирования (RU): пробел-разделитель тысяч, запятая-десятичная ──
  function nf(n, dec) {
    if (n === null || n === undefined || Number.isNaN(n)) return '—';
    const fixed = (dec === undefined ? n : Number(n).toFixed(dec));
    const parts = String(fixed).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F'); // narrow no-break space
    return parts.join(',');
  }
  // Масса с единицей. unit: 't' | 'kg'. dec optional.
  function mass(kg, unit, withUnit) {
    if (kg === null || kg === undefined) return withUnit === false ? '—' : '—';
    if (unit === 't') {
      const v = nf(kg / 1000, 1);
      return withUnit === false ? v : v + '\u202Fт';
    }
    const v = nf(Math.round(kg), 0);
    return withUnit === false ? v : v + '\u202Fкг';
  }
  function unitLabel(unit) { return unit === 't' ? 'т' : 'кг'; }

  // ── Доступ к фактам/планам по scope ──
  function factOf(s, scope) {
    if (scope === 'DAY') return s.factDay;
    if (scope === 'NIGHT') return s.factNight;
    return s.factDay + s.factNight;
  }
  function planOf(s, scope) {
    if (scope === 'DAY') return s.planDay;
    if (scope === 'NIGHT') return s.planNight;
    return s.planDay + s.planNight;
  }
  function mhOf(s, scope) {
    if (scope === 'DAY') return s.mhD;
    if (scope === 'NIGHT') return s.mhN;
    return s.mhD + s.mhN;
  }
  function workersOf(s, scope) {
    if (scope === 'DAY') return s.wD;
    if (scope === 'NIGHT') return s.wN;
    return s.wD + s.wN; // человеко-смены
  }
  function dtOf(s, scope) {
    if (scope === 'DAY') return s.dtD;
    if (scope === 'NIGHT') return s.dtN;
    return s.dtD + s.dtN;
  }
  // Брак/переделка делятся пропорционально факту смены.
  function defectOf(s, scope) {
    const all = s.factDay + s.factNight;
    if (scope === 'ALL' || all === 0) return s.defect;
    return s.defect * (factOf(s, scope) / all);
  }
  function reworkOf(s, scope) {
    const all = s.factDay + s.factNight;
    if (scope === 'ALL' || all === 0) return s.rework;
    return s.rework * (factOf(s, scope) / all);
  }
  function payrollOf(s, scope) { return mhOf(s, scope) * PAY_RATE; }

  // Производные показатели участка для scope.
  function sectionKpi(s, scope) {
    const fact = factOf(s, scope);
    const plan = planOf(s, scope);
    const mh = mhOf(s, scope);
    const defect = defectOf(s, scope);
    const payroll = payrollOf(s, scope);
    return {
      fact, plan,
      planPct: plan > 0 ? (fact / plan) * 100 : null,
      productivity: mh > 0 ? fact / mh : null,          // кг / чел-час
      payrollPerTon: fact > 0 ? payroll / (fact / 1000) : null, // руб / т
      defect,
      defectPct: fact > 0 ? (defect / fact) * 100 : null,
      rework: reworkOf(s, scope),
      downtime: dtOf(s, scope),
      workers: workersOf(s, scope),
      manHours: mh,
      payroll,
      remainT: s.remainT,
    };
  }

  // Агрегаты по всему цеху для scope.
  function totals(scope) {
    let fact = 0, plan = 0, mh = 0, defect = 0, rework = 0, dt = 0, payroll = 0, workers = 0;
    sections.forEach((s) => {
      fact += factOf(s, scope); plan += planOf(s, scope); mh += mhOf(s, scope);
      defect += defectOf(s, scope); rework += reworkOf(s, scope); dt += dtOf(s, scope);
      payroll += payrollOf(s, scope); workers += workersOf(s, scope);
    });
    return {
      fact, plan, mh, defect, rework, downtime: dt, payroll, workers,
      planPct: plan > 0 ? (fact / plan) * 100 : null,
      productivity: mh > 0 ? fact / mh : null,
      payrollPerTon: fact > 0 ? payroll / (fact / 1000) : null,
      defectPct: fact > 0 ? (defect / fact) * 100 : null,
      // DAY/NIGHT для сравнения (всегда, независимо от scope)
      factDay: sections.reduce((a, s) => a + s.factDay, 0),
      factNight: sections.reduce((a, s) => a + s.factNight, 0),
    };
  }

  // Доля выработки участка (output_share_pct) от факта цеха за scope.
  function shareOf(s, scope) {
    const t = totals(scope).fact;
    return t > 0 ? (factOf(s, scope) / t) * 100 : null;
  }

  // Статусные определения: цвет + текст + значок (значок задаёт компонент).
  const STATUS = {
    norm: { label: 'Норма',    key: 'norm' },
    warn: { label: 'Внимание', key: 'warn' },
    crit: { label: 'Критично', key: 'crit' },
  };

  // ── Историческая динамика по дням (для диапазонов 7/30/90/365).
  // Рабочие дни (без воскресений), значения в тоннах; off — сколько дней назад от 12.06.2026.
  const MONTHS_RU = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const history = (function buildHistory() {
    const end = new Date(2026, 5, 12); // 12.06.2026
    const out = [];
    let seed = 1337;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) & 0x7fffffff; return seed / 0x7fffffff; };
    for (let off = 364; off >= 0; off--) {
      const dt = new Date(end); dt.setDate(end.getDate() - off);
      const dow = dt.getDay();
      if (dow === 0) continue; // воскресенье — цех не работает
      const sat = dow === 6;   // суббота — только дневная смена
      const plan = sat ? 30.0 : 45.4;
      const trend = 0.9 + 0.055 * Math.sin((364 - off) / 47); // плавная сезонная волна
      let fulfill = trend + (rnd() - 0.5) * 0.13;
      fulfill = Math.max(0.68, Math.min(1.04, fulfill));
      const total = plan * fulfill;
      const dayShare = sat ? 1 : 0.605 + (rnd() - 0.5) * 0.05;
      const day = +(total * dayShare).toFixed(1);
      const night = +(total - day).toFixed(1);
      const dd = ('0' + dt.getDate()).slice(-2), mm = ('0' + (dt.getMonth() + 1)).slice(-2);
      const tot = Math.max(0, day) + Math.max(0, night);
      const prod = +(46 + rnd() * 7 + (fulfill - 0.9) * 14).toFixed(1);          // кг/ч·ч
      const defectPct = +(0.7 + rnd() * 1.7 + (1 - fulfill) * 2.2).toFixed(2);     // %
      const downtimeH = +Math.max(0, (3 + rnd() * 6 + (1 - fulfill) * 9)).toFixed(1); // ч
      const payrollPerTon = +(40 + rnd() * 9 + (1 - fulfill) * 17).toFixed(1); // тыс ₽/т
      const fulfillPct = plan > 0 ? +((tot / plan) * 100).toFixed(1) : 0;          // % плана
      out.push({ off, ds: dd + '.' + mm, dd: dt.getDate(), m: dt.getMonth(), dow, plan, day: Math.max(0, day), night: Math.max(0, night), prod, defectPct, downtimeH, payrollPerTon, fulfillPct });
    }
    return out;
  })();
  // Сшиваем хвост с курируемой 10-дневной динамикой (daily) для непрерывности.
  daily.forEach((d) => { const h = history.find((x) => x.ds === d.d && x.off < 16); if (h) { h.plan = d.plan; h.day = d.day; h.night = d.night; } });
  // Рабочие дни за последние N календарных дней (oldest→newest).
  function historyRange(days) { return history.filter((d) => d.off < days); }

  window.CP = {
    meta, roles, sections, daily, history, historyRange, MONTHS_RU, requests, openShifts, alerts,
    RR_TYPE, RR_STATUS, ST_LABEL, STATUS, PAY_RATE,
    nf, mass, unitLabel,
    factOf, planOf, mhOf, workersOf, dtOf, defectOf, reworkOf, payrollOf,
    sectionKpi, totals, shareOf,
  };
})();
