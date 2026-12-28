/* GWM line-up shared by the Brands section (All brands, brand pages, model pages).
   One source for names, body types, powertrains, pictures and links, so every page shows the same data.
   Powertrains of the models with a brochure follow the brochure; the others are from the earlier Brands catalogue. */
(function () {
  var BODIES = {
    city: ['City SUV', 'SUV للمدينة'],
    offroad: ['Offroad SUV', 'SUV للطرق الوعرة'],
    crossover: ['Cross-over', 'كروس أوفر'],
    pickup: ['Pickup', 'بيك أب'],
  };
  // [name, Arabic name in the filters, Arabic name on the cards when it differs from the English one]
  var PTS = {
    ice: ['Petrol', 'بنزين', 'بنزين'],
    diesel: ['Diesel', 'ديزل', 'ديزل'],
    hev: ['HEV', 'هجين'],
    phev: ['PHEV', 'هجين قابل للشحن'],
    bev: ['BEV', 'كهربائية بالكامل'],
  };
  // logo: the same mask and wordmark proportions as the header mega menu; hero: photo (desktop, phone) and focus point
  var BRANDS = [
    { id: 'haval', name: 'HAVAL', en: 'Smart family SUVs for everyday life', ar: 'سيارات SUV عائلية ذكية للحياة اليومية',
      logo: 'url(assets/img/bd77a8b02e4c1f8e.png) center / cover no-repeat', ratio: '104 / 13',
      hero: 'fig/hero-2-h9.webp', heroM: 'fig/hero-2-h9.webp', pos: '62% 50%', posM: '70% 50%' },
    { id: 'tank', name: 'TANK', en: 'Luxury off-roaders built to go anywhere', ar: 'سيارات دفع رباعي فاخرة تصل إلى أي مكان',
      logo: 'url(assets/img/2439a505f52f3cc0.png) 98.408% 40.991% / 191.650% 120% no-repeat', ratio: '91 / 13',
      hero: 'fig/hero-2-tank-ridge.webp', heroM: 'fig/hero-2-tank-ridge.webp', pos: '60% 50%', posM: '62% 50%' },
    { id: 'wey', name: 'WEY', en: 'Premium new-energy SUVs', ar: 'سيارات SUV فاخرة بالطاقة الجديدة',
      logo: 'url(assets/icons/wey.svg) center / contain no-repeat', ratio: '102 / 13',
      hero: 'fig/hero-3-v9x-studio.webp', heroM: 'fig/hero-3-v9x-studio.webp', pos: '55% 50%', posM: '58% 50%' },
    { id: 'poer', name: 'POER', en: 'High-performance pickups', ar: 'بيك أب عالية الأداء',
      logo: 'url(assets/img/86637ee9748608b6.webp) 41.176% 42.308% / 115.315% 533.333% no-repeat', ratio: '79 / 13',
      hero: 'fig/brand-poer-d.jpg', heroM: 'fig/brand-poer-d.jpg', pos: '50% 45%', posM: '45% 50%' },
    { id: 'ora', name: 'ORA', en: 'Electric cars with character', ar: 'سيارات كهربائية بشخصية مميزة',
      logo: 'url(assets/icons/ora.svg) center / contain no-repeat', ratio: '73 / 13',
      hero: 'fig/brand-ora.jpg', heroM: 'fig/brand-ora.jpg', pos: '60% 55%', posM: '68% 55%' },
    { id: 'wingle', name: 'WINGLE', en: 'Tough, dependable work pickups', ar: 'بيك أب عملية قوية يُعتمد عليها',
      logo: 'url(assets/img/d4f2bd2a33c00a92.png) 10.685% 52.724% / 124.031% 318.846% no-repeat', ratio: '94 / 12',
      hero: 'fig/brand-wingle-m.jpg', heroM: 'fig/brand-wingle-m.jpg', pos: '50% 62%', posM: '62% 50%' },
  ];
  // name: as shown under the brand logo; full: with the brand, for labels and titles
  var MODELS = [
    { id: 'v7', brand: 'haval', name: 'V7', full: 'HAVAL V7', body: 'offroad', pt: ['ice', 'phev'], href: 'Model.dc.html?m=v7' },
    { id: 'h6', brand: 'haval', name: 'H6', full: 'HAVAL H6', body: 'city', pt: ['ice', 'hev'] },
    { id: 'h6gt', brand: 'haval', name: 'H6 GT', full: 'HAVAL H6 GT', body: 'crossover', pt: ['ice'] },
    { id: 'jolion', brand: 'haval', name: 'Jolion', full: 'HAVAL Jolion', body: 'crossover', pt: ['ice'] },
    { id: 'jolion-max', brand: 'haval', name: 'Jolion Max', full: 'HAVAL Jolion Max', body: 'city', pt: ['ice'] },
    { id: 'h7', brand: 'haval', name: 'H7', full: 'HAVAL H7', body: 'city', pt: ['ice', 'hev'] },
    { id: 'h9', brand: 'haval', name: 'H9', full: 'HAVAL H9', body: 'offroad', pt: ['ice', 'diesel'] },
    { id: 'tank300', brand: 'tank', name: 'TANK 300', full: 'TANK 300', body: 'offroad', pt: ['ice', 'hev'] },
    { id: 'tank500', brand: 'tank', name: 'TANK 500', full: 'TANK 500', body: 'offroad', pt: ['ice', 'hev'] },
    { id: 'tank700', brand: 'tank', name: 'TANK 700', full: 'TANK 700', body: 'offroad', pt: ['ice'] },
    { id: 'v9x', brand: 'wey', name: 'V9X', full: 'WEY V9X', body: 'city', pt: ['phev'] },
    { id: 'poer', brand: 'poer', name: 'GWM POER', full: 'GWM POER', body: 'pickup', pt: ['ice', 'diesel'] },
    { id: 'ora5', brand: 'ora', name: 'ORA 5', full: 'ORA 5', body: 'crossover', pt: ['bev'] },
    { id: 'wingle7', brand: 'wingle', name: 'WINGLE 7', full: 'WINGLE 7', body: 'pickup', pt: ['ice'] },
    { id: 'wingle5', brand: 'wingle', name: 'WINGLE 5', full: 'WINGLE 5', body: 'pickup', pt: ['ice'] },
  ];
  MODELS.forEach(function (m) {
    m.img = 'assets/img/own/' + m.id + '.png';
    if (!m.href) m.href = 'Model.dc.html?m=' + m.id;
  });
  BRANDS.forEach(function (b) {
    b.href = b.id === 'haval' ? 'Haval.dc.html' : 'Brand.dc.html?b=' + b.id;
    b.models = MODELS.filter(function (m) { return m.brand === b.id; });
  });
  window.GWM = {
    BODIES: BODIES, PTS: PTS, BRANDS: BRANDS, MODELS: MODELS,
    brand: function (id) { return BRANDS.filter(function (b) { return b.id === id; })[0]; },
    model: function (id) { return MODELS.filter(function (m) { return m.id === id; })[0]; },
    // powertrain names for a card or a list, English and Arabic
    pts: function (ids) { return ids.map(function (p) { return { en: PTS[p][0], ar: PTS[p][2] || PTS[p][0] }; }); },
    param: function (key) { try { return new URLSearchParams(location.search).get(key) || ''; } catch (e) { return ''; } },
  };
})();
