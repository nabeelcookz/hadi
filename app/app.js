/* Hadi: slow-down alerts for boats in Al Dhafra's dugong feeding grounds.
   Runs in the browser; trips are stored on this device only. */
(function () {
  'use strict';

  const D = window.HADI_DATA;
  const STORE = 'hadi-v1';
  const KN = 1.943844; // knots per metre per second
  const $app = document.getElementById('app');

  /* ---------- text ---------- */
  const T = {
    en: {
      navSkipper: 'Skipper', navTrips: 'Trips', navRangers: 'Rangers', navAbout: 'About', lang: 'العربية',
      speed: 'Speed', knots: 'knots', limit: 'Limit in feeding zones', status: 'Status',
      outside: 'Outside feeding zones', inside: 'Dugong feeding zone', slowNow: 'SLOW DOWN: dugong feeding area',
      slowSub: 'Dugongs graze here and surface to breathe. Keep below', thanks: 'Thank you for going slow',
      start: 'Start trip', stop: 'End trip', demo: 'Demo trip (simulated GPS)', noGps: 'Location is not available on this device. Use the demo trip to try the app.',
      waiting: 'Waiting for GPS…', gpsAcc: 'GPS accuracy', sound: 'Sound and vibration', centre: 'Follow boat',
      tripSaved: 'Trip saved. See it under Trips.', denied: 'Location permission was refused. Allow it in your browser settings, or use the demo trip.',
      nextZone: 'Nearest feeding zone', inZoneFor: 'In zones', overFor: 'Too fast in zones', alerts: 'Alerts',
      demoNote: 'Simulated trip: positions are generated, not real.',
      unitM: 'm', unitKm: 'km', zoomIn: 'Zoom in', zoomOut: 'Zoom out', fitAll: 'Show whole area', mapSlow: 'Map of seagrass slow zones', toLight: 'Switch to light theme', toDark: 'Switch to dark theme',
      tripsTitle: 'Your trips',
      tripsLead: 'Trips stay on this phone. An exported trip file has times, positions and speeds, and no name, phone number or boat registration. The positions are a GPS path, so the file shows where the boat went, including favourite fishing spots. Share it only if you choose to.',
      tripMapLabel: 'Trip map', nm: 'nautical miles', limitShort: 'limit', kn: 'kn',
      btnMap: 'Map', btnExport: 'Export', btnDelete: 'Delete', topSpeed: 'top speed in zones',
      noTrips: 'No trips yet. Start a trip or a demo trip from the Skipper screen.', exportAll: 'Export all trips',
      confirmDelete: 'Delete this trip from this phone?', exportWarn: 'This file contains the GPS path of the trip, so it shows where the boat went. Export it?',
      pillSim: 'simulated', pillImp: 'imported', secU: 's', minU: 'min',
      rangersTitle: 'Speeding hotspots in feeding zones',
      rangersLead: 'For rangers and the reserve team: each square is about 500 m across. Red squares are where boats went faster than their limit inside a seagrass zone; the darker, the larger the share of readings over the limit.',
      tripsHere: 'Trips on this device: {n} ({r} real, {s} simulated). In this prototype, trips from other phones are added by importing their exported files.',
      importTrips: 'Import trip files', addFleet: 'Add 20 simulated trips', hotMapLabel: 'Hotspot map',
      thSquare: 'Square (centre)', thTrips: 'Trips', thOver: 'Readings over limit', thTop: 'Top speed', ofWord: 'of',
      noHot: 'No trips through feeding zones yet.', couldNotRead: 'Could not read {f}', imported: 'Trips imported: {n}',
      allDeleted: 'All trips deleted.', storageFull: 'Storage is full: export and delete some trips.', confirmWipe: 'Delete all trips on this phone?',
      aboutTitle: 'About Hadi',
      aboutLead: 'Hadi (هادي, "slow and calm") warns skippers when they cross seagrass beds where dugongs feed around the Marawah Marine Biosphere Reserve, and shows rangers where boats speed through them.',
      dugongAlt: 'Dugong grazing on shallow seagrass in clear coastal waters',
      dugongCap: 'Abu Dhabi is home to about 3,000 dugongs, mostly in the Marawah Marine Biosphere Reserve and Al Yasat. They feed only on shallow seagrass and surface every few minutes to breathe.',
      zonesTitle: 'Where the zones come from',
      zonesP1: 'Seagrass beds from the <b>Allen Coral Atlas</b> benthic habitat map ({src}), processed in Google Earth Engine: seagrass pixels resampled to {scale} m, widened by about {buf} m so that nearby beds join into one zone, simplified, and patches under {min} km² dropped.',
      zonesP2: '<b>{n}</b> zones covering <b>{km} km²</b> in the study area ({bounds}). Seagrass mapped inside the area: about {sg} km².',
      zonesP3: 'Script: <code>gee/zones.js</code> in the repository. Data processed {made}.',
      limitsTitle: 'Limits',
      lim1: '<b>Seagrass is not the same as dugongs.</b> Zones show where dugongs can feed, not where they are now.',
      lim2: 'The habitat map comes from satellite images and has errors, especially in deeper or murky water.',
      lim3: 'The {k}-knot limit is our suggestion, not an official rule. It can be changed on the Skipper screen.',
      lim4: 'Phone GPS speed can be off by a knot or two; the app waits for two readings over the limit before warning.',
      lim5: '<b>Not for navigation.</b> The map has no depths, channels or hazards.',
      lim6: 'Trips are saved on the phone only; there is no shared server yet.',
      settingsTitle: 'Settings on this phone', wipeBtn: 'Delete all trips',
      keepAwakeOn: 'Screen kept on during the trip', keepAwakeOff: 'This browser cannot keep the screen on: keep the phone unlocked with the app open.',
      limitHint: 'Our suggested limit is 7 knots.'
    },
    ar: {
      navSkipper: 'الربّان', navTrips: 'الرحلات', navRangers: 'الحرّاس', navAbout: 'عن التطبيق', lang: 'English',
      speed: 'السرعة', knots: 'عقدة', limit: 'الحد في مناطق الرعي', status: 'الحالة',
      outside: 'خارج مناطق رعي الأطوم', inside: 'منطقة رعي الأطوم', slowNow: 'خفّف السرعة: منطقة رعي الأطوم',
      slowSub: 'الأطوم يرعى هنا ويصعد للتنفس. حافظ على سرعة أقل من', thanks: 'شكراً لتخفيف السرعة',
      start: 'ابدأ الرحلة', stop: 'أنهِ الرحلة', demo: 'رحلة تجريبية (موقع محاكى)', noGps: 'الموقع غير متاح على هذا الجهاز. استخدم الرحلة التجريبية.',
      waiting: 'بانتظار تحديد الموقع…', gpsAcc: 'دقة الموقع', sound: 'الصوت والاهتزاز', centre: 'تتبّع القارب',
      tripSaved: 'حُفظت الرحلة. تجدها في الرحلات.', denied: 'رُفض إذن الموقع. اسمح به من إعدادات المتصفح أو استخدم الرحلة التجريبية.',
      nextZone: 'أقرب منطقة رعي', inZoneFor: 'داخل المناطق', overFor: 'سرعة زائدة في المناطق', alerts: 'التنبيهات',
      demoNote: 'رحلة محاكاة: المواقع مولّدة وليست حقيقية.',
      unitM: 'م', unitKm: 'كم', zoomIn: 'تكبير', zoomOut: 'تصغير', fitAll: 'عرض المنطقة كاملة', mapSlow: 'خريطة مناطق التهدئة في الأعشاب البحرية', toLight: 'التبديل إلى المظهر الفاتح', toDark: 'التبديل إلى المظهر الداكن',
      tripsTitle: 'رحلاتك',
      tripsLead: 'تبقى الرحلات على هذا الهاتف. ملف الرحلة المُصدَّر فيه الأوقات والمواقع والسرعات، ولا يحتوي اسماً ولا رقم هاتف ولا رقم تسجيل القارب. المواقع هي مسار GPS، فالملف يُظهر أين ذهب القارب، بما في ذلك أماكن الصيد المفضلة. لا تشاركه إلا إن اخترت ذلك.',
      tripMapLabel: 'خريطة الرحلة', nm: 'ميل بحري', limitShort: 'الحد', kn: 'عقدة',
      btnMap: 'الخريطة', btnExport: 'تصدير', btnDelete: 'حذف', topSpeed: 'أعلى سرعة في المناطق',
      noTrips: 'لا توجد رحلات بعد. ابدأ رحلة أو رحلة تجريبية من شاشة الربّان.', exportAll: 'تصدير كل الرحلات',
      confirmDelete: 'حذف هذه الرحلة من هذا الهاتف؟', exportWarn: 'يحتوي هذا الملف على مسار GPS للرحلة، فهو يُظهر أين ذهب القارب. هل تريد تصديره؟',
      pillSim: 'محاكاة', pillImp: 'مستورد', secU: 'ث', minU: 'د',
      rangersTitle: 'بؤر السرعة الزائدة في مناطق الرعي',
      rangersLead: 'للحرّاس وفريق المحمية: عرض كل مربع نحو 500 م. المربعات الحمراء هي الأماكن التي تجاوزت فيها القوارب حدّها داخل منطقة أعشاب بحرية، وكلما اشتدّ لونها زادت نسبة القراءات فوق الحد.',
      tripsHere: 'الرحلات على هذا الجهاز: {n} ({r} حقيقية، {s} محاكاة). في هذا النموذج تُضاف رحلات الهواتف الأخرى باستيراد ملفاتها المُصدَّرة.',
      importTrips: 'استيراد ملفات الرحلات', addFleet: 'إضافة 20 رحلة محاكاة', hotMapLabel: 'خريطة البؤر',
      thSquare: 'المربع (المركز)', thTrips: 'الرحلات', thOver: 'قراءات فوق الحد', thTop: 'أعلى سرعة', ofWord: 'من',
      noHot: 'لا توجد رحلات عبر مناطق الرعي بعد.', couldNotRead: 'تعذّرت قراءة {f}', imported: 'الرحلات المستوردة: {n}',
      allDeleted: 'حُذفت كل الرحلات.', storageFull: 'المساحة ممتلئة: صدّر بعض الرحلات واحذفها.', confirmWipe: 'حذف كل الرحلات على هذا الهاتف؟',
      aboutTitle: 'عن هادي',
      aboutLead: 'هادي ("هادئ وبطيء") ينبّه الربابنة عندما يعبرون أعشاباً بحرية يرعى فيها الأطوم حول محمية مروح للمحيط الحيوي البحرية، ويُري الحرّاس أين تسرع القوارب فيها.',
      dugongAlt: 'أطوم يرعى على أعشاب بحرية في مياه ساحلية ضحلة صافية',
      dugongCap: 'تضم أبوظبي نحو 3,000 من الأطوم، معظمها في محمية مروح للمحيط الحيوي البحرية والياسات. يتغذى الأطوم على الأعشاب البحرية الضحلة فقط ويصعد كل بضع دقائق ليتنفس.',
      zonesTitle: 'من أين تأتي المناطق',
      zonesP1: 'أعشاب بحرية من خريطة الموائل القاعية في <b>أطلس الشعاب المرجانية</b> (Allen Coral Atlas)، معالَجة في Google Earth Engine: أُعيدت عينة بكسلات الأعشاب إلى {scale} م، ووُسّعت بنحو {buf} م لتتصل الرقع القريبة في منطقة واحدة، ثم بُسّطت، وحُذفت الرقع الأصغر من {min} كم².',
      zonesP2: '<b>{n}</b> منطقة تغطي <b>{km} كم²</b> في منطقة الدراسة ({bounds}). مساحة الأعشاب المرسومة داخل المنطقة نحو {sg} كم².',
      zonesP3: 'السكربت: <code>gee/zones.js</code> في المستودع. تاريخ معالجة البيانات: {made}.',
      limitsTitle: 'حدود التطبيق',
      lim1: '<b>الأعشاب البحرية ليست الأطوم نفسه.</b> المناطق تُظهر أين يمكن أن يرعى الأطوم، لا أين هو الآن.',
      lim2: 'تأتي خريطة الموائل من صور الأقمار الصناعية وفيها أخطاء، خاصة في المياه الأعمق أو العكرة.',
      lim3: 'حد {k} عقدة اقتراح منا وليس قاعدة رسمية. يمكن تغييره من شاشة الربّان.',
      lim4: 'قد تخطئ سرعة GPS في الهاتف بعقدة أو عقدتين، لذلك ينتظر التطبيق قراءتين فوق الحد قبل التنبيه.',
      lim5: '<b>ليس للملاحة.</b> الخريطة بلا أعماق أو قنوات أو مخاطر.',
      lim6: 'تُحفظ الرحلات على الهاتف فقط، ولا يوجد خادم مشترك بعد.',
      settingsTitle: 'إعدادات هذا الهاتف', wipeBtn: 'حذف كل الرحلات',
      keepAwakeOn: 'تبقى الشاشة مضاءة أثناء الرحلة', keepAwakeOff: 'لا يستطيع هذا المتصفح إبقاء الشاشة مضاءة: أبقِ الهاتف مفتوحاً والتطبيق ظاهراً.',
      limitHint: 'الحد الذي نقترحه هو 7 عقد.'
    }
  };

  /* ---------- storage ---------- */
  function load() { try { return JSON.parse(localStorage.getItem(STORE)) || null; } catch (e) { return null; } }
  let db = load() || { lang: 'en', limitKn: 7, sound: true, trips: [] };
  db.trips = db.trips || []; db.limitKn = db.limitKn || 7;
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(db)); return true; }
    catch (e) { toast(tr('storageFull')); return false; }
  }
  const tr = k => (T[db.lang] || T.en)[k] || T.en[k] || k;
  const trf = (k, o) => Object.keys(o || {}).reduce((t, x) => t.split('{' + x + '}').join(o[x]), tr(k));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
  const fmtDT = ms => new Date(ms).toLocaleString(db.lang === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const mins = s => s < 60 ? Math.round(s) + ' ' + tr('secU') : Math.round(s / 60) + ' ' + tr('minU');

  /* ---------- geometry ---------- */
  function hav(a, b) {
    const R = 6371008.8, r = Math.PI / 180, dLat = (b[1] - a[1]) * r, dLon = (b[0] - a[0]) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function bearing(a, b) {
    const r = Math.PI / 180, y = Math.sin((b[0] - a[0]) * r) * Math.cos(b[1] * r);
    const x = Math.cos(a[1] * r) * Math.sin(b[1] * r) - Math.sin(a[1] * r) * Math.cos(b[1] * r) * Math.cos((b[0] - a[0]) * r);
    return (Math.atan2(y, x) / r + 360) % 360;
  }
  function inRing(pt, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  // index each zone polygon with its bounding box for a fast check
  const POLYS = [];
  (D.zones.features || []).forEach((f, idx) => eachPolygon(f.geometry, rings => {
    let b = [180, 90, -180, -90];
    rings[0].forEach(p => { b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; });
    POLYS.push({ rings, b, idx });
  }));
  function zoneAt(lon, lat) {
    for (const P of POLYS) {
      if (lon < P.b[0] || lon > P.b[2] || lat < P.b[1] || lat > P.b[3]) continue;
      if (inRing([lon, lat], P.rings[0]) && !P.rings.slice(1).some(h => inRing([lon, lat], h))) return P;
    }
    return null;
  }
  function nearestZone(lon, lat) {
    let best = null, bd = Infinity;
    for (const P of POLYS) {
      const cx = Math.max(P.b[0], Math.min(lon, P.b[2])), cy = Math.max(P.b[1], Math.min(lat, P.b[3]));
      if (hav([lon, lat], [cx, cy]) > bd) continue;
      const ring = P.rings[0], step = Math.max(1, Math.floor(ring.length / 60));
      for (let i = 0; i < ring.length; i += step) { const d = hav([lon, lat], ring[i]); if (d < bd) { bd = d; best = ring[i]; } }
    }
    return best ? { d: bd, at: best } : null;
  }

  /* ---------- alert sound ---------- */
  let audio = null;
  function beep() {
    if (!db.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.35].forEach(t0 => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = 'square'; o.frequency.value = 880; g.gain.value = 0.0001;
        o.connect(g); g.connect(audio.destination);
        const t = audio.currentTime + t0; g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        o.start(t); o.stop(t + 0.3);
      });
    } catch (e) { /* sound not available */ }
    if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
  }

  /* ---------- trip engine ---------- */
  let wake = null;
  async function holdScreen() {
    try {
      if (!('wakeLock' in navigator)) return;
      if (wake) return;
      wake = await navigator.wakeLock.request('screen');
      wake.addEventListener('release', () => { wake = null; paintSkipper(); });
      paintSkipper();
    } catch (e) { wake = null; }
  }
  function releaseScreen() { try { if (wake) wake.release(); } catch (e) { } wake = null; }
  // the browser drops the lock when the page is hidden; take it again when the skipper comes back
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && trip) holdScreen(); });

  let trip = null, watchId = null, simTimer = null, lastFix = null, overCount = 0, lastAlert = 0, map = null;

  function newTrip(kind) {
    return { id: 't' + Date.now().toString(36), kind, start: Date.now(), end: null, limitKn: db.limitKn, pts: [], alerts: 0, simulated: kind === 'demo' };
  }

  function onFix(lon, lat, tMs, speedMs, acc) {
    let kn = speedMs != null && !isNaN(speedMs) ? speedMs * KN : null;
    if (kn == null && lastFix) { const dt = (tMs - lastFix.t) / 1000; if (dt > 0) kn = hav([lastFix.lon, lastFix.lat], [lon, lat]) / dt * KN; }
    kn = kn == null ? 0 : kn;
    const heading = lastFix && hav([lastFix.lon, lastFix.lat], [lon, lat]) > 3 ? bearing([lastFix.lon, lastFix.lat], [lon, lat]) : (lastFix ? lastFix.heading : 0);
    const z = zoneAt(lon, lat), inZone = !!z, over = inZone && kn > db.limitKn;
    // two fixes in a row above the limit before alerting, so one bad GPS reading does not set it off
    overCount = over ? overCount + 1 : 0;
    const alerting = overCount >= 2;
    if (alerting && Date.now() - lastAlert > 20000) { lastAlert = Date.now(); beep(); if (trip) trip.alerts++; }
    lastFix = { lon, lat, t: tMs, kn, heading, inZone, over: alerting, acc };
    if (trip) {
      const prev = trip.pts[trip.pts.length - 1];
      if (!prev || tMs - prev.t >= 4000 || prev.inZone !== inZone || prev.over !== alerting) {
        trip.pts.push({ t: tMs, lon: +lon.toFixed(5), lat: +lat.toFixed(5), kn: +kn.toFixed(1), inZone, over: alerting });
      }
    }
    paintSkipper();
  }

  function startGps() {
    if (!('geolocation' in navigator)) { toast(tr('noGps')); return; }
    stopAll();
    trip = newTrip('gps'); lastFix = null; overCount = 0; beepUnlock(); holdScreen();
    watchId = navigator.geolocation.watchPosition(
      p => onFix(p.coords.longitude, p.coords.latitude, p.timestamp || Date.now(), p.coords.speed, p.coords.accuracy),
      err => { toast(err.code === 1 ? tr('denied') : tr('noGps')); },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 }
    );
    if (map) map.follow = true;
    paintSkipper();
  }

  // Demo: a boat crosses the largest feeding zone at speed, is warned, slows, then speeds up after leaving.
  function demoRoute() {
    // pick the biggest zone that is a short crossing (under about 10 km wide), so the demo stays short
    const bboxOf = f => { let b = [180, 90, -180, -90]; eachPolygon(f.geometry, r => r[0].forEach(p => { b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; })); return b; };
    const cands = (D.zones.features || []).map(f => ({ f, b: bboxOf(f) })).filter(x => x.b[2] - x.b[0] > 0.02 && x.b[2] - x.b[0] < 0.1)
      .sort((x, y) => (y.f.properties.a || 0) - (x.f.properties.a || 0));
    const pick = cands[0] || { b: bboxOf(D.zones.features[0]) };
    const b = pick.b;
    const cy = (b[1] + b[3]) / 2;
    // find a latitude line through the zone that really crosses it
    let lat = cy;
    for (let k = 0; k < 20; k++) { const l = b[1] + (b[3] - b[1]) * (0.5 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.04); if (zoneAt((b[0] + b[2]) / 2, l)) { lat = l; break; } }
    return [[b[0] - 0.025, lat - 0.004], [b[2] + 0.025, lat + 0.004]];
  }
  function startDemo() {
    stopAll();
    trip = newTrip('demo'); lastFix = null; overCount = 0; beepUnlock(); holdScreen();
    const route = demoRoute(), total = hav(route[0], route[1]);
    let pos = 0, t = Date.now(), kn = 22, calm = 0;
    if (map) { map.set('route', route); map.follow = true; }
    toast(tr('demoNote'));
    const stepM = total / 110; // the demo always takes about 110 steps; time moves on by how long each step takes at that speed
    simTimer = setInterval(() => {
      const f = pos / total, lon = route[0][0] + (route[1][0] - route[0][0]) * f, lat = route[0][1] + (route[1][1] - route[0][1]) * f;
      const z = zoneAt(lon, lat);
      // the skipper reacts about 3 ticks after the alert, then keeps it slow until out of the zone
      if (lastFix && lastFix.over) calm++;
      kn = z ? (calm >= 3 ? 5 : 22) : (calm > 0 && !z ? 22 : kn);
      if (!z && calm) calm = 0;
      onFix(lon, lat, t, kn / KN, 8);
      pos += stepM; t += stepM / (kn / KN) * 1000;
      if (pos >= total) { finishTrip(); }
    }, 350);
    paintSkipper();
  }
  function beepUnlock() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) { } }

  function stopAll() {
    if (watchId != null && navigator.geolocation) navigator.geolocation.clearWatch(watchId);
    watchId = null; if (simTimer) clearInterval(simTimer); simTimer = null;
    releaseScreen();
  }
  function finishTrip() {
    stopAll();
    if (trip && trip.pts.length > 1) { trip.end = trip.pts[trip.pts.length - 1].t; db.trips.unshift(trip); save(); toast(tr('tripSaved')); }
    trip = null; lastFix = null; overCount = 0;
    if (map) map.set('route', null);
    paintSkipper();
  }

  function summary(t) {
    let inZ = 0, over = 0, dist = 0, maxIn = 0;
    for (let i = 1; i < t.pts.length; i++) {
      const a = t.pts[i - 1], b = t.pts[i], dt = (b.t - a.t) / 1000;
      dist += hav([a.lon, a.lat], [b.lon, b.lat]);
      if (b.inZone) { inZ += dt; maxIn = Math.max(maxIn, b.kn); }
      if (b.over) over += dt;
    }
    return { inZ, over, dist, maxIn, mins: (t.pts[t.pts.length - 1].t - t.pts[0].t) / 1000 };
  }

  /* ---------- views ---------- */
  function setNav(v) {
    document.querySelectorAll('.tabs a').forEach(a => a.dataset.v === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = tr(el.dataset.i18n); });
    document.getElementById('lang').textContent = tr('lang');
    document.documentElement.lang = db.lang; document.body.dir = db.lang === 'ar' ? 'rtl' : 'ltr';
    paintTheme();
  }

  function paintTheme() {
    const dark = document.documentElement.dataset.theme !== 'light', b = document.getElementById('theme');
    b.setAttribute('aria-label', tr(dark ? 'toLight' : 'toDark')); b.title = b.getAttribute('aria-label');
    document.querySelector('meta[name=theme-color]').content = dark ? '#06090f' : '#f4f6f9';
    if (map) map.dirty = true;
  }

  function mountMap(el, opts) {
    if (map) map.destroy();
    map = new SeaMap(el, Object.assign({ units: () => [tr('unitM'), tr('unitKm'), db.lang === 'ar'] }, opts));
    map.set('land', (D.land && D.land.features) || []);
    map.set('zones', D.zones.features || []);
    map.set('reserve', (D.reserve && D.reserve.features) || []);
    return map;
  }
  function mapControls() {
    return `<div class="mapctl"><button type="button" data-z="1.6" aria-label="${tr('zoomIn')}" title="${tr('zoomIn')}">+</button><button type="button" data-z="0.625" aria-label="${tr('zoomOut')}" title="${tr('zoomOut')}">−</button><button type="button" data-z="fit" aria-label="${tr('fitAll')}" title="${tr('fitAll')}">⤢</button></div>`;
  }
  function bindMapControls() {
    document.querySelectorAll('.mapctl button').forEach(b => b.addEventListener('click', () => {
      if (!map) return;
      if (b.dataset.z === 'fit') { map.follow = false; map.fit(D.meta.bounds); } else map.zoom(+b.dataset.z);
    }));
  }

  function viewSkipper() {
    setNav('skipper');
    $app.innerHTML = `
      <section class="skipper" data-state="safe">
        <div class="dash">
          <div class="big"><div class="label">${tr('speed')}</div>
            <svg class="gauge" viewBox="0 0 120 96" aria-hidden="true"><path class="track" pathLength="100" d="M23 87A52 52 0 1 1 97 87"/><path class="arc" id="arc" pathLength="100" d="M23 87A52 52 0 1 1 97 87"/><path class="mark" id="mark" d="M60 4v12"/></svg>
            <div class="num" id="spd">–</div><div class="unit">${tr('knots')}</div></div>
          <div class="side">
            <div><div class="label">${tr('status')}</div><div id="st" class="st">${tr('outside')}</div></div>
            <div><div class="label">${tr('nextZone')}</div><div id="nz">–</div></div>
            <div><label class="label" for="lim">${tr('limit')}</label>
              <div class="limit"><input id="lim" type="number" min="3" max="20" step="1" inputmode="numeric" value="${db.limitKn}"> <span>${tr('knots')}</span></div><div class="muted small" id="limhint"></div></div>
          </div>
        </div>
        <div class="mapwrap"><canvas id="map" aria-label="${tr('mapSlow')}"></canvas>${mapControls()}</div>
        <p class="muted small" id="gpsinfo"></p>
        <div class="dock">
          <div id="banner" class="banner" aria-live="assertive"></div>
          <div class="btns" id="ctl"></div>
          <label class="chk"><input type="checkbox" id="snd" ${db.sound ? 'checked' : ''}> ${tr('sound')}</label>
        </div>
      </section>`;
    mountMap(document.getElementById('map'));
    bindMapControls();
    document.getElementById('lim').addEventListener('change', e => { const v = parseInt(e.target.value, 10); if (v >= 3 && v <= 20) { db.limitKn = v; save(); paintSkipper(); } else e.target.value = db.limitKn; });
    document.getElementById('snd').addEventListener('change', e => { db.sound = e.target.checked; save(); });
    paintSkipper();
  }

  function paintSkipper() {
    const ctl = document.getElementById('ctl'); if (!ctl) return;
    const running = !!trip;
    const html = running
      ? `<button class="btn danger" id="stop">${tr('stop')}</button>${trip.simulated ? `<span class="pill">${tr('demoNote')}</span>` : ''}`
      : `<button class="btn primary" id="go">${tr('start')}</button><button class="btn" id="demo">${tr('demo')}</button>`;
    if (ctl._html !== html) ctl.innerHTML = ctl._html = html;
    if (running) document.getElementById('stop').onclick = finishTrip;
    else { document.getElementById('go').onclick = startGps; document.getElementById('demo').onclick = startDemo; }
    const f = lastFix, ban = document.getElementById('banner');
    document.getElementById('spd').textContent = f ? f.kn.toFixed(1) : '–';
    document.getElementById('st').textContent = f ? (f.inZone ? tr('inside') : tr('outside')) : (running ? tr('waiting') : tr('outside'));
    document.getElementById('st').className = 'st' + (f && f.inZone ? ' in' : '');
    document.querySelector('.skipper').dataset.state = f && f.over ? 'over' : f && f.inZone ? 'zone' : 'safe';
    // gauge: 270° arc is 100 units; full scale 30 kn, mark sits at the limit
    document.getElementById('arc').style.strokeDashoffset = 100 - Math.min(100, (f ? f.kn : 0) / 30 * 100);
    document.getElementById('mark').style.transform = `rotate(${-135 + db.limitKn / 30 * 270}deg)`;
    const setBan = (cls, h) => { ban.className = cls; if (ban._html !== h) ban.innerHTML = ban._html = h; };
    if (f && f.over) { setBan('banner over', `<b>${tr('slowNow')}</b><span>${tr('slowSub')} ${db.limitKn} ${tr('knots')}.</span>`); }
    else if (f && f.inZone && f.kn <= db.limitKn) { setBan('banner ok', `<b>${tr('inside')}</b><span>${tr('thanks')} · ${f.kn.toFixed(1)} / ${db.limitKn} ${tr('knots')}</span>`); }
    else setBan('banner', '');
    const nz = document.getElementById('nz');
    if (f && !f.inZone) { const n = nearestZone(f.lon, f.lat); nz.textContent = n ? (n.d < 1000 ? Math.round(n.d) + ' ' + tr('unitM') : (n.d / 1000).toFixed(1) + ' ' + tr('unitKm')) : '–'; }
    else nz.textContent = f ? '0 ' + tr('unitM') : '–';
    const info = [];
    if (f && f.acc && !trip?.simulated) info.push(`${tr('gpsAcc')}: ±${Math.round(f.acc)} m`);
    if (trip && !trip.simulated) info.push(wake ? tr('keepAwakeOn') : ('wakeLock' in navigator ? '' : tr('keepAwakeOff')));
    document.getElementById('gpsinfo').textContent = info.filter(Boolean).join(' · ');
    const lh = document.getElementById('limhint'); if (lh) lh.textContent = db.limitKn !== 7 ? tr('limitHint') : '';
    if (map) {
      map.set('tracks', trip ? [trip.pts] : []);
      map.set('boat', f ? { lon: f.lon, lat: f.lat, heading: f.heading, over: f.over, acc: trip && !trip.simulated ? f.acc : 0 } : null);
      if (f && map.follow) { if (map.view.s < 6000) map.view.s = 9000; map.centerOn(f.lon, f.lat); }
    }
  }

  function viewTrips() {
    setNav('trips');
    const rows = db.trips.map(t => { const s = summary(t); return `<li class="card trip">
      <div class="row-head"><div><b>${fmtDT(t.start)}</b> ${t.simulated ? `<span class="pill">${tr('pillSim')}</span>` : ''}${t.imported ? `<span class="pill">${tr('pillImp')}</span>` : ''}
      <div class="muted small">${(s.dist / 1852).toFixed(1)} ${tr('nm')} · ${mins(s.mins)} · ${tr('limitShort')} ${t.limitKn} ${tr('kn')}</div></div>
      <div class="btns"><button class="btn small" data-show="${t.id}">${tr('btnMap')}</button><button class="btn small" data-exp="${t.id}">${tr('btnExport')}</button><button class="btn small danger" data-del="${t.id}">${tr('btnDelete')}</button></div></div>
      <div class="stats"><div><b>${mins(s.inZ)}</b><span>${tr('inZoneFor')}</span></div><div class="${s.over ? 'bad' : ''}"><b>${mins(s.over)}</b><span>${tr('overFor')}</span></div><div><b>${t.alerts}</b><span>${tr('alerts')}</span></div><div><b>${s.maxIn.toFixed(1)} ${tr('kn')}</b><span>${tr('topSpeed')}</span></div></div></li>`; }).join('');
    $app.innerHTML = `<h1>${tr('tripsTitle')}</h1>
      <p class="lead">${tr('tripsLead')}</p>
      <div class="mapwrap short"><canvas id="map" aria-label="${tr('tripMapLabel')}"></canvas>${mapControls()}</div>
      ${rows ? `<ul class="list">${rows}</ul>` : `<div class="empty">${tr('noTrips')}</div>`}
      ${db.trips.length ? `<div class="btns"><button class="btn" id="expall">${tr('exportAll')}</button></div>` : ''}`;
    mountMap(document.getElementById('map')); bindMapControls();
    if (db.trips[0]) showTrip(db.trips[0]);
    $app.querySelectorAll('[data-show]').forEach(b => b.onclick = () => showTrip(db.trips.find(t => t.id === b.dataset.show)));
    $app.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => download([db.trips.find(t => t.id === b.dataset.exp)]));
    $app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (!confirm(tr('confirmDelete'))) return; db.trips = db.trips.filter(t => t.id !== b.dataset.del); save(); viewTrips(); });
    const ea = document.getElementById('expall'); if (ea) ea.onclick = () => download(db.trips);
  }
  function showTrip(t) {
    if (!t || !map) return;
    map.set('tracks', [t.pts]);
    let b = [180, 90, -180, -90]; t.pts.forEach(p => { b = [Math.min(b[0], p.lon), Math.min(b[1], p.lat), Math.max(b[2], p.lon), Math.max(b[3], p.lat)]; });
    map.fit([b[0] - 0.01, b[1] - 0.01, b[2] + 0.01, b[3] + 0.01], 20);
  }
  function download(trips) {
    if (!confirm(tr('exportWarn'))) return;
    const clean = trips.map(t => ({ app: 'hadi', v: 1, kind: t.kind, simulated: !!t.simulated, start: t.start, end: t.end, limitKn: t.limitKn, alerts: t.alerts, pts: t.pts }));
    const blob = new Blob([JSON.stringify({ trips: clean }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `hadi-trips-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* rangers: where do boats go too fast inside feeding zones? */
  const CELL = 0.005; // about 500 m
  function hotspots(trips) {
    const cells = new Map();
    trips.forEach(t => t.pts.forEach((p, i) => {
      if (!p.inZone) return;
      const k = Math.floor(p.lon / CELL) + ':' + Math.floor(p.lat / CELL);
      const c = cells.get(k) || { lon0: Math.floor(p.lon / CELL) * CELL, lat0: Math.floor(p.lat / CELL) * CELL, n: 0, over: 0, maxKn: 0, trips: new Set() };
      c.n++; if (p.over) c.over++; c.maxKn = Math.max(c.maxKn, p.kn); c.trips.add(t.id || t.start);
      cells.set(k, c);
    }));
    return [...cells.values()].map(c => Object.assign(c, { lon1: c.lon0 + CELL, lat1: c.lat0 + CELL, share: c.over / c.n, nTrips: c.trips.size }))
      .sort((a, b) => b.over - a.over || b.n - a.n);
  }
  function viewRangers() {
    setNav('rangers');
    const all = db.trips, real = all.filter(t => !t.simulated);
    const hs = hotspots(all);
    hs.forEach(c => { const a = 0.25 + 0.6 * c.share; c.color = c.over ? `rgba(214,47,47,${a.toFixed(2)})` : 'rgba(31,122,72,0.35)'; });
    $app.innerHTML = `<h1>${tr('rangersTitle')}</h1>
      <p class="lead">${tr('rangersLead')}</p>
      <p class="muted small">${trf('tripsHere', { n: all.length, r: real.length, s: all.length - real.length })}</p>
      <div class="btns"><label class="btn"><input type="file" id="imp" accept="application/json,.json" multiple hidden> ${tr('importTrips')}</label><button class="btn" id="fleet">${tr('addFleet')}</button></div>
      <div class="mapwrap"><canvas id="map" aria-label="${tr('hotMapLabel')}"></canvas>${mapControls()}</div>
      ${hs.length ? `<table class="simple"><thead><tr><th>${tr('thSquare')}</th><th class="num">${tr('thTrips')}</th><th class="num">${tr('thOver')}</th><th class="num">${tr('thTop')}</th></tr></thead><tbody>${hs.slice(0, 10).map(c => `<tr><td>${(c.lat0 + CELL / 2).toFixed(3)}, ${(c.lon0 + CELL / 2).toFixed(3)}</td><td class="num">${c.nTrips}</td><td class="num">${c.over} ${tr('ofWord')} ${c.n}</td><td class="num">${c.maxKn.toFixed(1)} ${tr('kn')}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">${tr('noHot')}</div>`}`;
    mountMap(document.getElementById('map')); bindMapControls();
    map.set('cells', hs);
    document.getElementById('imp').addEventListener('change', async e => {
      let added = 0;
      for (const file of e.target.files) {
        try { const j = JSON.parse(await file.text()); (j.trips || []).forEach(t => { if (t.app === 'hadi' && Array.isArray(t.pts) && !db.trips.some(x => x.start === t.start && x.pts.length === t.pts.length)) { db.trips.push(Object.assign(t, { id: 't' + t.start.toString(36) + Math.random().toString(36).slice(2, 5), imported: true })); added++; } }); }
        catch (err) { toast(trf('couldNotRead', { f: file.name })); }
      }
      save(); toast(trf('imported', { n: added })); viewRangers();
    });
    document.getElementById('fleet').onclick = () => { simulateFleet(20); save(); viewRangers(); };
  }
  // simulated boats crossing random zones; some slow down, some do not
  function simulateFleet(n) {
    const feats = (D.zones.features || []).slice().sort((a, b) => (b.properties.a || 0) - (a.properties.a || 0)).slice(0, 12);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const f = feats[Math.floor(rnd() * feats.length)];
      let b = [180, 90, -180, -90]; eachPolygon(f.geometry, r => r[0].forEach(p => { b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; }));
      const lat = b[1] + (b[3] - b[1]) * (0.3 + 0.4 * rnd()), a = [b[0] - 0.02, lat + (rnd() - 0.5) * 0.02], c = [b[2] + 0.02, lat + (rnd() - 0.5) * 0.02];
      const careful = rnd() < 0.55, cruise = 14 + Math.round(rnd() * 14), total = hav(a, c);
      const t = { id: 's' + i + Date.now().toString(36), kind: 'demo', simulated: true, start: Date.now() - (n - i) * 36e5, limitKn: 7, alerts: 0, pts: [] };
      let pos = 0, time = t.start, inFor = 0;
      while (pos < total) {
        const fr = pos / total, lon = a[0] + (c[0] - a[0]) * fr, la = a[1] + (c[1] - a[1]) * fr, z = !!zoneAt(lon, la);
        inFor = z ? inFor + 1 : 0;
        const kn = z ? (careful && inFor > 2 ? 5 + rnd() * 2 : cruise) : cruise;
        const over = z && kn > 7 && inFor > 1;
        if (over && (!t.pts.length || !t.pts[t.pts.length - 1].over)) t.alerts++;
        t.pts.push({ t: time, lon: +lon.toFixed(5), lat: +la.toFixed(5), kn: +kn.toFixed(1), inZone: z, over });
        pos += kn / KN * 15; time += 15000;
      }
      t.end = time; db.trips.push(t);
    }
  }

  function viewAbout() {
    setNav('about');
    const m = D.meta;
    $app.innerHTML = `<h1>${tr('aboutTitle')}</h1>
      <p class="lead">${tr('aboutLead')}</p>
      <div class="card" style="padding:0;overflow:hidden;margin-bottom:16px">
        <img src="dugong.jpg" alt="${tr('dugongAlt')}" style="width:100%;max-height:260px;object-fit:cover;display:block">
        <div style="padding:12px 16px;font-size:13px" class="muted">${tr('dugongCap')}</div>
      </div>
      <div class="grid2">
        <div class="card"><h2>${tr('zonesTitle')}</h2>
          <p>${trf('zonesP1', { src: esc(m.source), scale: m.scaleM, buf: m.bufferM, min: m.minKm2 })}</p>
          <p>${trf('zonesP2', { n: m.nZones, km: m.zoneKm2, bounds: m.bounds.join(', '), sg: m.seagrassKm2 })}</p>
          <p class="muted small">${trf('zonesP3', { made: esc(m.made) })}</p></div>
        <div class="card"><h2>${tr('limitsTitle')}</h2><ul>
          <li>${tr('lim1')}</li>
          <li>${tr('lim2')}</li>
          <li>${trf('lim3', { k: db.limitKn })}</li>
          <li>${tr('lim4')}</li>
          <li>${tr('lim5')}</li>
          <li>${tr('lim6')}</li></ul></div>
      </div>
      <div class="card section"><h2>${tr('settingsTitle')}</h2><div class="btns"><button class="btn danger" id="wipe">${tr('wipeBtn')}</button></div></div>`;
    document.getElementById('wipe').onclick = () => { if (confirm(tr('confirmWipe'))) { db.trips = []; save(); toast(tr('allDeleted')); } };
  }

  function render() {
    const h = location.hash.replace(/^#\/?/, '');
    if (!trip && map) { map.destroy(); map = null; }
    if (h === 'trips') { if (trip) { location.hash = '#/'; return; } viewTrips(); }
    else if (h === 'rangers') { if (trip) { location.hash = '#/'; return; } viewRangers(); }
    else if (h === 'about') { if (trip) { location.hash = '#/'; return; } viewAbout(); }
    else viewSkipper();
  }
  document.getElementById('lang').addEventListener('click', () => { db.lang = db.lang === 'ar' ? 'en' : 'ar'; save(); render(); });
  document.getElementById('theme').addEventListener('click', () => {
    const el = document.documentElement, t = el.dataset.theme === 'light' ? 'dark' : 'light';
    el.dataset.theme = t; try { localStorage.setItem('hadi-theme', t); } catch (e) { }
    paintTheme();
  });
  window.addEventListener('hashchange', render);
  window.addEventListener('beforeunload', e => { if (trip) { e.preventDefault(); e.returnValue = ''; } });
  render();

  // after one visit with signal, the app opens with no signal (see sw.js)
  if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { }); });

  window.__hadi = { zoneAt, nearestZone, summary, hotspots, db: () => db }; // for automated tests
})();
