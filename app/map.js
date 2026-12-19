/* A small offline map drawn on a canvas: land, seagrass slow zones, trips, hotspots and the boat.
   No map tiles or outside libraries, so it keeps working at sea without signal. */
(function () {
  'use strict';

  function SeaMap(canvas, opts) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.o = Object.assign({ bounds: [52.55, 24.0, 53.85, 24.95] }, opts || {});
    this.layers = { land: [], zones: [], reserve: [], tracks: [], cells: [], boat: null, route: null };
    this.view = null; this.dirty = true; this.follow = false;
    this.pointers = new Map();
    this.sonar = document.createElement('i'); this.sonar.className = 'sonar'; this.sonar.hidden = true; canvas.parentNode.appendChild(this.sonar);
    this._bind();
    this.resize();
    this.fit(this.o.bounds);
    const loop = () => { if (!this.c.isConnected) return; if (this.dirty) this.draw(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  SeaMap.prototype.resize = function () {
    const r = this.c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    this.w = Math.max(50, r.width); this.h = Math.max(50, r.height); this.dpr = dpr;
    this.c.width = Math.round(this.w * dpr); this.c.height = Math.round(this.h * dpr);
    this.dirty = true;
  };

  // equirectangular projection around the view centre
  SeaMap.prototype.k = function () { return Math.cos(this.view.lat * Math.PI / 180); };
  SeaMap.prototype.toPx = function (lon, lat) {
    const v = this.view; return [this.w / 2 + (lon - v.lon) * this.k() * v.s, this.h / 2 - (lat - v.lat) * v.s];
  };
  SeaMap.prototype.toLL = function (x, y) {
    const v = this.view; return [v.lon + (x - this.w / 2) / (this.k() * v.s), v.lat - (y - this.h / 2) / v.s];
  };
  SeaMap.prototype.fit = function (b, pad) {
    pad = pad == null ? 16 : pad;
    const lat = (b[1] + b[3]) / 2, k = Math.cos(lat * Math.PI / 180);
    const s = Math.min((this.w - 2 * pad) / ((b[2] - b[0]) * k || 1e-6), (this.h - 2 * pad) / ((b[3] - b[1]) || 1e-6));
    this.view = { lon: (b[0] + b[2]) / 2, lat, s: Math.min(s, 2e5) }; this.dirty = true;
  };
  SeaMap.prototype.zoom = function (f, x, y) {
    x = x == null ? this.w / 2 : x; y = y == null ? this.h / 2 : y;
    const before = this.toLL(x, y);
    this.view.s = Math.max(200, Math.min(4e5, this.view.s * f));
    const after = this.toLL(x, y);
    this.view.lon += before[0] - after[0]; this.view.lat += before[1] - after[1];
    this.dirty = true;
  };
  SeaMap.prototype.centerOn = function (lon, lat) { this.view.lon = lon; this.view.lat = lat; this.dirty = true; };

  SeaMap.prototype._bind = function () {
    const c = this.c;
    c.style.touchAction = 'none';
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); this.pointers.set(e.pointerId, [e.offsetX, e.offsetY]); this.follow = false; });
    c.addEventListener('pointermove', e => {
      if (!this.pointers.has(e.pointerId)) return;
      const prev = this.pointers.get(e.pointerId), now = [e.offsetX, e.offsetY];
      if (this.pointers.size === 1) {
        const k = this.k();
        this.view.lon -= (now[0] - prev[0]) / (k * this.view.s); this.view.lat += (now[1] - prev[1]) / this.view.s; this.dirty = true;
      } else if (this.pointers.size === 2) {
        const pts = [...this.pointers.values()], other = pts.find(p => p !== prev) || pts[0];
        const d0 = Math.hypot(prev[0] - other[0], prev[1] - other[1]), d1 = Math.hypot(now[0] - other[0], now[1] - other[1]);
        if (d0 > 0) this.zoom(d1 / d0, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2);
      }
      this.pointers.set(e.pointerId, now);
    });
    const up = e => this.pointers.delete(e.pointerId);
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(e.deltaY < 0 ? 1.25 : 0.8, e.offsetX, e.offsetY); }, { passive: false });
    this._ro = new ResizeObserver(() => { const v = this.view; this.resize(); if (v) this.view = v; });
    this._ro.observe(c);
  };

  function eachPolygon(geom, fn) {
    if (!geom) return;
    if (geom.type === 'Polygon') fn(geom.coordinates);
    else if (geom.type === 'MultiPolygon') geom.coordinates.forEach(fn);
    else if (geom.type === 'GeometryCollection') geom.geometries.forEach(g => eachPolygon(g, fn));
  }

  SeaMap.prototype._poly = function (rings) {
    const ctx = this.ctx;
    rings.forEach(ring => {
      ring.forEach((p, i) => { const q = this.toPx(p[0], p[1]); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
      ctx.closePath();
    });
  };

  SeaMap.prototype.draw = function () {
    this.dirty = false;
    const ctx = this.ctx, L = this.layers, css = getComputedStyle(this.c), C = n => css.getPropertyValue('--map-' + n).trim();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = C('sea'); ctx.fillRect(0, 0, this.w, this.h);
    // subtle nautical lat/lon grid
    ctx.strokeStyle = 'rgba(148,163,184,0.08)'; ctx.lineWidth = 1;
    const tl = this.toLL(0, 0), br = this.toLL(this.w, this.h), step = 0.1;
    for (let lon = Math.floor(tl[0] / step) * step; lon <= br[0]; lon += step) {
      const p = this.toPx(lon, tl[1]); ctx.beginPath(); ctx.moveTo(p[0], 0); ctx.lineTo(p[0], this.h); ctx.stroke();
    }
    for (let lat = Math.floor(br[1] / step) * step; lat <= tl[1]; lat += step) {
      const p = this.toPx(tl[0], lat); ctx.beginPath(); ctx.moveTo(0, p[1]); ctx.lineTo(this.w, p[1]); ctx.stroke();
    }
    // land
    ctx.fillStyle = C('land'); ctx.strokeStyle = C('coast'); ctx.lineWidth = 1;
    L.land.forEach(f => eachPolygon(f.geometry, rings => { ctx.beginPath(); this._poly(rings); ctx.fill('evenodd'); ctx.stroke(); }));
    // reserve outline
    ctx.setLineDash([6, 4]); ctx.strokeStyle = C('reserve'); ctx.lineWidth = 1.5;
    L.reserve.forEach(f => eachPolygon(f.geometry, rings => { ctx.beginPath(); this._poly(rings); ctx.stroke(); }));
    ctx.setLineDash([]);
    // seagrass slow zones
    ctx.fillStyle = C('zone'); ctx.strokeStyle = C('zone-line'); ctx.lineWidth = 1;
    L.zones.forEach(f => eachPolygon(f.geometry, rings => { ctx.beginPath(); this._poly(rings); ctx.fill('evenodd'); ctx.stroke(); }));
    // key marine area labels
    ctx.font = '600 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = C('ink'); ctx.globalAlpha = 0.65;
    [['Marawah', 53.25, 24.30], ['Bu Tinah', 53.05, 24.62], ['Al Mirfa', 53.48, 24.10]].forEach(([name, lon, lat]) => {
      const p = this.toPx(lon, lat);
      if (p[0] > 20 && p[0] < this.w - 20 && p[1] > 20 && p[1] < this.h - 20) ctx.fillText(name, p[0], p[1]);
    });
    // subtle mainland region label
    const rtlRegion = document.body.dir === 'rtl';
    const rp = this.toPx(53.42, 24.01);
    if (rp[0] > 40 && rp[0] < this.w - 40 && rp[1] > 20 && rp[1] < this.h - 16) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.font = '600 10px system-ui, sans-serif';
      ctx.fillText(rtlRegion ? 'ساحل الظفرة' : 'A L   D H A F R A   C O A S T', rp[0], rp[1]);
    }
    ctx.globalAlpha = 1;
    // hotspot cells
    L.cells.forEach(cell => {
      const a = this.toPx(cell.lon0, cell.lat1), b = this.toPx(cell.lon1, cell.lat0);
      ctx.fillStyle = cell.color; ctx.fillRect(a[0], a[1], Math.max(2, b[0] - a[0]), Math.max(2, b[1] - a[1]));
    });
    // planned route
    if (L.route) { ctx.setLineDash([4, 4]); ctx.strokeStyle = C('track'); ctx.lineWidth = 2; ctx.beginPath(); L.route.forEach((p, i) => { const q = this.toPx(p[0], p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.setLineDash([]); }
    // tracks: red where the boat was speeding inside a zone
    L.tracks.forEach(t => {
      for (let i = 1; i < t.length; i++) {
        const a = t[i - 1], b = t[i], p = this.toPx(a.lon, a.lat), q = this.toPx(b.lon, b.lat);
        ctx.strokeStyle = b.over ? C('over') : b.inZone ? C('zone-line') : C('track'); ctx.lineWidth = b.over ? 4 : 2.5;
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      }
    });
    // boat
    this.sonar.hidden = !L.boat;
    if (L.boat) {
      const p = this.toPx(L.boat.lon, L.boat.lat);
      this.sonar.style.translate = p[0] + 'px ' + p[1] + 'px'; this.sonar.classList.toggle('over', !!L.boat.over);
      if (L.boat.acc) { const r = L.boat.acc * this.view.s / 111320; if (r > 4 && r < this.w) { ctx.fillStyle = 'rgba(11,79,108,0.12)'; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); } }
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(((L.boat.heading || 0) * Math.PI) / 180);
      ctx.fillStyle = L.boat.over ? C('over') : C('boat'); ctx.strokeStyle = C('boat-edge'); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(8, 9); ctx.lineTo(0, 5); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // scale bar
    const m = this._niceMetres(90 / this.view.s * 111320), px = m / 111320 * this.view.s;
    ctx.fillStyle = C('scale'); ctx.fillRect(8, this.h - 26, px + 16, 18);
    ctx.strokeStyle = C('ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(16, this.h - 12); ctx.lineTo(16 + px, this.h - 12); ctx.stroke();
    const [um, ukm, rtl] = this.o.units ? this.o.units() : ['m', 'km', false];
    ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.textAlign = 'left'; ctx.fillStyle = C('ink'); ctx.font = '11px system-ui, sans-serif'; ctx.fillText(m >= 1000 ? (m / 1000) + ' ' + ukm : m + ' ' + um, 18, this.h - 15);
  };
  SeaMap.prototype._niceMetres = function (m) { const e = Math.pow(10, Math.floor(Math.log10(m))), f = m / e; return (f >= 5 ? 5 : f >= 2 ? 2 : 1) * e; };
  SeaMap.prototype.set = function (name, value) { this.layers[name] = value; this.dirty = true; };
  SeaMap.prototype.destroy = function () { if (this._ro) this._ro.disconnect(); };

  window.SeaMap = SeaMap;
  window.eachPolygon = eachPolygon;
})();
