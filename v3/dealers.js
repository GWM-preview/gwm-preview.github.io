/* Dealers page: live map (Leaflet + Esri World Street Map: full-colour, bilingual labels, no API key).
   The page component owns all state; this controller only draws markers and reports clicks back. */
(function () {
  const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
  const STREETS = ESRI + 'World_Street_Map/MapServer/tile/{z}/{y}/{x}';
  const ATTR = 'Tiles &copy; <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a>, HERE, Garmin, &copy; OpenStreetMap contributors';
  const CITY_ZOOM = 9;   // below this, locations are grouped per city

  function create(el, onPick) {
    const L = window.L;
    const map = L.map(el, { zoomControl: false, attributionControl: true, scrollWheelZoom: true, wheelPxPerZoomLevel: 90, worldCopyJump: false, minZoom: 3, maxZoom: 18 });
    map.attributionControl.setPrefix(false);
    L.control.zoom({ position: 'topright' }).addTo(map);
    // Wheel and trackpad pinch zoom the map as soon as the pointer is over it

    let theme = '', tiles = null, layer = L.layerGroup().addTo(map), data = null, selected = null, lastFit = '';

    const pinIcon = (on, label) => L.divIcon({
      className: 'dl-pin' + (on ? ' is-on' : ''),
      html: '<span class="dl-pin-dot"></span>' + (on && label ? '<span class="dl-pin-label">' + label + '</span>' : ''),
      iconSize: [28, 28], iconAnchor: [14, 14],
    });
    const clusterIcon = (n, name) => L.divIcon({
      className: 'dl-cluster',
      html: '<span class="dl-cluster-n">' + n + '</span><span class="dl-cluster-name">' + name + '</span>',
      iconSize: [40, 40], iconAnchor: [20, 20],
    });
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    const hidden = () => el.clientWidth === 0;
    function draw() {
      if (!data || hidden()) return;
      layer.clearLayers();
      const z = map.getZoom();
      const all = data.countries.length && z < 6 ? data.countries : z < CITY_ZOOM ? data.cities : null;
      if (all) {
        // Only bubbles whose real place is on screen; ones outside the view are not pulled in to the edge
        const view = map.getBounds();
        const gs = all.filter((g) => view.contains([g.lat, g.lon]));
        // Nearby bubbles (Lebanon / Syria, Bahrain / Qatar…) would cover each other: push them apart on screen
        const pts = gs.map((g) => map.latLngToLayerPoint([g.lat, g.lon]));
        const MIN = el.clientWidth < 600 ? 76 : 62;   // bubble + its name label
        const tl = map.containerPointToLayerPoint([44, 40]), br = map.containerPointToLayerPoint([el.clientWidth - 44, el.clientHeight - 40]);
        for (let it = 0; it < 60; it++) {
          let moved = false;
          for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
            const a = pts[i], b = pts[j]; let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy);
            if (d < MIN) { if (d < 0.5) { dx = 1; dy = 0; } const k = (MIN - d) / 2 / Math.hypot(dx, dy); a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; moved = true; }
          }
          pts.forEach((p) => { p.x = Math.min(br.x, Math.max(tl.x, p.x)); p.y = Math.min(br.y, Math.max(tl.y, p.y)); });
          if (!moved) break;
        }
        gs.forEach((g, i) => {
          const m = L.marker(map.layerPointToLatLng(pts[i]), { icon: clusterIcon(g.n, esc(g.name)), keyboard: true, title: g.name, riseOnHover: true });
          m.on('click', () => g.country ? onPick({ country: g.country }) : map.flyTo([g.lat, g.lon], CITY_ZOOM + 2, { duration: 0.8 }));
          layer.addLayer(m);
        });
      } else {
        data.pins.forEach((p) => {
          const on = p.id === selected;
          const m = L.marker([p.lat, p.lon], { icon: pinIcon(on, esc(p.name)), keyboard: true, title: p.name, zIndexOffset: on ? 1000 : 0, riseOnHover: true });
          m.on('click', () => onPick({ id: p.id }));
          layer.addLayer(m);
        });
      }
    }
    map.on('moveend', draw);
    // The map may start hidden (phones open on the list): re-measure whenever the box changes size, and re-fit after it was hidden
    let wasHidden = hidden(); let lastW = el.clientWidth, lastH = el.clientHeight;
    const ro = new ResizeObserver(() => {
      if (hidden()) { wasHidden = true; return; }
      const w = el.clientWidth, h = el.clientHeight;
      map.invalidateSize();
      // First real size, back from hidden, or a clear change of size: frame the results again
      if (data && (wasHidden || Math.abs(w - lastW) > 40 || Math.abs(h - lastH) > 40)) {
        wasHidden = false;
        fit(data.bounds, false);
        if (selected) { const p = data.pins.find((x) => x.id === selected); if (p) map.setView([p.lat, p.lon], 13); }
        draw();
      }
      lastW = w; lastH = h;
    });
    ro.observe(el);

    function fit(bounds, animate) {
      if (!bounds.length || hidden()) return;
      // Phones: keep clear of the back button (top) and the floating bottom bar
      const pad = window.innerWidth < 1024 ? { paddingTopLeft: [48, 72], paddingBottomRight: [48, 112] } : { paddingTopLeft: [40, 56], paddingBottomRight: [40, 64] };
      const opt = { duration: animate ? 0.8 : 0, animate };
      if (bounds.length === 1) map.flyTo(bounds[0], 13, opt);
      else map.flyToBounds(bounds, { ...pad, maxZoom: 12, ...opt });
    }

    return {
      update(next) {
        if (next.theme !== theme) {
          theme = next.theme;
          if (!tiles) tiles = L.tileLayer(STREETS, { attribution: ATTR, maxZoom: 18 }).addTo(map);
          el.dataset.theme = theme;
        }
        data = next;
        const first = lastFit === '';
        if (next.fitKey !== lastFit) { lastFit = next.fitKey; fit(next.bounds, !first); }
        if (next.selected !== selected) {
          selected = next.selected;
          const p = next.pins.find((x) => x.id === selected);
          if (p && !hidden()) map.flyTo([p.lat, p.lon], Math.max(map.getZoom(), 13), { duration: 0.8 });
        }
        draw();
      },
      zoomTo(lat, lon, z) { if (!hidden()) map.flyTo([lat, lon], z, { duration: 0.8 }); },
      destroy() { ro.disconnect(); map.remove(); },
    };
  }

  window.GWMDealerMap = { create };
})();
