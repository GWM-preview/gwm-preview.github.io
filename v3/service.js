/*
 * GWM service schedules per model and engine.
 * Source: GWM "Service interval" package (service booklets and UAE / GCC maintenance tables).
 *
 * km / mo — service points: thousand km and months, up to about 100,000 km.
 * grid    — what the table marks at each service point: R replace, C clean, L lubricate, I inspect, "." nothing.
 *           "CR" repeats; "L:I" is L at the first point, then I repeats.
 * own     — items with their own distance / time limit, thousand km / months:
 *           I20/12 inspect every, C20 clean every, R80/48 replace every, F50/48 R100/48 first, then every,
 *           A R40 at the first service, then every, B48/24 inspect at 48 months, then every 24,
 *           S inspect and clean at every service, N150 no replacement within, or { en, ar } for the rest.
 */
(function () {
  var NAMES = {
    oil: ['Engine oil, oil filter & drain plug washer', 'زيت المحرك وفلتر الزيت وحلقة سدادة التصريف'],
    fuel: ['Fuel filter', 'فلتر الوقود'],
    spark: ['Spark plugs', 'شمعات الإشعال'],
    sparkL: ['Spark plugs (4B15L engine)', 'شمعات الإشعال (محرك 4B15L)'],
    sparkK: ['Spark plugs (4G15K engine)', 'شمعات الإشعال (محرك 4G15K)'],
    air: ['Engine air filter', 'فلتر هواء المحرك'],
    cabin: ['Cabin air filter', 'فلتر هواء المقصورة'],
    canister: ['Carbon canister filter', 'فلتر علبة الكربون'],
    coolant: ['Engine coolant', 'سائل تبريد المحرك'],
    coolant2: ['Intercooler & inverter coolant', 'سائل تبريد المبرد البيني والعاكس'],
    coolantE: ['Battery & electric drive coolant', 'سائل تبريد البطارية ونظام الدفع الكهربائي'],
    brakeF: ['Brake fluid', 'سائل المكابح'],
    steerF: ['Power steering fluid', 'سائل التوجيه المعزز'],
    gear: ['Transmission oil & filter', 'زيت ناقل الحركة والفلتر'],
    gearO: ['Transmission oil', 'زيت ناقل الحركة'],
    gearA: ['Transmission oil (automatic)', 'زيت ناقل الحركة (أوتوماتيكي)'],
    gearM: ['Transmission oil (manual)', 'زيت ناقل الحركة (يدوي)'],
    transfer: ['Transfer case oil (4WD)', 'زيت علبة النقل (دفع رباعي)'],
    diffR: ['Rear differential oil', 'زيت الترس التفاضلي الخلفي'],
    diffF: ['Front differential oil', 'زيت الترس التفاضلي الأمامي'],
    diff: ['Differential oil', 'زيت الترس التفاضلي'],
    torque: ['Torque manager lubricant', 'زيت وحدة إدارة العزم'],
    throttle: ['Throttle valve', 'صمام الخانق'],
    pipes: ['Intercooler interior & pipes', 'المبرد البيني من الداخل والأنابيب'],
    egr: ['EGR valve', 'صمام إعادة تدوير العادم'],
    pulleys: ['Tensioner, idler & belt pulleys', 'بكرات الشد والسيور'],
    belt: ['Generator & water pump belt', 'سير المولد ومضخة الماء'],
    beltFan: ['Generator & fan belt', 'سير المولد والمروحة'],
    beltBsg: ['BSG belt', 'سير مولد البدء'],
    beltRib: ['Ribbed belt', 'السير المضلع'],
    beltSteer: ['Power steering pump belt', 'سير مضخة التوجيه'],
    timing: ['Timing belt', 'سير التوقيت'],
    rotate: ['Tyre rotation', 'تدوير الإطارات'],
    rotate2: ['Tyre rotation (2WD)', 'تدوير الإطارات (دفع ثنائي)'],
    tyres: ['Tyre pressure & wear', 'ضغط الإطارات وتآكلها'],
    align: ['Wheel alignment', 'ضبط زوايا العجلات'],
    brakes: ['Disc brakes', 'المكابح القرصية'],
    parking: ['Parking brake', 'مكابح التوقف'],
    bolts: ['Key bolts & nuts', 'البراغي والصواميل الرئيسية'],
    ball: ['Ball joints & dust covers', 'المفاصل الكروية وأغطية الغبار'],
    rad: ['Radiator & coolant level', 'المشعاع ومستوى سائل التبريد'],
    radI: ['Radiator & intercooler', 'المشعاع والمبرد البيني'],
    radIL: ['Radiator, intercooler & coolant level', 'المشعاع والمبرد البيني ومستوى سائل التبريد'],
    radO: ['Radiator', 'المشعاع'],
    batt: ['12 V battery', 'بطارية 12 فولت'],
    roof: ['Sunroof', 'فتحة السقف'],
    drain: ['Sunroof drain pipes', 'أنابيب تصريف فتحة السقف'],
    leak: ['Leaks: oil, water, electrics, air', 'التسريبات: الزيت والماء والكهرباء والهواء'],
    lights: ['Lights', 'الأضواء'],
    doors: ['Door handles', 'مقابض الأبواب'],
    window: ['Rear sliding window', 'النافذة الخلفية المنزلقة'],
    seat: ['Seat self-learning', 'المعايرة الذاتية للمقاعد'],
    body: ['Vehicle body condition', 'حالة الهيكل'],
    hv: ['Drive battery, housing & connectors', 'بطارية الدفع وغلافها وموصلاتها'],
    ev: ['High-voltage system, electric drive & charging port', 'نظام الجهد العالي والدفع الكهربائي ومنفذ الشحن']
  };

  function points(first, stepKm, stepMo, n) {
    var km = [first[0]], mo = [first[1]];
    for (var i = 1; i < n; i++) { km.push(km[i - 1] + stepKm); mo.push(mo[i - 1] + stepMo); }
    return { km: km, mo: mo };
  }
  var P5 = points([5, 6], 10, 12, 11);        // 5, 15, 25 … 105
  var P10 = points([10, 12], 10, 12, 10);     // 10, 20 … 100
  var P75 = points([5, 6], 7.5, 6, 14);       // 5, 12.5, 20 … 102.5
  var P6 = points([5, 6], 6, 6, 17);          // 5, 11, 17 … 101
  var P5T = { km: [5].concat(P10.km), mo: [6].concat(P10.mo) }; // 5, 10, 20 … 100
  var P6D = { km: [5, 10, 16, 22, 28, 34, 40, 46, 52, 58, 64, 70, 76, 82, 88, 94, 100], mo: P6.mo };

  function mix() { return Object.assign.apply(null, [{}].concat([].slice.call(arguments))); }
  var CORE = { oil: 'R', tyres: 'I', brakes: 'I', bolts: 'I', batt: 'I' };
  var DUE4 = 'F50/48 R100/48', DUE3 = 'F50/36 R100/36';

  // Current UAE / GCC petrol tables (H6, H7, V7, Jolion Max)
  var GCC = mix(CORE, { cabin: 'C', rotate: 'IR', ball: 'I', radIL: 'I', roof: 'L:I', drain: 'I', leak: 'I', lights: 'I', doors: 'I' });
  var GCC_OWN = { spark: 'R70', air: 'C10/12 R20/24', cabin: 'S', canister: 'I40', coolant: 'I20/12 R80/48', brakeF: 'I20/12 R80/36', gear: 'R80/48', transfer: DUE4, diffR: DUE4, torque: 'R60', throttle: 'C20', belt: 'I20/24', body: 'B48/24' };

  // Service booklets, 7,500 km plan (Dargo, H6 3rd generation, H6 GT)
  var B75 = mix(CORE, { spark: '.....R', air: 'CR', cabin: 'CR', canister: '..C..R', throttle: '..C', pipes: '..C', rotate: '.:R', align: '.I', ball: '.I', radI: 'I', roof: 'L:I', drain: '.:I', leak: 'I', lights: 'I' });
  var B75_OWN = { coolant: 'R40/24', brakeF: 'R40/24', gear: 'R80/48', transfer: DUE3, diffR: DUE3, torque: 'R60', belt: 'R100' };

  // Tank 300 petrol and H9 share one booklet table
  var T300 = mix(CORE, { fuel: '.R', spark: '..R', air: 'C:R', cabin: 'CR', canister: '.:CRC', throttle: '..C', pipes: '..C', rotate: '.:R', align: '..I', ball: '..I', radI: 'I', drain: '.:I', leak: 'I', lights: 'I' });
  var T300_OWN = { coolant: 'R40/24', brakeF: 'R40/24', transfer: 'R50', diff: DUE3, belt: 'R100', body: 'B42/24' };

  // Tank 300 / 500 HEV
  var THEV = mix(CORE, { spark: '..R', air: 'IR', cabin: '.R', canister: '.C', throttle: '.C', pipes: '.I', rotate: 'R', align: 'I', ball: '.I', radI: 'I', hv: 'I', drain: 'I', leak: 'I', lights: 'I' });
  // The booklets print "450,000 km or 24 months" for repeat brake fluid changes (a misprint), so only the time limit is shown
  var THEV_OWN = { fuel: 'F12.5/12 R15/12', coolant: 'R60/48', coolantE: 'R80/48',
    brakeF: { en: 'First at 45,000 km or 3 years, then every 2 years', ar: 'أول مرة عند 45,000 كم أو 3 سنوات، ثم كل سنتين' }, gear: 'R60/36', transfer: 'R50', diff: DUE3, body: 'B48/24' };

  var T700 = mix(CORE, { cabin: 'C', rotate: 'IR', align: 'II:.', ball: 'I', rad: 'I', roof: 'LL:I', drain: 'I', doors: 'I', seat: 'I' });
  var T700_OWN = { spark: 'R70', air: 'C15/12 R30/24', cabin: 'S', canister: 'I40', coolant: 'I20/12 R80/48', brakeF: 'I20/12 R80/36', gear: 'R80/48',
    transfer: { en: 'Replace every 100,000 km, or 50,000 km with heavy loads or off-road use', ar: 'استبدال كل 100,000 كم، أو 50,000 كم مع الأحمال الثقيلة أو القيادة على الطرق الوعرة' },
    diffF: DUE4, diffR: DUE4, throttle: 'C20', beltRib: 'I20/24 R150', body: 'B48/24' };

  var POER = mix(CORE, { air: 'CR', cabin: 'CR', coolant: 'IIIR', brakeF: 'IIIR', steerF: 'IIIR', align: '.I', ball: '.I', parking: 'I', radI: 'I', leak: 'I', lights: 'I' });
  var POER_OWN = { gearA: 'N150', transfer: { en: 'Replace at 50,000 km, then every 150,000 km', ar: 'استبدال عند 50,000 كم، ثم كل 150,000 كم' }, belt: 'R100', beltSteer: 'R100' };

  var WINGLE = mix(CORE, { cabin: 'C', ball: 'I', radIL: 'I', drain: 'I', doors: 'I' });
  var WINGLE_OWN = { cabin: 'S', coolant: 'I20/12 R80/48', brakeF: 'I20/12 R80/36', steerF: 'R20/24', transfer: 'F80 R100', diffR: DUE4, throttle: 'C20', body: 'B48/24' };

  function V(id, en, ar, p, grid, own) { return { id: id, en: en, ar: ar, km: p.km, mo: p.mo, grid: grid, own: own }; }
  var petrol = ['Petrol', 'بنزين'], hev = ['Hybrid (HEV)', 'هجين (HEV)'], phev = ['Plug-in hybrid (PHEV)', 'هجين قابل للشحن (PHEV)'], diesel = ['Diesel', 'ديزل'];

  // Keys are the model names used on the Owners pages. Wingle 5, WEY V9X and Ora 5 are not in the package.
  var MODELS = {
    'Jolion': [V('ice', petrol[0], petrol[1], P5,
      mix(CORE, { spark: '..R', air: 'CR', cabin: 'CR', canister: '..C..R', throttle: '..C', pipes: '..C', rotate: '.R', align: '.I', ball: '.I', radI: 'I', roof: 'L:I', drain: '.:I', leak: 'I', lights: 'I' }),
      { coolant: 'R40/24', brakeF: 'R40/24', gearA: 'R80/48', gearM: 'A R50/24', belt: 'R100' })],
    'Jolion Max': [V('ice', petrol[0], petrol[1], P5, GCC, mix({ sparkL: 'R50', sparkK: 'R20' }, GCC_OWN, { spark: null, transfer: DUE3 }))],
    'H6': [
      V('ice', 'Petrol (4N20A)', 'بنزين (4N20A)', P5, GCC, GCC_OWN),
      V('gen3', 'Petrol (3rd generation)', 'بنزين (الجيل الثالث)', P75, B75, B75_OWN),
      V('hev', hev[0], hev[1], P10,
        mix(CORE, { spark: '..R', air: 'R', cabin: 'CR', throttle: '.C', pipes: '.C', rotate: 'R', align: 'I', ball: 'I', radI: 'I', hv: 'I', roof: 'L:I', leak: 'I', lights: 'I', body: 'I' }),
        { coolant: 'R40/24', coolantE: 'R80/48', brakeF: 'R40/24', gearO: 'R60/36', belt: 'R100' })],
    'H6 GT': [V('ice', petrol[0], petrol[1], P75, B75, B75_OWN)],
    'H7': [V('ice', petrol[0], petrol[1], P5T, mix(GCC, { rotate: 'I:IR', roof: 'LL:I' }), mix(GCC_OWN, { transfer: DUE3, diffR: 'R50/36' }))],
    'H9': [V('ice', petrol[0], petrol[1], P5, T300, T300_OWN)],
    'V7': [
      V('ice', petrol[0], petrol[1], P5T, GCC, GCC_OWN),
      V('phev', phev[0], phev[1], P10,
        mix(CORE, { cabin: 'C', rotate2: 'IR', ball: 'I', rad: 'I', hv: 'I', ev: 'I', roof: 'LL:I', drain: 'I', leak: 'I', lights: 'I', doors: 'I' }),
        { spark: 'R50', air: 'C10/12 R20/24', cabin: 'S', canister: 'R40', coolant: 'I20/12 R80/48', coolantE: 'I20/12 R100/60', brakeF: 'I20/12 R80/36', gearO: 'R80/48',
          diffR: { en: 'Maintenance-free; every 50,000 km in harsh conditions', ar: 'لا يحتاج إلى صيانة؛ كل 50,000 كم في الظروف القاسية' }, throttle: 'C20', body: 'B48/24' })],
    'Dargo': [V('ice', petrol[0], petrol[1], P75, mix(B75, { rotate: '.R', drain: 'I' }), B75_OWN)],
    'Tank 300': [V('ice', petrol[0], petrol[1], P5, T300, T300_OWN), V('hev', hev[0], hev[1], P10, mix(THEV, { parking: 'I' }), mix(THEV_OWN, { belt: 'R100' }))],
    'Tank 500': [
      V('ice', petrol[0], petrol[1], P5,
        mix(CORE, { air: 'C:R', cabin: 'C:R', canister: '..C.R.C.R.C', throttle: '.C', rotate: '.:R', align: '.I', ball: '.I', coolant: 'I', coolant2: 'I', radO: 'I', roof: 'LL:I', drain: '.:I', doors: 'I' }),
        { spark: 'R50/36', coolant: 'R40/24', coolant2: 'R80/48', brakeF: 'R40/24', gear: 'R60/36', transfer: 'R50', diff: DUE3, belt: 'R100', body: 'B54/24' }),
      V('hev', hev[0], hev[1], P10, THEV, THEV_OWN)],
    'Tank 700': [
      V('ice', petrol[0], petrol[1], P5, T700, mix(T700_OWN, { beltBsg: 'I20/24 R150' })),
      V('phev', phev[0], phev[1], P5, mix(T700, { hv: 'I', ev: 'I' }), mix(T700_OWN, { coolantE: 'I20/12 R100/60' }))],
    'Poer': [
      V('diesel', diesel[0], diesel[1], P6D, mix(POER, { fuel: 'IR', pulleys: '...I', egr: '..C', pipes: '..C', gearM: 'RIIIII', rotate: '.R' }), mix(POER_OWN, { timing: 'R80' })),
      V('ice', petrol[0], petrol[1], P5, mix(POER, { fuel: '.R', spark: '..R', throttle: '..C', pipes: '..C', canister: '..C..R', gearM: 'RIIII', rotate: '.:R' }), POER_OWN)],
    'Wingle 7': [
      V('diesel', diesel[0], diesel[1], P6, mix(WINGLE, { gearM: 'R:.', pulleys: '..I', egr: '.C...C:.', rotate: 'IIR', roof: 'LL:I', window: 'I' }),
        mix({ fuel: 'R12' }, WINGLE_OWN, { air: { en: 'Clean at every service, replace every 12,000 km', ar: 'تنظيف في كل صيانة، واستبدال كل 12,000 كم' }, diffF: DUE4, gearM: 'A R40', timing: 'I20 R80', beltFan: 'I20/24 R100',
          egr: { en: 'Clean at 11,000 and 35,000 km, then every 20,000 km or 2 years', ar: 'تنظيف عند 11,000 و35,000 كم، ثم كل 20,000 كم أو سنتين' } })),
      V('ice', petrol[0], petrol[1], P6, mix(WINGLE, { gearM: 'R:.', rotate: 'I:IR', roof: 'L:I', leak: 'I', lights: 'I' }),
        mix({ spark: 'R70', air: 'C10/12 R20/24', canister: 'I40' }, WINGLE_OWN, { gearM: 'A R20', belt: 'I20/24' }))]
  };

  // ---- reading helpers
  function markAt(pat, i) {
    var p = pat.split(':');
    if (p.length === 1) return pat[i % pat.length];
    return i < p[0].length ? p[0][i] : p[1][(i - p[0].length) % p[1].length];
  }
  function km(n) { return (n * 1000).toLocaleString('en-US'); }
  function time(m, ar) {
    var y = m / 12, whole = m % 12 === 0;
    if (ar) return !whole ? m + (m < 11 ? ' أشهر' : ' شهراً') : y === 1 ? '12 شهراً' : y === 2 ? 'سنتين' : y + ' سنوات';
    return !whole ? m + ' months' : y === 1 ? '12 months' : y + ' years';
  }
  function limit(s, ar) {
    var p = s.split('/');
    return km(+p[0]) + (ar ? ' كم' : ' km') + (p[1] ? (ar ? ' أو ' : ' or ') + time(+p[1], ar) : '');
  }
  function ownText(spec, ar) {
    if (typeof spec === 'object') return ar ? spec.ar : spec.en;
    if (spec === 'S') return ar ? 'فحص وتنظيف في كل صيانة، واستبدال عند الحاجة' : 'Inspect and clean at every service, replace if necessary';
    var t = spec.split(' '), k = t[0][0], v = t[0].slice(1), last = t[t.length - 1].slice(1);
    if (k === 'N') return ar ? 'لا حاجة للاستبدال خلال ' + limit(v, 1) : 'No replacement needed within ' + limit(v);
    if (k === 'B') { var b = v.split('/'); return ar ? 'فحص عند ' + time(+b[0], 1) + '، ثم كل ' + time(+b[1], 1) : 'Inspect at ' + time(+b[0]) + ', then every ' + time(+b[1]); }
    if (k === 'F') return ar ? 'استبدال عند ' + limit(v, 1) + '، ثم كل ' + limit(last, 1) : 'Replace at ' + limit(v) + ', then every ' + limit(last);
    if (k === 'A') return ar ? 'استبدال في الصيانة الأولى، ثم كل ' + limit(last, 1) : 'Replace at the first service, then every ' + limit(last);
    var W = ar ? { I: 'فحص', C: 'تنظيف', R: 'استبدال' } : { I: 'inspect', C: 'clean', R: 'replace' };
    var out = t.map(function (x) { return W[x[0]] + (ar ? ' كل ' : ' every ') + limit(x.slice(1), ar); }).join(ar ? '، ' : ', ');
    if (t.length === 1 && k === 'I') out += ar ? '، واستبدال عند الحاجة' : ', replace if necessary';
    return out[0].toUpperCase() + out.slice(1);
  }
  // Interval wording for parts that the table replaces at set service points
  function gridText(v, pat, ar) {
    var at = []; for (var i = 0; i < v.km.length; i++) if (markAt(pat, i) === 'R') at.push(i);
    if (!at.length) return null;
    if (at.length === v.km.length) return ar ? 'استبدال في كل صيانة' : 'Replace at every service';
    if (at.length === v.km.length - at[0]) return ar ? 'استبدال في كل صيانة من ' + km(v.km[at[0]]) + ' كم' : 'Replace at every service from ' + km(v.km[at[0]]) + ' km';
    if (at[1] - at[0] === 2 && at.length > 3) return ar ? 'استبدال كل ثاني صيانة، من ' + km(v.km[at[0]]) + ' كم' : 'Replace at every second service, from ' + km(v.km[at[0]]) + ' km';
    var list = at.map(function (i) { return km(v.km[i]); }), end = list.pop();
    return (ar ? 'استبدال عند ' : 'Replace at ') + (list.length ? list.join(ar ? '، ' : ', ') + (ar ? ' و' : ' and ') : '') + end + (ar ? ' كم' : ' km');
  }

  var ORDER = Object.keys(NAMES), KIND = 'RCLI';
  window.GWM_SERVICE = {
    of: function (model) { return MODELS[model] || []; },
    // work at one service point: replacements first, inspections last
    tasks: function (v, i) {
      return ORDER.filter(function (k) { return v.grid[k] && markAt(v.grid[k], i) !== '.'; })
        .map(function (k) { return { id: k, en: NAMES[k][0], ar: NAMES[k][1], kind: markAt(v.grid[k], i) }; })
        .sort(function (a, b) { return KIND.indexOf(a.kind) - KIND.indexOf(b.kind); });
    },
    // interval of every replaceable part and fluid
    intervals: function (v) {
      return ORDER.map(function (k) {
        var own = v.own[k], g = v.grid[k] && k.indexOf('rotate') < 0 ? v.grid[k] : null;
        var en = own ? ownText(own) : g && gridText(v, g), ar = own ? ownText(own, 1) : g && gridText(v, g, 1);
        return en ? { id: k, en: NAMES[k][0], ar: NAMES[k][1], ien: en, iar: ar } : null;
      }).filter(Boolean);
    },
    // "First service at 5,000 km or 6 months, then every 10,000 km or 12 months."
    summary: function (v) {
      var a = v.km, m = v.mo, step = function (i) { return (a[i] - a[i - 1]) + '/' + (m[i] - m[i - 1]); };
      var one = limit(a[0] + '/' + m[0]), oneAr = limit(a[0] + '/' + m[0], 1), rest = step(2);
      if (a[0] + '/' + m[0] === rest) return { en: 'Every ' + one + ', whichever comes first.', ar: 'كل ' + oneAr + '، أيهما أقرب.' };
      if (step(1) !== rest) return { en: 'First service at ' + one + ', second at ' + limit(a[1] + '/' + m[1]) + ', then every ' + limit(rest) + ', whichever comes first.',
        ar: 'الصيانة الأولى عند ' + oneAr + '، والثانية عند ' + limit(a[1] + '/' + m[1], 1) + '، ثم كل ' + limit(rest, 1) + '، أيهما أقرب.' };
      return { en: 'First service at ' + one + ', then every ' + limit(rest) + ', whichever comes first.', ar: 'الصيانة الأولى عند ' + oneAr + '، ثم كل ' + limit(rest, 1) + '، أيهما أقرب.' };
    }
  };
})();
