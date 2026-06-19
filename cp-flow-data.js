// Цех.Пульс — данные для прототипа: сменные отчёты, простои, события качества,
// ревизии. Дополняет window.CP (загружать после cp-data.js).
(function () {
  const CP = window.CP;

  CP.downtimeReasons = [
    'Нет СОЖ', 'Поломка ЧПУ', 'Замена сопла/расходника', 'Нет заготовки',
    'Ожидание крана', 'Наладка / переналадка', 'Нет оператора', 'Отключение питания',
  ];
  CP.qualityReasons = ['Геометрия реза', 'Прожог кромки', 'Несоответствие чертежу', 'Дефект сварного шва', 'Коробление', 'Поводка металла'];
  CP.QE_TYPE = { DEFECT: 'Брак', REWORK: 'Переделка', SCRAP: 'Утиль', RETURN: 'Возврат' };
  CP.QE_STATUS = { OPEN: 'Открыто', RESOLVED: 'Решено' };

  const HH = (t) => t; // наивное локальное время (ТЗ §6)

  // Детали по конкретным сменам (накладываются поверх сгенерированных).
  const detail = {
    'У-1.4|DAY': {
      status: 'SUBMITTED',
      comment: 'Заменили сопло (брак геометрии). Ночная смена не выйдет — нет оператора и СОЖ.',
      downtimes: [{ reason: 'Замена сопла/расходника', fromT: '09:10', toT: '09:24', min: 14, lossRub: 4200 }],
      quality: [{ type: 'DEFECT', qtyKg: 60, section: 'У-1.4', reason: 'Геометрия реза', status: 'OPEN' }],
    },
    'У-1.4|NIGHT': {
      status: 'DRAFT', notRun: true,
      comment: 'Смена не велась: нет оператора, нет СОЖ. Требуется заявка на ремонт привода.',
      downtimes: [{ reason: 'Нет СОЖ', fromT: '20:00', toT: '23:12', min: 192, lossRub: 38000 }],
      quality: [],
    },
    'У-2.2|DAY': {
      status: 'APPROVED',
      comment: 'Повышенный брак по кромке. Передано в ОТК на разбор.',
      downtimes: [{ reason: 'Поломка ЧПУ', fromT: '13:40', toT: '15:04', min: 84, lossRub: 12500 }],
      quality: [{ type: 'DEFECT', qtyKg: 95, section: 'У-2.2', reason: 'Прожог кромки', status: 'OPEN' }],
    },
    'У-2.2|NIGHT': {
      status: 'DRAFT', forceNight: true, notRun: true,
      comment: 'Черновик: ночная смена в работе, факт не внесён.',
      downtimes: [], quality: [],
    },
    'У-3.1|DAY': {
      status: 'SUBMITTED',
      comment: 'Переделка по шву на партии Б-204. Ждём решения мастера.',
      downtimes: [{ reason: 'Ожидание крана', fromT: '11:20', toT: '11:44', min: 24, lossRub: 3100 }],
      quality: [{ type: 'REWORK', qtyKg: 110, section: 'У-3.1', reason: 'Дефект сварного шва', status: 'OPEN' }],
    },
    'У-1.1|DAY': {
      status: 'APPROVED',
      comment: 'Смена закрыта без замечаний.',
      revisions: [{ no: 1, by: 'Лопухин А. Р.', at: '12.06 20:10', reason: 'Первичная подача' }],
    },
  };

  const reports = [];
  let qid = 1, did = 1;
  CP.sections.forEach((s) => {
    ['DAY', 'NIGHT'].forEach((shift) => {
      const key = s.code + '|' + shift;
      const d = detail[key] || {};
      const plan = CP.planOf(s, shift);
      const fact = CP.factOf(s, shift);
      const hasNight = s.planNight > 0 || s.factNight > 0;
      if (shift === 'NIGHT' && !hasNight && !d.forceNight) return;
      const notRun = d.notRun || (shift === 'NIGHT' && fact === 0 && plan === 0);
      const mh = CP.mhOf(s, shift);
      const defect = Math.round(CP.defectOf(s, shift));
      const rework = Math.round(CP.reworkOf(s, shift));
      const actual = notRun ? null : Math.round(fact);
      const dts = (d.downtimes || []).map((x) => ({ id: 'D' + did++, ...x }));
      const qes = (d.quality || []).map((x) => ({ id: 'Q' + qid++, ...x }));
      const status = d.status || 'APPROVED';
      reports.push({
        id: s.code + '-' + shift + '-1206',
        section: s.code, type: s.type, resp: s.resp, shift, date: '12.06.2026', dateShort: '12.06',
        status, revisionNo: 1, isCurrent: true,
        planKg: plan || null,
        actualKg: actual,
        acceptedKg: actual == null ? null : Math.max(0, actual - defect),
        defectKg: notRun ? null : defect,
        reworkKg: notRun ? null : rework,
        workers: notRun ? null : CP.workersOf(s, shift),
        manMinutes: notRun ? null : mh * 60,
        payroll: notRun ? null : Math.round(mh * CP.PAY_RATE),
        wipEndKg: shift === 'DAY' ? Math.round(s.remainT * 1000) : null,
        downtimeMin: dts.reduce((a, x) => a + x.min, 0),
        comment: d.comment || (status === 'APPROVED' ? 'Смена закрыта.' : ''),
        downtimes: dts,
        quality: qes,
        revisions: d.revisions || [{ no: 1, by: s.resp, at: '12.06 ' + (shift === 'DAY' ? '20:05' : '08:05'), reason: 'Первичная подача' }],
        statusKind: s.status, // для подсветки проблемных
      });
    });
  });

  // Один отчёт за прошлую дату (для «незакрытых дольше 12 ч»).
  reports.push({
    id: 'У-5.1-NIGHT-1106', section: 'У-5.1', type: 'Комплектация', resp: 'Лебедев М. О.',
    shift: 'NIGHT', date: '11.06.2026', dateShort: '11.06', status: 'SUBMITTED', revisionNo: 1, isCurrent: true,
    planKg: 1800, actualKg: 1690, acceptedKg: 1682, defectKg: 8, reworkKg: 0, workers: 4, manMinutes: 44 * 60,
    payroll: Math.round(44 * CP.PAY_RATE), wipEndKg: 0, downtimeMin: 0,
    comment: 'Ожидает утверждения мастером более 12 ч.', downtimes: [], quality: [],
    revisions: [{ no: 1, by: 'Лебедев М. О.', at: '12.06 08:02', reason: 'Первичная подача' }], statusKind: 'norm',
  });

  CP.shiftReports = reports;

  // Право по роли (упрощённая матрица из гайда §3).
  const RBAC = {
    employee: ['analytics.view'],
    master: ['analytics.view', 'report.create', 'report.submit', 'quality.input', 'downtime.manage', 'request.manage'],
    shop_manager: ['analytics.view', 'report.create', 'report.submit', 'report.approve', 'report.correct', 'quality.input', 'downtime.manage', 'request.manage', 'import.run', 'ai.use'],
    quality_controller: ['analytics.view', 'quality.input', 'quality.approve'],
    economist: ['analytics.view', 'payroll.view', 'ai.use'],
    director: ['analytics.view', 'ai.use'],
    administrator: ['analytics.view', 'import.run', 'reference.manage', 'user.manage'],
  };
  CP.can = (role, perm) => (RBAC[role] || []).includes(perm);
  CP.RBAC = RBAC;

  // Месячная аналитика (план/факт по дням мая — для экрана Аналитика).
  CP.monthly = (function () {
    const days = [];
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let i = 1; i <= 30; i++) {
      const weekend = (i % 7 === 6 || i % 7 === 0);
      const plan = weekend ? 30 : 45.4;
      const fact = weekend ? +(14 + rnd() * 4).toFixed(1) : +(38 + rnd() * 8).toFixed(1);
      days.push({ day: i, plan, fact, day_: +(fact * 0.6).toFixed(1), night: +(fact * 0.4).toFixed(1) });
    }
    return { year: 2026, month: 6, monthLabel: 'Июнь 2026', days };
  })();
})();
