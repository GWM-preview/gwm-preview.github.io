/* Compare page: versions and rows. Values are read from the brochure tables of model-content.js, so a figure is written once.
   A row lists, per model, where its value is in the brochure:
     'Row name'            value of that row
     ['Row A', 'Row B']    standard only when every listed row is standard
     function (g, i, m)    text built from the brochure rows (g = value of a row, i = version, m = model content)
     [[a, b, c]]           V7 only: rows its brochure does not have, from "V7 Specs.xlsx"
   1 = standard, 0 = not available, 2 = optional, [en, ar] = text. A model without a source shows "to be confirmed". */
(function () {
  var C = window.GWM_CONTENT || {};

  // ---------- Versions: one car per brochure column ----------
  var CARS = [
    ['v7', 'haval', 'V7', ['v7-high-2wd', 'v7-top-4wd', 'v7-top-phev'], [['Medium · 2.0T 2WD', 'Medium · ‏2.0T دفع ثنائي'], ['High · 2.0T 4WD', 'High · ‏2.0T دفع رباعي'], ['1.5T PHEV · Hi4 4WD', '1.5T PHEV · ‏Hi4 دفع رباعي']]],
    ['jolion', 'haval', 'Jolion'], ['jolion-max', 'haval', 'Jolion Max'], ['h6', 'haval', 'H6'], ['h9', 'haval', 'H9'],
    ['tank300', 'tank', 'Tank 300'], ['tank500', 'tank', 'Tank 500'],
    ['tank700', 'tank', 'Tank 700', null, [['3.0T V6 · Petrol', '3.0T V6 · بنزين']]],
    ['poer', 'poer', 'Poer', null, [['Standard · 2.0T 2WD', 'Standard · ‏2.0T دفع ثنائي'], ['Deluxe · 2.0T 2WD', 'Deluxe · ‏2.0T دفع ثنائي'], ['Standard · 2.0T 4WD', 'Standard · ‏2.0T دفع رباعي'], ['Deluxe · 2.0T 4WD', 'Deluxe · ‏2.0T دفع رباعي'], ['Standard · 2.4T diesel 4WD', 'Standard · ‏2.4T ديزل دفع رباعي'], ['Deluxe · 2.4T diesel 4WD', 'Deluxe · ‏2.4T ديزل دفع رباعي']]]
  ];
  var PT = { ice: ['Petrol', 'بنزين'], diesel: ['Diesel', 'ديزل'], hev: ['Hybrid (HEV)', 'هجين (HEV)'], phev: ['Plug-in hybrid (PHEV)', 'هجين قابل للشحن (PHEV)'], bev: ['Electric (BEV)', 'كهربائية (BEV)'] };
  var SHORT = { ice: ['Petrol', 'بنزين'], diesel: ['Diesel', 'ديزل'], hev: ['HEV', 'HEV'] };
  var kind = function (m, i) { var e = m.specs.versions[i].e; return e === 'petrol' ? 'ice' : e; };

  function versions() {
    var out = [];
    CARS.forEach(function (c) {
      var m = C[c[0]]; if (!m) return;
      m.specs.versions.forEach(function (v, i) {
        var t = c[4] ? c[4][i] : [v.b + ' · ' + SHORT[kind(m, i)][0], v.b + ' · ' + SHORT[kind(m, i)][1]];
        out.push({ id: c[3] ? c[3][i] : c[0] + '-' + (i + 1), bid: c[1], name: c[2], trimEn: t[0], trimAr: t[1], pic: c[0], spec: { model: c[0], i: i } });
      });
    });
    return out;
  }

  // ---------- Texts ----------
  var T = function (en, ar) { return [en, ar || en]; };
  var MM = function (n) { return T(n.replace(/,/g, '').replace(/^(\d)(\d{3})$/, '$1,$2') + ' mm', n.replace(/,/g, '').replace(/^(\d)(\d{3})$/, '$1,$2') + ' مم'); };
  var mm = function (v) { if (v === undefined) return v; var a = String(v[0]).replace(/ mm/g, '').split(' / ').map(MM); return T(a.map(function (x) { return x[0]; }).join(' / '), a.map(function (x) { return x[1]; }).join(' / ')); };
  var row = function (name) { return function (g) { return mm(g(name)); }; };
  // figures of the page header: the same for every version with that engine
  var eng = function (m, i) { return m.engines[m.specs.versions[i].e]; };
  var power = function (g, i, m) { var p = eng(m, i).power, c = /combined/.test(p[1]); return T(p[0] + ' hp' + (c ? ' combined' : ''), p[0] + ' حصان' + (c ? ' (إجمالي)' : '')); };
  var torque = function (g, i, m) { var p = eng(m, i).torque, c = /combined/.test(p[1]); return T(p[0] + ' N·m' + (c ? ' combined' : ''), p[0] + ' نيوتن·م' + (c ? ' (إجمالي)' : '')); };
  var side = function (key) { return function (g, i, m) { var s = m.exterior.views[0][key]; return s && mm([s[1]]); }; };
  var front = function (g, i, m) { return mm([m.exterior.views[1].w[1]]); };
  var fig = function (name) { return function (g, i, m) { var f = m.exterior.figs.filter(function (x) { return x[0][0] === name; })[0]; return f && mm([f[1]]); }; };
  var part = function (name, n) { return function (g) { var v = g(name); return v && mm([v[0].replace(' mm', '').split(' × ')[n]]); }; };
  // text shown when the row is standard ("std") and, if given, when it is optional or not available
  var when = function (name, std, opt, no) { return function (g) { var v = g(name); return v === 1 ? std : v === 2 ? (opt || 2) : v === 0 ? (no === undefined ? 0 : no) : v; }; };
  var is = function (v) { return function () { return v; }; };
  // a row filled with a text means the equipment is there
  var has = function (name) { return function (g) { return g(name) === undefined ? undefined : 1; }; };
  var U = undefined;

  var W2 = T('2WD', 'ثنائي'), W4 = T('4WD', 'رباعي'), FWD = T('FWD', 'أمامي'), W24 = T('2WD / 4WD', 'ثنائي / رباعي');
  var LED = T('LED'), FIX = T('Fixed', 'ثابتة'), PAN = T('Panoramic', 'بانورامية'), PANO = T('Panoramic, optional', 'بانورامية، اختيارية');
  var P4 = T('4-way power', 'كهربائي 4 اتجاهات'), P6 = T('6-way power', 'كهربائي 6 اتجاهات'), P8 = T('8-way power', 'كهربائي 8 اتجاهات'), M4 = T('4-way manual', 'يدوي 4 اتجاهات'), M6 = T('6-way manual', 'يدوي 6 اتجاهات'), P2 = T('2-way power', 'كهربائي باتجاهين');
  var LEA = T('Leather', 'جلد'), MIC = T('Microfibre leather', 'جلد مايكروفايبر'), NAP = T('Nappa leather', 'جلد نابا'), PU = T('PU'), FAB = T('Fabric', 'قماش'), GEN = T('Genuine leather', 'جلد طبيعي'), LTT = T('Leatherette', 'جلد صناعي');
  var A3 = T('Front, side and curtain', 'أمامية وجانبية وستائرية'), A2 = T('Front and side', 'أمامية وجانبية');
  var ACC = T('Adaptive', 'تكيّفي'), CC = T('Standard', 'عادي');
  var REAR = T('Rear', 'خلفي'), FR = T('Front and rear', 'أمامي وخلفي');
  var W50 = T('50 W', '50 واط'), DZ = 1;
  var inch = function (n) { return T(n + '"', n + ' بوصة'); };
  var spk = function (n) { return T(n + ' speakers', n < 11 ? n + ' سماعات' : n + ' سماعة'); };
  var ANG = function (g) { var v = g('Approach / departure angles'); return v && T(v[0]); };

  // ---------- Rows ----------
  var SECTIONS = [
    { id: 'overview', en: 'Overview', ar: 'نظرة عامة', rows: [
      ['Powertrain', 'نظام الدفع', '*'],
      ['Engine', 'المحرك', { v7: [[T('2.0T (4N20A)'), T('2.0T (4N20A)'), T('1.5T (4B15M) + e-motor', '1.5T (4B15M) + محرك كهربائي')]],
        'jolion': is(T('1.5L turbo', '1.5 لتر تيربو')), 'jolion-max': is(T('1.5L turbo', '1.5 لتر تيربو')),
        h6: function (g) { return g('4B15D+HEV+DHT-1+2WD') === 1 ? T('1.5T (4B15D) + e-motor', '1.5T (4B15D) + محرك كهربائي') : T('2.0T (4N20A)'); },
        h9: function (g, i) { return i ? T('Diesel (4D24)', 'ديزل (4D24)') : T('2.0L turbo', '2.0 لتر تيربو'); },
        tank300: function (g, i) { return i > 1 ? T('2.0L turbo + e-motor', '2.0 لتر تيربو + محرك كهربائي') : T('2.0L turbo', '2.0 لتر تيربو'); },
        tank500: function (g, i) { return i > 1 ? T('2.0L turbo + e-motor', '2.0 لتر تيربو + محرك كهربائي') : T('3.0L twin-turbo V6', '3.0 لتر V6 بشاحنين توربينيين'); },
        tank700: is(T('3.0T V6 (E30Z)')), poer: function (g, i) { return i > 3 ? T('2.4T diesel', '2.4T ديزل') : T('2.0T'); } }],
      ['Maximum power', 'القوة القصوى', { '*': power }],
      ['Maximum torque', 'عزم الدوران الأقصى', { '*': torque }],
      ['Transmission', 'ناقل الحركة', { v7: [[T('9-speed DCT', 'DCT بـ9 سرعات'), T('9-speed DCT', 'DCT بـ9 سرعات'), T('3-speed DHT', 'DHT بـ3 سرعات')]],
        'jolion': is(T('7-speed DCT', 'DCT بـ7 سرعات')), 'jolion-max': is(T('7-speed DCT', 'DCT بـ7 سرعات')),
        h6: function (g) { return g('4B15D+HEV+DHT-1+2WD') === 1 ? T('DHT-1') : T('9-speed DCT', 'DCT بـ9 سرعات'); },
        h9: function (g, i) { return i ? T('9-speed automatic', 'أوتوماتيكي بـ9 سرعات') : T('8-speed automatic (ZF)', 'أوتوماتيكي بـ8 سرعات (ZF)'); },
        tank300: 'Transmission', tank500: 'Transmission', tank700: 'Transmission', poer: 'Transmission' }],
      ['Drive', 'الدفع', { v7: [[W2, W4, T('Hi4 4WD', 'Hi4 رباعي')]], 'jolion': is(W2), 'jolion-max': is(FWD), h6: function (g, i) { return i > 1 ? W2 : W24; }, h9: is(W4), tank300: is(W4), tank500: is(W4), tank700: is(W4), poer: function (g, i) { return i < 2 ? W2 : W4; } }],
      ['Battery capacity', 'سعة البطارية', { v7: 'Battery capacity', h6: 'Battery capacity' }],
      ['Wheels & tyres', 'العجلات والإطارات', { v7: [[T('18" · 265/60 R18'), T('19" · 255/60 R19'), T('19" · 255/60 R19')]],
        'jolion': 'Tyre size', 'jolion-max': is(T('225/60 R18 · 225/55 R19 opt.', '225/60 R18 · ‏225/55 R19 اختياري')), h6: function (g, i) { return i > 1 ? T('235/55 R19 run-flat', '235/55 R19 مقاومة للانثقاب') : T('225/55 R19'); },
        h9: 'Tyre size', tank700: is(T('20" · 275/60 R20')), poer: is(T('18" · 265/60 R18')) }],
      ['Fuel economy', 'كفاءة استهلاك الوقود', { 'jolion': is(T('13.7 km/L', '13.7 كم/لتر')), 'jolion-max': is(T('18.1 km/L', '18.1 كم/لتر')) }],
      ['Emissions', 'الانبعاثات', { v7: [[T('Euro 5 / Euro 6b', 'يورو 5 / يورو 6b'), T('Euro 5 / Euro 6b', 'يورو 5 / يورو 6b'), T('Euro 5 / Euro 6b', 'يورو 5 / يورو 6b')]], h6: is(T('Euro 6c', 'يورو 6c')), h9: function (g, i) { return i ? T('Euro 4', 'يورو 4') : T('Euro 5', 'يورو 5'); } }],
      ['Driving modes', 'أوضاع القيادة', { v7: [[T('5 modes', '5 أوضاع'), T('9 modes', '9 أوضاع'), T('9 modes', '9 أوضاع')]],
        'jolion': when('Driving modes: Standard, Economy, Sport, Snow', T('4 modes', '4 أوضاع')), 'jolion-max': when('Driving modes (Standard, Economy, Sport, Snow)', T('4 modes', '4 أوضاع')),
        h6: function (g, i) { return i > 1 ? T('4 modes', '4 أوضاع') : T('4 modes (2WD) / 6 modes (4WD)', '4 أوضاع (ثنائي) / 6 أوضاع (رباعي)'); },
        h9: is(T('7 modes', '7 أوضاع')), tank300: 'Multi-terrain driving modes', tank500: 'Intelligent all-terrain + Expert mode', tank700: is(T('11 modes', '11 وضعاً')), poer: 'Selectable Driving Mode' }]
    ] },
    { id: 'size', en: 'Dimensions & capacity', ar: 'الأبعاد والسعة', rows: [
      ['Length', 'الطول', { v7: row('Length'), jolion: row('Length (mm)'), 'jolion-max': part('Length × width × height', 0), h6: part('Body dimensions (L × W × H, mm)', 0), h9: row('Length'), tank300: row('Length (mm)'), tank500: row('Length (mm)'), tank700: part('L × W × H', 0), poer: side('w') }],
      ['Width', 'العرض', { v7: row('Width'), jolion: row('Width (mm)'), 'jolion-max': part('Length × width × height', 1), h6: part('Body dimensions (L × W × H, mm)', 1), h9: row('Width'), tank300: row('Width (mm)'), tank500: row('Width (mm)'), tank700: part('L × W × H', 1), poer: front }],
      ['Height', 'الارتفاع', { v7: row('Height'), jolion: row('Height (mm)'), 'jolion-max': part('Length × width × height', 2), h6: part('Body dimensions (L × W × H, mm)', 2), h9: row('Height'), tank300: row('Height (mm)'), tank500: row('Height (mm)'), tank700: part('L × W × H', 2), poer: side('h') }],
      ['Wheelbase', 'قاعدة العجلات', { v7: row('Wheelbase'), jolion: side('wb'), 'jolion-max': row('Wheelbase'), h6: row('Wheelbase (mm)'), h9: row('Wheelbase'), tank300: row('Wheelbase (mm)'), tank500: row('Wheelbase (mm)'), tank700: side('wb'), poer: side('wb') }],
      ['Ground clearance', 'الخلوص الأرضي', { v7: row('Unladen ground clearance'), jolion: fig('Minimum ground clearance'), h9: row('Ground clearance'), tank300: row('Ground clearance (mm)'), tank500: row('Ground clearance (mm)'), tank700: fig('Ground clearance') }],
      ['Approach / departure angles', 'زاويتا الاقتراب والمغادرة', { v7: ANG, h9: is(T('31° / 25°')), tank300: ANG, tank500: ANG, tank700: is(T('23° / 28°')) }],
      ['Wading depth', 'عمق الخوض في الماء', { v7: row('Wading depth'), h9: row('Wading depth'), tank500: fig('Wading depth'), tank700: fig('Wading depth') }],
      ['Seats', 'عدد المقاعد', { jolion: 'Seating capacity', h6: 'Seating capacity', h9: 'Seating capacity', tank300: is(T('5')), tank500: is(T('7')) }],
      ['Luggage capacity', 'سعة صندوق الأمتعة', { v7: is(T('586 L', '586 لتراً')), 'jolion-max': is(T('412 L', '412 لتراً')), h6: function (g, i) { return i > 1 ? T('407 L', '407 لترات') : T('447 L', '447 لتراً'); }, tank500: is(T('98 L · 795 L with the third row folded', '98 لتراً · 795 لتراً مع طي الصف الثالث')) }],
      ['Luggage capacity, rear seats folded', 'سعة الأمتعة مع طي المقاعد الخلفية', { v7: is(T('1,404 L', '1,404 لترات')), 'jolion-max': is(T('1,175 L', '1,175 لتراً')), h6: function (g, i) { return i > 1 ? T('1,445 L', '1,445 لتراً') : T('1,485 L', '1,485 لتراً'); } }],
      ['Kerb weight', 'الوزن الفارغ', { h6: function (g, i) { return i > 1 ? T('1,730 kg', '1,730 كجم') : T('1,630 kg (2WD) / 1,715 kg (4WD)', '1,630 كجم (ثنائي) / 1,715 كجم (رباعي)'); }, h9: function (g, i) { return i ? T('2,485 kg', '2,485 كجم') : T('2,335 kg', '2,335 كجم'); } }]
    ] },
    { id: 'chassis', en: 'Chassis & steering', ar: 'الهيكل والتوجيه', rows: [
      ['Front suspension', 'التعليق الأمامي', { v7: is(T('MacPherson', 'ماكفرسون')), 'jolion-max': is(T('MacPherson', 'ماكفرسون')), h6: is(T('MacPherson', 'ماكفرسون')), h9: is(T('Double wishbone', 'عظمة ترقوة مزدوجة')), poer: is(T('Double wishbone', 'عظمة ترقوة مزدوجة')) }],
      ['Rear suspension', 'التعليق الخلفي', { v7: is(T('Multi-link', 'متعدد الوصلات')), 'jolion-max': is(T('Multi-link', 'متعدد الوصلات')), h6: is(T('Multi-link', 'متعدد الوصلات')), h9: is(T('Five-link integral axle', 'محور متكامل بخمس وصلات')) }],
      ['Electric power steering', 'توجيه كهربائي', { v7: [[1, 1, 1]], h6: 'Electric power steering', poer: 'Electric Power Steering (EPS)' }],
      ['Selectable steering modes', 'أوضاع توجيه قابلة للاختيار', { v7: [[1, 1, 1]], jolion: 'Steering modes: Sport, Comfort, Light', 'jolion-max': 'Steering modes (Sport, Comfort, Light)', h6: 'Adjustable steering assist modes (Sport, Comfort, Light)', tank300: 'Multi-mode steering assist', tank500: 'Multi-mode steering assist', poer: 'Steering Mode' }],
      ['Dynamic steering torque', 'عزم التوجيه الديناميكي', { h6: 'DST (Dynamic Steering Torque)', tank700: 'DST (Dynamic Steering Torque)', poer: 'Dynamic Steering Torque Assist' }],
      ['Electronic parking brake', 'فرامل يد إلكترونية', { v7: [[1, 1, 1]], jolion: 'Electronic Parking Brake (EPB)', 'jolion-max': 'Electronic parking brake (EPB)', h6: 'Electronic parking brake (soft switch)', h9: 'Electronic Parking Brake (EPB)', poer: 'Electronic Parking (E-Parking)' }],
      ['Auto hold', 'تثبيت تلقائي', { v7: [[1, 1, 1]], jolion: 'Auto Hold', 'jolion-max': 'Automatic Vehicle Hold (AVH)', h6: 'Auto hold (soft switch)', h9: 'Auto Hold', tank300: 'Automatic vehicle hold (AVH)', tank500: 'Automatic vehicle hold (AVH)', poer: 'Automatic Vehicle Hold (AVH)' }],
      ['Braking torque control (BTC)', 'التحكم بعزم الكبح (BTC)', { v7: [[1, 1, 1]], h6: 'Brake torque control (BTC)' }],
      ['Intelligent electronic 4WD', 'دفع رباعي إلكتروني ذكي', { v7: [[0, 1, 0]], poer: 'Intelligent Electric 4WD / Dual Speed' }],
      ['Electric-motor 4WD', 'دفع رباعي بمحرك كهربائي', { v7: [[0, 0, 1]] }],
      ['Rear electronic differential lock', 'قفل تفاضلي خلفي إلكتروني', { v7: 'Electronically controlled rear differential lock', h9: 'Rear differential lock', tank300: 'Rear differential lock', tank500: 'Rear differential lock', tank700: 'Front/Rear Electronic Differential Lock', poer: 'Electronic Rear Axle Differential Lock' }],
      ['Front differential lock', 'قفل تفاضلي أمامي', { h9: 'Front differential lock', tank300: 'Front differential lock', tank500: 'Front differential lock', tank700: 'Front/Rear Electronic Differential Lock' }],
      ['Column-mounted gear shifter', 'ذراع تبديل على عمود التوجيه', { v7: [[1, 1, 1]], 'jolion-max': 'Column-mounted shifter', h6: 'Column shifter' }],
      ['Brakes', 'المكابح', { v7: [[T('Vented front / disc rear', 'أمامية مهواة / خلفية قرصية'), T('Vented front / disc rear', 'أمامية مهواة / خلفية قرصية'), T('Vented front & rear', 'مهواة أمامية وخلفية')]], 'jolion-max': is(T('Disc front & rear', 'قرصية أمامية وخلفية')), h6: is(T('Vented front / disc rear', 'أمامية مهواة / خلفية قرصية')) }],
      ['Stationary charging mode', 'الشحن أثناء التوقف', { v7: [[0, 0, 1]] }],
      ['Spare wheel', 'الإطار الاحتياطي', { v7: is(T('Full-size, rear-mounted', 'كامل الحجم، مثبت في الخلف')), 'jolion-max': is(T('Compact', 'صغير الحجم')), h6: function (g, i) { return i > 1 ? 0 : U; }, tank300: is(T('Rear-mounted', 'مثبت في الخلف')) }],
      ['Smart start-stop', 'نظام التشغيل والإيقاف الذكي', { v7: [[1, 1, 0]] }]
    ] },
    { id: 'exterior', en: 'Exterior', ar: 'الخارجية', rows: [
      ['Sunroof', 'فتحة السقف', { v7: when('Panoramic sunroof', PAN, PANO), jolion: when('Panoramic sunroof', PAN), 'jolion-max': when('Panoramic sunroof with roof rails', PAN, PANO), h6: when('Panoramic sunroof', PAN), h9: when('Panoramic sunroof', PAN), tank300: 'Sunroof', tank500: function (g) { return g('Sunroof')[0] === 'Panoramic' ? PAN : 1; }, poer: 'Sunroof' }],
      ['Automatic wipers', 'مساحات تلقائية', { v7: [[1, 1, 1]], jolion: 'Automatic wipers', 'jolion-max': 'Automatic frameless wipers', h6: 'Rain-sensing wipers', tank700: 'Automatic Headlamps + Automatic Wipers', poer: 'Automatic Flat Wiper' }],
      ['Roof rails', 'قضبان السقف', { v7: [[1, 1, 1]], jolion: 'Roof rails', 'jolion-max': 'Panoramic sunroof with roof rails', h6: 'Flush roof rails', poer: 'Roof rails' }],
      ['Side steps', 'عتبات جانبية', { h9: is(FIX), tank300: 'Side steps', tank500: function (g) { return g('Side steps')[0] === 'Electric' ? T('Electric', 'كهربائية') : FIX; }, poer: is(FIX) }],
      ['Tailgate', 'الباب الخلفي', { 'jolion-max': when('Manual tailgate', T('Manual', 'يدوي'), null, T('Power', 'كهربائي')), h6: when('Power tailgate (fuel high trim, standard on PHEV/HEV)', T('Power', 'كهربائي'), null, T('Manual', 'يدوي')) }],
      ['Gloss black window trim', 'إطار نوافذ أسود لامع', { v7: [[1, 1, 1]], 'jolion-max': 'Gloss-black window surrounds' }],
      ['Fender trim', 'زخرفة الرفارف', { v7: [[0, 1, 1]] }],
      ['Vehicle-to-load (V2L)', 'إمداد الأجهزة بالطاقة (V2L)', { v7: [[0, 0, 1]], h6: 'V2L external discharge' }],
      ['Remote engine start', 'تشغيل المحرك عن بُعد', { v7: [[1, 1, 1]], tank300: 'Remote engine start', tank500: 'Remote engine start', poer: 'Smart Key with Remote Start' }]
    ] },
    { id: 'interior', en: 'Interior', ar: 'المقصورة', rows: [
      ['Steering wheel', 'المقود', { v7: is(MIC), jolion: function (g) { return g('Steering wheel trim')[0] === 'PU' ? PU : LEA; }, 'jolion-max': when('Microfibre leather steering wheel', MIC), h6: when('Microfiber leather steering wheel', MIC), h9: function (g, i) { return i ? MIC : LEA; }, tank300: when('Leather steering wheel', LEA), tank500: when('Leather steering wheel', LEA), poer: is(T('Genuine leather · microfibre opt.', 'جلد طبيعي · مايكروفايبر اختياري')) }],
      ['Paddle shifters', 'مبدلات خلف المقود', { v7: [[1, 1, 0]], jolion: 'Paddle shifters', 'jolion-max': 'Paddle shifters', tank300: 'Paddle shifters', tank500: 'Paddle shifters', tank700: 'Steering Wheel Paddle Shifters', poer: 'Steering Wheel Paddle Shift' }],
      ['Wireless phone charging', 'شحن لاسلكي للهاتف', { v7: is(W50), jolion: 'Wireless phone charging', 'jolion-max': 'Wireless charging', h6: when('Wireless charging (50W)', W50), h9: function (g, i) { return i ? 1 : W50; }, tank300: 'Wireless phone charging', tank500: 'Wireless phone charging', tank700: is(W50), poer: when('Wireless Phone Charging', W50) }],
      ['Soft-touch dashboard & door panels', 'لوحة قيادة وأبواب ناعمة الملمس', { v7: 'Soft-touch dashboard, console and door panels' }],
      ['Cooled centre armrest box', 'صندوق مسند ذراع مبرّد', { v7: 'Armrest storage box cooled by the air-conditioning system' }],
      ['Rear sunshades', 'ستائر شمسية خلفية', { v7: 'Rear sunshade' }],
      ['Camping lights', 'أضواء التخييم', { v7: 'Camping lamp lighting modes' }],
      ['220 V power outlet', 'مخرج كهرباء 220 فولت', { v7: [[T('400 W', '400 واط'), T('400 W', '400 واط'), T('2.2 kW', '2.2 كيلوواط')]], tank700: is(T('400 W', '400 واط')) }],
      ['Luggage compartment power outlet', 'مخرج كهرباء في صندوق الأمتعة', { v7: function (g) { var v = g('Luggage compartment power outlet'); return v[0] === '12 V' ? T('12 V', '12 فولت') : v[0] === '220V' ? T('220 V', '220 فولت') : v; }, 'jolion-max': when('12V outlet in luggage compartment', T('12 V', '12 فولت')), h6: when('Luggage compartment 12V power outlet', T('12 V', '12 فولت')), tank700: is(T('12 V', '12 فولت')) }],
      ['Fixed cargo hooks', 'خطافات تثبيت أمتعة', { v7: [[1, 0, 0]] }]
    ] },
    { id: 'seats', en: 'Seats', ar: 'المقاعد', rows: [
      ['Upholstery', 'التنجيد', { v7: is(LTT), jolion: function (g) { return g('Seat upholstery')[0] === 'Fabric' ? FAB : LEA; }, 'jolion-max': function (g, i) { return i ? LTT : T('Fabric · leatherette opt.', 'قماش · جلد صناعي اختياري'); }, h6: is(LTT), h9: function (g, i) { return i ? FAB : T('PU / leather', 'PU / جلد'); }, tank300: function (g) { return g('Seat upholstery')[0] === 'Nappa' ? NAP : LEA; }, tank500: function (g) { return g('Seat upholstery')[0] === 'Nappa' ? NAP : PU; }, tank700: is(NAP), poer: when('Genuine Leather Seat', GEN, null, LTT) }],
      ['Driver seat', 'مقعد السائق', { v7: [[P6, P8, P8]], jolion: function (g) { return g('Driver seat adjustment')[0] === 'Manual' ? T('Manual', 'يدوي') : P6; }, 'jolion-max': is(P6), h6: is(P6), h9: function (g, i) { return i ? M6 : P6; }, tank500: is(P8), tank700: is(P8), poer: when('Driver seat: 6-way power adjustment', P6, null, M6) }],
      ['Passenger seat', 'مقعد الراكب', { v7: [[M4, P4, P4]], 'jolion-max': function (g, i) { return i ? P4 : T('4-way manual · power opt.', 'يدوي 4 اتجاهات · كهربائي اختياري'); }, h6: when('Front passenger seat 4-way power adjustable', P4, null, M4), h9: function (g, i) { return i ? M4 : P4; }, tank300: is(P4), tank500: function (g) { return g('Electric front passenger-seat adjustment')[0] === '6-way' ? P6 : P4; }, tank700: is(P6), poer: when('Passenger seat: 4-way power adjustment', P4, null, M4) }],
      ['Driver lumbar support', 'دعم أسفل الظهر للسائق', { v7: [[P2, P4, P4]], h6: when("Driver's seat lumbar support 2-way power adjustable", P2), h9: function (g, i) { return i ? 1 : P4; }, tank300: 'Driver lumbar support', tank500: when('Driver 4-way lumbar support', T('4-way', '4 اتجاهات')), tank700: is(P4) }],
      ['Ventilated front seats', 'مقاعد أمامية مهواة', { v7: has('Front seat ventilation'), 'jolion-max': 'Front seat ventilation', h6: 'Front seat ventilation', h9: 'Front seat ventilation', tank300: 'Front-seat ventilation', tank500: 'Front-seat ventilation', tank700: '3-Level Ventilated Seat Cushion and Backrest (Front Seats)', poer: ['Driver seat ventilation', 'Front passenger seat ventilation'] }],
      ['Heated front seats', 'مقاعد أمامية مدفأة', { v7: 'Front seat heating', h6: 'Front seat heating', tank700: '9-Level Heated Seat (Front Seats)', poer: 'Front Seat Heating' }],
      ['Front seat massage', 'تدليك المقاعد الأمامية', { h9: 'Front seat massage', tank300: when('Driver-seat massage', T('Driver', 'السائق')), tank500: '8-point front-seat massage', tank700: '10-Point Air Bladder Massage (Seatback Only, Front Seats)' }],
      ['Driver seat memory', 'ذاكرة مقعد السائق', { v7: 'Driver’s seat memory and welcome function, linked to mirror memory', h6: "Driver's seat memory", h9: has('Driver’s seat memory'), tank300: 'Driver-seat memory + welcome function', tank500: 'Driver-seat memory + welcome function', tank700: '3 Positions Seat Memory Function (Front Seats)' }],
      ['Heated steering wheel', 'تدفئة المقود', { v7: [[2, 2, 2]], h6: 'Heated steering wheel', poer: 'Heated Steering Wheel' }],
      ['60/40 split-folding rear seats', 'مقاعد خلفية قابلة للطي 60/40', { v7: has('Split-folding rear seats'), 'jolion-max': '60:40 split-folding second row', h6: 'Second-row seats 60:40 split-folding', tank500: has('Second-Row Seats') }],
      ['Reclining rear backrest', 'مسند ظهر خلفي قابل للإمالة', { v7: has('Rear seatback recline adjustment'), h9: has('Second-row backrest'), tank500: has('Second-Row Seats'), tank700: '2-Way Power Adjustable Second-Row Seatbacks', poer: '2nd Row Seat Backrest Manual Adjustment' }],
      ['Rear centre armrest with cupholders', 'مسند ذراع خلفي مع حامل أكواب', { v7: 'Rear centre armrest with cup holders', h6: 'Second-row seat center armrest with cup holders', tank700: 'Rear Center Armrest with Cup Holders, Storage Box, 7-Inch Armrest Screen, and USB-A + USB-C Charging Ports' }]
    ] },
    { id: 'safety', en: 'Safety & driver assistance', ar: 'السلامة ومساعدة السائق', rows: [
      ['Airbags', 'الوسائد الهوائية', { v7: is(A3), jolion: 'Airbags', 'jolion-max': when('Side curtain airbags', A3, null, A2), h6: is(A3), h9: function (g, i) { return i ? A2 : T('6'); }, tank300: 'Airbags', tank500: 'Airbags', tank700: is(A3), poer: function (g, i) { return i % 2 ? A3 : i === 4 ? T('Front · side opt.', 'أمامية · جانبية اختيارية') : T('Front · side and curtain opt.', 'أمامية · جانبية وستائرية اختيارية'); } }],
      ['ISOFIX child-seat anchors', 'نقاط تثبيت مقاعد الأطفال ISOFIX', { v7: [[1, 1, 1]], jolion: 'ISOFIX child-seat anchors', 'jolion-max': 'ISOFIX child seat anchors', h6: 'Child seat anchor (ISOFIX)', h9: 'ISOFIX child-seat anchors', tank300: 'Child locks + ISOFIX', tank500: 'Child locks + ISOFIX', tank700: 'Child Seat ISOFIX Anchors', poer: 'Child Seat Anchor (ISOFIX)' }],
      ['Child safety locks', 'أقفال أمان للأطفال', { v7: 'Mechanical child safety locks', jolion: 'Child safety locks', 'jolion-max': 'Mechanical child lock', h6: 'Mechanical child safety lock', h9: 'Child safety locks', tank300: 'Child locks + ISOFIX', tank500: 'Child locks + ISOFIX', tank700: 'Electronic Child Safety Lock' }],
      ['Anti-lock brakes with EBD', 'نظام منع انغلاق المكابح مع EBD', { jolion: ['Anti-lock Braking System (ABS)', 'Electronic Brake-force Distribution (EBD)'], h9: ['Anti-lock Braking System (ABS)', 'Electronic Brakeforce Distribution (EBD)'], tank300: ['Anti-lock brakes (ABS)', 'Electronic brake-force distribution (EBD)'], tank500: ['Anti-lock brakes (ABS)', 'Electronic brake-force distribution (EBD)'], tank700: 'ABS + EBD + TCS + ESP', poer: 'ABS+EBD+TCS+RMI+ESC' }],
      ['Electronic stability control', 'التحكم الإلكتروني بالثبات', { v7: [[T('ESP'), T('ESP'), T('IBC')]], jolion: is(T('ESP')), 'jolion-max': is(T('ESC')), h6: function (g, i) { return i > 1 ? T('IBC') : T('ESP'); }, h9: is(T('ESP')), tank300: is(T('ESC')), tank500: is(T('ESC')), tank700: is(T('ESP + IBC')), poer: is(T('ESC')) }],
      ['Traction control & rollover mitigation', 'التحكم بالجر ومنع الانقلاب', { v7: [[1, 1, 1]], jolion: ['Traction Control (TCS)', 'Rollover Mitigation (RMI)'], 'jolion-max': ['Traction Control (TCS)', 'Rollover Mitigation (RMI)'], h6: ['Traction control system (TCS)', 'Roll mitigation system (RMI)'], h9: ['Traction Control System (TCS)', 'Rollover Mitigation (RMI)'], tank300: ['Traction control (TCS)', 'Rollover mitigation (RMI)'], tank500: ['Traction control (TCS)', 'Rollover mitigation (RMI)'], tank700: ['ABS + EBD + TCS + ESP', 'Rollover Mitigation (RMI)'], poer: 'ABS+EBD+TCS+RMI+ESC' }],
      ['Hill descent control & hill start assist', 'التحكم بالنزول ومساعد الانطلاق على المرتفعات', { v7: [[1, 1, 1]], jolion: ['Hill Descent Control (HDC)', 'Hill-start Assist (HHC / HAC)'], 'jolion-max': ['Hill Descent Control (HDC)', 'Hill-start Assist (HHC)'], h6: ['Hill descent control (HDC)', 'Hill-start assist (HHC)'], h9: ['Hill Descent Control (HDC)', 'Hill-start Assist Control (HAC)'], tank700: 'HAC (Hill-Start Assist Control) + HDC (Hill Descent Control)', poer: 'Hill Start Assist / Hill Descent Control' }],
      ['Brake assist', 'مساعد الكبح', { jolion: 'Brake Assist (BA)', 'jolion-max': 'Brake Assist (BA)', h6: 'Brake assist (BA)', h9: 'Brake Assist (BA)', tank700: 'HBA (Hydraulic Brake Assist)', poer: 'BAS' }],
      ['Brake override system', 'نظام أولوية الكبح', { jolion: 'Brake Override System (BOS)', 'jolion-max': 'Brake priority system', h6: 'Brake override system', h9: 'Brake Override System (BOS)', poer: 'Brake Override System (BOS)' }],
      ['Tyre pressure monitoring', 'مراقبة ضغط الإطارات', { v7: [[1, 1, 1]], jolion: 'Tyre Pressure Monitoring (TPMS)', 'jolion-max': 'Tyre Pressure Monitoring (TPMS)', h6: 'Tire pressure monitoring system (TPMS)', h9: 'Tyre Pressure Monitoring System (TPMS)', tank300: 'Tyre-pressure monitoring (TPMS)', tank500: 'Tyre-pressure monitoring (TPMS)', tank700: 'Tire Pressure Monitoring System (TPMS)', poer: 'Tire Pressure Monitoring System (TPMS)' }],
      ['360° camera', 'كاميرا 360°', { v7: has('Panoramic camera'), jolion: 'Four cameras with 360° view', 'jolion-max': '360° Around View', h6: '360 surround view camera', h9: has('Surround-view camera'), tank300: '360° surround view', tank500: '360° surround view', tank700: '540° Surround View (with Transparent Chassis View)', poer: '360-degree Around View Monitor' }],
      ['Transparent chassis view', 'رؤية أسفل السيارة الشفافة', { v7: has('Underbody view'), h6: 'Transparent chassis', h9: 'Transparent chassis view', tank700: '540° Surround View (with Transparent Chassis View)', poer: 'Underbody Transparency' }],
      ['Parking sensors (front / rear)', 'حساسات الركن (أمامي / خلفي)', { v7: [[T('4 / 4 · 6 / 6 opt.', '4 / 4 · 6 / 6 اختياري'), T('6 / 6'), T('6 / 6')]], jolion: when('Rear parking sensors', REAR), 'jolion-max': is(T('4 / 4')), h6: is(T('Rear · front opt.', 'خلفي · أمامي اختياري')), h9: is(FR), tank300: when('Front and reversing radar', FR), tank500: when('Reversing radar', REAR), tank700: is(T('6 / 6')), poer: when('Front Radar Sensor', FR, null, REAR) }],
      ['Automatic parking', 'ركن تلقائي', { v7: 'Automatic parking with 6 front and 6 rear sensors', jolion: when('Semi-automatic parking assistance', T('Semi-automatic', 'شبه تلقائي')), h6: 'Fully automatic parking (fusion parking)', h9: 'Automatic Parking Assist', tank500: 'Integrated automatic parking assist', tank700: 'Automatic Parking Assist (APA)' }],
      ['Cruise control', 'مثبت السرعة', { v7: when('Adaptive Cruise Control (ACC)', ACC, null, CC), jolion: when('Adaptive Cruise Control (ACC)', ACC, null, CC), 'jolion-max': is(ACC), h6: when('Adaptive cruise control with stop & go', ACC, null, CC), h9: is(ACC), tank300: when('Adaptive cruise control', ACC), tank500: when('Adaptive cruise control', ACC), tank700: is(ACC), poer: when('ACC + ICA + TJA + Intelligent Turning', ACC, null, CC) }],
      ['Forward collision warning', 'تحذير الاصطدام الأمامي', { v7: 'Forward Collision Warning (FCW)', jolion: 'Forward Collision Warning (FCW)', 'jolion-max': 'FCW and AEB with pedestrian and cyclist assist', h6: 'Forward collision warning + automatic emergency braking', h9: 'Forward Collision Warning (FCW)', tank300: 'Forward collision warning', tank500: 'Forward collision warning', poer: 'FCW + AEB + AEB-P + AEB-B' }],
      ['Automatic emergency braking (AEB)', 'الكبح التلقائي في حالات الطوارئ (AEB)', { v7: 'Automatic Emergency Braking (AEB)', jolion: 'Autonomous Emergency Braking (AEB)', 'jolion-max': 'FCW and AEB with pedestrian and cyclist assist', h6: 'Forward collision warning + automatic emergency braking', h9: 'Automatic Emergency Braking (AEB)', tank300: 'Autonomous emergency braking', tank500: 'Autonomous emergency braking', tank700: 'Automatic Emergency Braking (AEB - Vehicles, Cyclists, Pedestrians)', poer: 'FCW + AEB + AEB-P + AEB-B' }],
      ['AEB intersection assist', 'مساعد الكبح عند التقاطعات', { v7: 'AEB Intersection Assist', 'jolion-max': 'AEB intersection assistance', h6: 'AEB-intersection', h9: 'AEB Intersection Assist', tank700: 'Intersection AEB Assist (Intersection/Turning)', poer: 'AEB Junction Assist' }],
      ['Lane departure warning', 'تحذير مغادرة المسار', { v7: 'Lane Departure Warning (LDW)', jolion: 'Lane Departure Warning', 'jolion-max': 'Lane departure warning, keeping, centring and Smart Dodge', h6: 'Lane departure warning (LDW)', h9: 'Lane Departure Warning', tank300: 'Lane-departure warning', tank500: 'Lane-departure warning', tank700: 'Lane Departure Warning (LDW)', poer: 'LDW + LKA + ELK + Intelligent Evasion' }],
      ['Lane keeping assist', 'مساعد الحفاظ على المسار', { v7: 'Lane Keeping Assist (LKA)', jolion: 'Lane Keeping Assist', 'jolion-max': 'Lane departure warning, keeping, centring and Smart Dodge', h6: 'Lane keeping assist (LKA)', h9: 'Lane Keeping Assist', tank300: 'Lane-keeping assist', tank500: 'Lane-keeping assist', tank700: 'Lane Keeping Assist (LKA)', poer: 'LDW + LKA + ELK + Intelligent Evasion' }],
      ['Lane centring', 'الحفاظ على مركز المسار', { v7: 'Lane Centring Keep (LCK)', 'jolion-max': 'Lane departure warning, keeping, centring and Smart Dodge', h6: 'Lane centering control (LCK)', h9: 'Lane Centre Keeping Assist', tank300: 'Lane Centering Assist', tank500: 'Lane-centering keeping', tank700: 'Lane Centering Control (LCK)' }],
      ['Emergency lane keeping', 'الحفاظ الطارئ على المسار', { v7: 'Emergency Lane Keeping (ELK)', h6: 'Emergency lane keeping (ELK)', tank300: 'Emergency lane keeping / Intelligent Dodge', tank500: 'Emergency lane keeping / Smart Dodge', tank700: 'Emergency Lane Keeping (ELK) (Switchable with Memory)', poer: 'LDW + LKA + ELK + Intelligent Evasion' }],
      ['Smart evasion', 'المراوغة الذكية', { v7: 'Smart evasion and intelligent curve control', 'jolion-max': 'Lane departure warning, keeping, centring and Smart Dodge', h6: 'Smart evasion', h9: 'Intelligent Evading', tank300: 'Emergency lane keeping / Intelligent Dodge', tank500: 'Emergency lane keeping / Smart Dodge', tank700: 'Smart Evasive Assist', poer: 'LDW + LKA + ELK + Intelligent Evasion' }],
      ['Intelligent cornering', 'الانعطاف الذكي', { v7: 'Smart evasion and intelligent curve control', jolion: 'Intelligent Turning Cruise Control', h6: 'Intelligent cornering', h9: 'Intelligent Turning', tank700: 'Intelligent Cornering Assist', poer: 'ACC + ICA + TJA + Intelligent Turning' }],
      ['Traffic jam assist', 'مساعد الازدحام', { v7: 'Traffic Jam Assist (TJA)', jolion: 'Traffic Jam Assistance', h6: 'Traffic jam assist (TJA)', h9: 'Traffic Jam Assistance', tank700: 'Intelligent Cruise Control (ICC) Traffic Jam Assist (TJA) (<60 km/h) Integrated Cruise Assist (ICA) (>60 km/h)', poer: 'ACC + ICA + TJA + Intelligent Turning' }],
      ['Intelligent cruise assist', 'مساعد القيادة الذكي', { v7: 'Intelligent Cruise Assist (ICA)', jolion: 'Intelligent Cruise Assist', h6: 'Intelligent cruise assist (ICA)', tank300: 'Intelligent cruise assist', tank500: 'Intelligent cruise assist', tank700: 'Intelligent Cruise Control (ICC) Traffic Jam Assist (TJA) (<60 km/h) Integrated Cruise Assist (ICA) (>60 km/h)', poer: 'ACC + ICA + TJA + Intelligent Turning' }],
      ['Blind-spot detection', 'رصد النقطة العمياء', { v7: 'Blind Spot Detection (BSD)', jolion: 'Blind Spot Warning', 'jolion-max': 'Blind spot, merge, door, lane and rear traffic assist package', h6: 'Blind spot detection + lane change assist', h9: 'Blind Spot Warning', tank300: 'Blind-spot warning', tank700: 'Blind Spot Detection (BSD - Vehicles, Two-Wheelers)', poer: 'Blind Spot Detection (BSD)' }],
      ['Lane change assist', 'مساعد تغيير المسار', { v7: 'Lane Change Assist', jolion: 'Lane Change Assist', h6: 'Blind spot detection + lane change assist', h9: 'Lane Change Assist', tank300: 'Lane Change Assist (LCA)', tank500: 'Lane-change assist', tank700: 'Lane Change Assist (LCA)', poer: 'Lane Change Assist (LCA)' }],
      ['Rear cross-traffic alert', 'تنبيه حركة المرور الخلفية', { v7: 'Rear Cross Traffic Alert and Braking (RCTA/RCTB)', jolion: 'Rear Cross Traffic Alert', 'jolion-max': 'Blind spot, merge, door, lane and rear traffic assist package', h6: 'Rear cross traffic alert', h9: 'Cross Traffic Alert', tank500: 'Cross-traffic alert', tank700: 'RCTA (Rear Cross-Traffic Alert) + RCTB (Rear Cross-Traffic Braking)', poer: 'PDC + RCTA + RCTB' }],
      ['Rear cross-traffic braking', 'كبح حركة المرور الخلفية', { v7: 'Rear Cross Traffic Alert and Braking (RCTA/RCTB)', h6: 'Rear cross traffic braking', tank500: 'Reversing-side warning + braking', tank700: 'RCTA (Rear Cross-Traffic Alert) + RCTB (Rear Cross-Traffic Braking)', poer: 'PDC + RCTA + RCTB' }],
      ['Rear collision warning', 'تحذير الاصطدام الخلفي', { v7: 'Rear Collision Warning (RCW)', h6: 'Rear collision warning (RCW)', h9: 'Rear Collision Warning', tank700: 'Rear Collision Warning', poer: 'Rear Collision Warning (RCW)' }],
      ['Door opening warning', 'تحذير فتح الأبواب', { v7: 'Door Open Warning (DOW)', 'jolion-max': 'Blind spot, merge, door, lane and rear traffic assist package', h6: 'Door open warning (DOW)', tank700: 'Door Opening Warning (DOW)', poer: 'Door Open Warning (DOW)' }],
      ['Traffic sign recognition', 'التعرف على إشارات المرور', { v7: 'Traffic Sign Recognition and speed-limit alert', 'jolion-max': 'Traffic sign recognition, speed alert and ISA', h6: 'Traffic sign recognition (TSR) (traffic sign reminder)', h9: 'Traffic Sign Recognition', tank700: 'Traffic Sign Recognition (TSR)', poer: 'TSR + Overspeed Alarm + Intelligent Speed Assist (ISA)' }],
      ['Driver fatigue monitoring', 'مراقبة إرهاق السائق', { v7: 'Driver fatigue monitoring', jolion: 'Driver Attention Alert', 'jolion-max': 'Driver fatigue detection', h6: 'Driver fatigue monitoring (no camera, warning via steering angle)', h9: 'Driver Attention Alert', tank300: 'Driver-fatigue detection', tank500: 'Driver-fatigue detection', tank700: 'Driver Fatigue Monitoring', poer: 'Driver Fatigue Detection (DFMS)' }],
      ['Off-road expert mode', 'وضع خبير الطرق الوعرة', { v7: [[0, 1, 0]], tank500: 'Intelligent all-terrain + Expert mode', tank700: 'Multiple Driving Modes (Standard/Sport/Eco/Snow/Mud/Sand/4L/Rock/4H/Wading/Expert)' }],
      ['Low-speed off-road cruise control', 'مثبت السرعة المنخفضة للطرق الوعرة', { v7: 'Low-speed off-road cruise control', h9: 'Off-road cruise control', tank300: 'Crawl control', tank500: 'Crawl control', tank700: 'Crawl Control (CCO)' }],
      ['Tank Turn / intelligent turning', 'الدوران الذكي (Tank Turn)', { tank300: 'Tank Turn / intelligent turning', tank500: 'Intelligent turning', tank700: 'Tank Turn Assist Brake-TAB' }]
    ] },
    { id: 'security', en: 'Security & access', ar: 'الأمان والدخول', rows: [
      ['Smart key', 'مفتاح ذكي', { v7: is(T('2')), jolion: 'Smart key', 'jolion-max': is(T('2')), h6: is(T('2')), h9: function (g, i) { return i ? T('2') : 1; }, poer: 'Smart Key with Remote Start' }],
      ['Keyless entry', 'دخول بدون مفتاح', { v7: is(T('Front doors', 'الأبواب الأمامية')), jolion: 'Keyless entry', 'jolion-max': is(T('Driver door', 'باب السائق')), h6: 'Keyless smart entry system', h9: function (g, i) { return i ? T('Front doors', 'الأبواب الأمامية') : 1; }, tank300: has('Keyless entry + push-button start'), tank500: has('Keyless entry + push-button start'), poer: is(T('Front doors', 'الأبواب الأمامية')) }],
      ['Push-button start', 'تشغيل بزر', { v7: [[1, 1, 1]], jolion: 'Push-button start', 'jolion-max': 'Push-button start', h6: 'Push-button one-touch start system', h9: 'Push-button start', tank300: has('Keyless entry + push-button start'), tank500: has('Keyless entry + push-button start'), poer: 'Push-button Engine Start System' }],
      ['Anti-theft alarm', 'إنذار ضد السرقة', { v7: [[1, 1, 1]], h6: 'Anti-theft alarm system' }],
      ['Immobiliser', 'مانع التشغيل', { v7: [[1, 1, 1]], jolion: 'Engine immobiliser', 'jolion-max': 'Transmission immobiliser', h6: 'Engine electronic immobilizer', poer: 'Engine Immobilizer' }],
      ['Automatic unlock after collision', 'فتح تلقائي للأقفال بعد الاصطدام', { v7: [[1, 1, 1]], 'jolion-max': 'Automatic door unlocking on collision', h6: 'Automatic unlock after collision', tank700: 'Automatic Door Unlock in Collision', poer: 'Auto Collision Unlock Function' }]
    ] },
    { id: 'media', en: 'Multimedia', ar: 'الوسائط المتعددة', rows: [
      ['Digital instrument cluster', 'عدادات رقمية', { v7: is(inch('12.3')), jolion: function (g) { return inch(g('Colour instrument display')[0].replace(' inch', '')); }, 'jolion-max': is(inch('7')), h6: is(inch('10.25')), h9: is(inch('10.25')), tank300: is(inch('12.3')), tank500: is(inch('12.3')), tank700: is(inch('12.3')), poer: is(inch('7')) }],
      ['Central touchscreen', 'شاشة لمس مركزية', { v7: is(inch('15.6')), jolion: function (g) { return inch(g('Central multimedia touchscreen')[0].replace(' inch', '')); }, 'jolion-max': is(inch('12.3')), h6: is(inch('14.6')), h9: is(inch('14.6')), tank300: is(inch('12.3')), tank500: is(inch('14.6')), tank700: is(inch('16.2')), poer: is(inch('12.3')) }],
      ['Head-up display', 'شاشة عرض أمامية', { v7: 'Windshield head-up display', h6: 'W-HUD (1.0)', tank500: 'Head-up display (HUD)', tank700: 'W-HUD (Windshield Head-Up Display)' }],
      ['Audio system', 'النظام الصوتي', { v7: [[spk(8), T('10 premium speakers + amp', '10 سماعات فاخرة + مضخم'), T('10 premium speakers + amp', '10 سماعات فاخرة + مضخم')]], jolion: function (g) { return spk(+g('Speakers')[0]); }, h6: function (g, i) { return i > 1 ? spk(8) : i ? T('9 branded speakers, optional', '9 سماعات من علامة متخصصة، اختياري') : U; }, h9: function (g, i) { return i ? spk(8) : T('10 speakers with DTS', '10 سماعات مع DTS'); }, tank300: function (g) { return spk(+g('Speakers')[0]); }, tank500: function (g) { return spk(+g('Speakers')[0]); }, tank700: is(T('16 Harman Kardon speakers', '16 سماعة Harman Kardon')), poer: is(spk(6)) }],
      ['Apple CarPlay', 'Apple CarPlay', { v7: is(1), jolion: 'Apple CarPlay', 'jolion-max': is(1), h6: 'CarPlay (wired/wireless supported)', h9: has('Smartphone integration'), tank300: has('Apple CarPlay / Android Auto'), tank500: 'Wireless Apple CarPlay / Android Auto', tank700: 'Wireless Android Auto / Apple CarPlay', poer: 'Apple CarPlay' }],
      ['Android Auto', 'Android Auto', { v7: is(1), 'jolion-max': is(1), h6: 'Android Auto (wired/wireless supported)', h9: has('Smartphone integration'), tank300: has('Apple CarPlay / Android Auto'), tank500: 'Wireless Apple CarPlay / Android Auto', tank700: 'Wireless Android Auto / Apple CarPlay', poer: 'Android Auto' }],
      ['Bluetooth', 'بلوتوث', { v7: [[1, 1, 1]], jolion: 'Bluetooth hands-free calling', h6: 'Bluetooth hands-free calling system', h9: 'Bluetooth hands-free connectivity', tank300: 'Bluetooth / USB / FM-AM', tank500: 'Bluetooth / USB / AUX / FM-AM', poer: 'Bluetooth Hands-free Calling System' }],
      ['Voice recognition', 'التعرف على الصوت', { v7: 'Voice recognition', h6: 'Offline voice (by language)', h9: 'Voice recognition', tank700: 'Offline Voice Recognition (English/Arabic)', poer: 'Voice Recognition' }],
      ['Off-road information display', 'شاشة معلومات الطرق الوعرة', { v7: [[0, 1, 1]] }],
      ['USB ports, front & rear', 'منافذ USB أمامية وخلفية', { v7: [[1, 1, 1]], h6: is(T('Front · rear opt.', 'أمامية · خلفية اختيارية')), h9: function (g, i) { return i ? 1 : U; }, poer: 'Front USB + Rear USB' }]
    ] },
    { id: 'glass', en: 'Glass & mirrors', ar: 'الزجاج والمرايا', rows: [
      ['Auto-dimming rear-view mirror', 'مرآة داخلية ذاتية التعتيم', { v7: [[0, 1, 1]], h6: 'Electronic anti-glare interior rearview mirror', poer: 'Electrochromic Anti-glare Rearview Mirror' }],
      ['One-touch windows with anti-pinch', 'نوافذ بلمسة واحدة مع منع الانحشار', { v7: 'All four windows: One-touch operation with anti-pinch', h6: 'Four-door one-touch up/down + anti-pinch', poer: when('Rear windows: one-touch, pinch protection, auto close', 1, null, T('Driver window', 'نافذة السائق')) }],
      ['Power-folding mirrors', 'مرايا قابلة للطي كهربائياً', { v7: [[1, 1, 1]], h6: 'Automatic folding upon locking / power adjustment / defrost / ground lighting', h9: function (g, i) { return i ? T('Manual folding', 'طي يدوي') : 1; }, tank700: 'Power-Folding and Power-Adjustable Exterior Mirrors with Turn Signals and Blind Spot Indicators', poer: 'Exterior mirrors: power fold / adjust / turn signals' }],
      ['Heated mirrors', 'مرايا مدفأة', { v7: 'Heated exterior mirrors', h6: 'Automatic folding upon locking / power adjustment / defrost / ground lighting', poer: is(1) }],
      ['Mirror memory + reverse tilt-down', 'ذاكرة المرايا + الإمالة عند الرجوع', { v7: 'Exterior mirror memory and automatic reverse tilt', tank700: 'Reverse Memory Function for Exterior Mirrors' }],
      ['Acoustic glass', 'زجاج عازل للصوت', { v7: [[T('Windshield', 'الزجاج الأمامي'), T('Windshield', 'الزجاج الأمامي'), 1]] }]
    ] },
    { id: 'lights', en: 'Lighting', ar: 'الإضاءة', rows: [
      ['Headlights', 'المصابيح الأمامية', { v7: is(LED), jolion: function (g) { return g('Headlamp type')[0] === 'LED' ? LED : T('Halogen', 'هالوجين'); }, 'jolion-max': is(LED), h6: is(LED), h9: is(LED), tank700: is(T('LED + laser', 'LED + ليزر')), poer: is(LED) }],
      ['LED taillights', 'مصابيح خلفية LED', { v7: 'LED rear lights', h6: 'LED taillights', poer: 'LED Rear Combination Lamp' }],
      ['LED daytime running lights', 'مصابيح نهارية LED', { jolion: 'LED daytime running lights', 'jolion-max': 'LED daytime running lights', tank300: 'LED daytime running lights', tank500: 'LED daytime running lights', tank700: 'LED Daytime Running Lights (DRL) + LED Rear Fog Lamps' }],
      ['Automatic headlights', 'مصابيح أمامية تلقائية', { v7: [[1, 1, 1]], jolion: 'Automatic headlamps', 'jolion-max': 'Automatic headlamps', h6: 'Automatic headlights + follow me home', h9: has('Automatic headlamps'), tank300: 'Automatic headlamps + high-beam assist', tank500: 'Automatic headlamps + high-beam assist', tank700: 'Automatic Headlamps + Automatic Wipers', poer: 'Auto Headlamp' }],
      ['Automatic high beam', 'تبديل تلقائي للضوء العالي', { v7: [[0, 1, 1]], jolion: 'High Beam Assist', 'jolion-max': 'Automatic high and low beam', h9: 'High Beam Assist', tank300: 'Automatic headlamps + high-beam assist', tank500: 'Automatic headlamps + high-beam assist', tank700: 'Automatic High/Low Beam Switching', poer: 'High/Low Beam Auto Switching (HMA)' }],
      ['Follow-me-home lighting', 'إضاءة المرافقة إلى المنزل', { v7: [[1, 1, 1]], jolion: 'Follow-me-home lighting', 'jolion-max': 'Follow-me-home lighting', h6: 'Automatic headlights + follow me home', h9: 'Follow-me-home lighting', tank300: 'Follow-me-home lighting', tank500: 'Follow-me-home lighting', tank700: 'Headlamp Delay-Off Function (Follow Me Home)', poer: 'Follow-me-home Lighting' }],
      ['Front fog lamps', 'مصابيح ضباب أمامية', { 'jolion-max': 'Front fog lamps', h9: has('Steering-responsive front fog lamps'), tank300: 'Steering-responsive front fog lamps', tank500: 'Steering-responsive front fog lamps', poer: 'Front Fog Lamp with Cornering Light' }],
      ['Ambient lighting', 'إضاءة محيطية', { v7: [[0, T('Multi-colour', 'متعددة الألوان'), T('Multi-colour', 'متعددة الألوان')]], 'jolion-max': function (g, i) { return i ? T('64 colours', '64 لوناً') : T('64 colours, optional', '64 لوناً، اختياري'); }, h6: when('Single-color ambient lighting', T('Single colour', 'لون واحد')), tank300: function (g) { return g('Multicolour ambient lighting')[0] === '7-colour' ? T('7 colours', '7 ألوان') : T('64 colours', '64 لوناً'); }, tank500: when('Multicolour ambient lighting', T('Multi-colour', 'متعددة الألوان')), poer: when('Single-colour ambient lighting', T('Single colour', 'لون واحد')) }]
    ] },
    { id: 'climate', en: 'Climate', ar: 'التكييف', rows: [
      ['Dual-zone automatic climate control', 'تكييف تلقائي ثنائي المناطق', { v7: [[1, 1, 1]], jolion: when('Dual-zone automatic air conditioning', DZ, null, T('Manual, single-zone', 'يدوي أحادي المنطقة')), 'jolion-max': when('Single-zone automatic air conditioning', T('Automatic, single-zone', 'تلقائي أحادي المنطقة')), h6: 'Dual-zone automatic air conditioning', h9: has('Air conditioning'), tank300: 'Dual-zone automatic air conditioning', tank500: 'Dual-zone automatic air conditioning', tank700: when('Tri-Zone Automatic Climate Control (Dual-Zone Front + Single-Zone Rear)', T('Tri-zone automatic', 'تلقائي ثلاثي المناطق')), poer: when('Automatic Air Conditioning', T('Automatic', 'تلقائي')) }],
      ['Rear air vents', 'فتحات تكييف خلفية', { v7: [[1, 1, 1]], 'jolion-max': 'Second-row air vents', h6: 'Second-row air vents', h9: has('Rear air conditioning'), tank300: 'Rear air vents', tank500: 'Rear air conditioning' }],
      ['N95 cabin filter', 'فلتر مقصورة N95', { h6: 'N95 filter', poer: 'N95 dust filter' }],
      ['Air quality control', 'التحكم بجودة الهواء', { tank500: 'Air-quality control + fragrance system', tank700: 'Automatic Air Quality Control System (AQS)' }],
      ['High-temperature climate package', 'باقة المناخ الحار', { v7: [[1, 1, 1]] }]
    ] },
    { id: 'warranty', en: 'Warranty', ar: 'الضمان', rows: [
      ['Vehicle warranty', 'ضمان السيارة', { jolion: is(T('6 years / 200,000 km', '6 سنوات / 200,000 كم')), 'jolion-max': is(T('6 years / 200,000 km', '6 سنوات / 200,000 كم')), tank300: is(T('6 years / 200,000 km', '6 سنوات / 200,000 كم')), tank500: is(T('6 years / 200,000 km', '6 سنوات / 200,000 كم')) }],
      ['Powertrain warranty', 'ضمان منظومة الدفع', { tank300: is(T('10 years / 1,000,000 km', '10 سنوات / 1,000,000 كم')), tank500: is(T('10 years / 1,000,000 km', '10 سنوات / 1,000,000 كم')) }],
      ['HEV battery warranty', 'ضمان بطارية النسخة الهجينة', { tank300: 'HEV battery warranty', tank500: function (g, i) { return i > 1 ? T('8 years / 160,000 km', '8 سنوات / 160,000 كم') : 0; } }],
      ['Complimentary roadside assistance', 'مساعدة مجانية على الطريق', { 'jolion-max': is(T('5 years', '5 سنوات')), tank500: is(T('5 years', '5 سنوات')) }]
    ] }
  ];

  // ---------- Values ----------
  var index = {};
  function cell(model, name, i) {
    if (!index[model]) {
      index[model] = {};
      C[model].specs.groups.forEach(function (gr) { gr.rows.forEach(function (r) { if (!index[model][r[0]]) index[model][r[0]] = r; }); });
    }
    var r = index[model][name];
    if (!r) { if (window.GWM_COMPARE.missing.indexOf(model + ': ' + name) < 0) window.GWM_COMPARE.missing.push(model + ': ' + name); return U; }
    var v = r[2 + i];
    return v === null || v === '' || v === U ? U : typeof v === 'string' ? T(v) : v;
  }
  function value(r, spec) {
    var m = C[spec.model], i = spec.i;
    if (r[2] === '*') return PT[kind(m, i)];
    var src = r[2][spec.model] || r[2]['*'];
    if (src === U) return U;
    var g = function (name) { return cell(spec.model, name, i); };
    if (typeof src === 'function') return src(g, i, m);
    if (typeof src === 'string') return g(src);
    if (Array.isArray(src[0])) return src[0][i];
    var all = src.map(g);
    return all.indexOf(U) >= 0 ? U : all.every(function (x) { return x === 1; }) ? 1 : all.indexOf(0) >= 0 ? 0 : 2;
  }

  window.GWM_COMPARE = { PT: PT, versions: versions, sections: SECTIONS, value: value, missing: [] };
})();
