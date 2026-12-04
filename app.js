/* app.js — Súper App Nike (prototipo académico)
   Lógica de la app: navegación, tienda, entrenamiento, comunidad, asistente IA,
   prueba en AR, sostenibilidad y panel de campaña. Requiere data.js. */
(function () {
  'use strict';

  /* =====================================================
     Utilidades
     ===================================================== */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmtMXN = n => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
  const fmtNum = n => Math.round(n).toLocaleString('es-MX');
  const pct = (n, d = 1) => (n * 100).toFixed(d).replace(/\.0$/, '') + '%';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const byId = id => PRODUCTS.find(p => p.id === id);
  const prefs = () => Object.assign({ personal: true, marketing: true, ranking: true }, state.prefs);
  const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  const SHOE_LIFE = 500;           // km recomendados por par
  const WEEK_GOAL = 5000;          // puntos del reto semanal
  const REC_SIZE = { shoe: '25.0', apparel: 'M', acc: 'Única' };

  /* =====================================================
     Estado (se guarda en localStorage con try/catch)
     ===================================================== */
  const KEY = 'nike-super-app-v1';
  const defaults = () => ({
    registered: false, name: 'Sofía', email: '', since: '',
    points: 3200, km: 480, kmWeek: 2, co2: 3.1, workouts: 0,
    cart: [], orders: [], pickups: [], posts: null, cheered: {}, claimed: {},
    flags: {}, flagsDate: '', notify: false, achieved10k: false,
    prefs: { personal: true, marketing: true, ranking: true }, consentAt: ''
  });
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s) return Object.assign(defaults(), s);
    } catch (e) { /* sin almacenamiento */ }
    return defaults();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignorar */ } }
  const state = load();
  if (state.flagsDate !== todayKey()) { state.flags = {}; state.flagsDate = todayKey(); }
  if (!state.posts) state.posts = COMMUNITY_SEED.map(p => Object.assign({}, p));

  // Estado de interfaz (no se guarda)
  const ui = { tab: 'home', shopCat: 'Todo', shopQ: '', plan: null, comTab: 'feed', chat: [], typing: false,
               campTab: 'dash', campCh: 'Todos', sheet: null, overlay: null, cartStep: 'cart', order: null };

  /* =====================================================
     Iconos y arte (SVG en línea, sin imágenes externas)
     ===================================================== */
  const ICONS = {
    home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    shop: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    train: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7A8.4 8.4 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z"/>',
    cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
    back: '<polyline points="15 18 9 12 15 6"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    minus: '<line x1="5" y1="12" x2="19" y2="12"/>',
    send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
    play: '<polygon points="5 3 19 12 5 21 5 3"/>',
    pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'
  };
  const icon = (n, cls = '') => '<svg class="ic ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[n] + '</svg>';

  function productArt(p, ci = 0) {
    const c = p.colors[ci] || p.colors[0];
    const shadow = '<ellipse cx="110" cy="118" rx="86" ry="6" fill="rgba(0,0,0,.35)"/>';
    let body = '';
    switch (p.type) {
      case 'shoe':
        body = '<path d="M14 96 L14 70 Q14 60 26 57 L64 50 Q74 32 92 32 L106 38 Q116 52 134 60 L178 70 Q206 78 206 96 Z" fill="' + c[0] + '"/>' +
          '<path d="M64 50 Q74 32 92 32 L106 38 Q112 46 120 52 Q96 54 78 60 Z" fill="' + c[1] + '" opacity=".9"/>' +
          '<path d="M14 70 Q14 60 26 57 L40 55 L40 96 L14 96 Z" fill="' + c[1] + '" opacity=".85"/>' +
          '<path d="M176 70 Q206 78 206 96 L168 96 Q170 80 176 70 Z" fill="' + c[1] + '" opacity=".6"/>' +
          '<g stroke="#000" stroke-width="3" stroke-linecap="round" opacity=".45"><path d="M92 46 l12 6"/><path d="M100 42 l12 6"/><path d="M108 48 l14 7"/></g>' +
          '<path d="M8 96 H212 Q214 112 196 114 H28 Q10 112 8 96 Z" fill="' + c[2] + '"/>' +
          '<path d="M12 100 H208" stroke="#000" stroke-opacity=".12" stroke-width="2"/>';
        break;
      case 'tee':
        body = '<path d="M70 20 L40 34 L20 62 L44 76 L56 62 L56 112 L164 112 L164 62 L176 76 L200 62 L180 34 L150 20 Q110 46 70 20Z" fill="' + c[0] + '"/>';
        break;
      case 'short':
        body = '<path d="M50 24 H170 L182 104 H122 L110 62 L98 104 H38 Z" fill="' + c[0] + '"/><path d="M50 34 H170" stroke="#000" stroke-opacity=".25" stroke-width="3"/>';
        break;
      case 'leggings':
        body = '<path d="M64 14 H156 L166 114 H124 L110 50 L96 114 H54 Z" fill="' + c[0] + '"/><path d="M64 24 H156" stroke="#000" stroke-opacity=".25" stroke-width="3"/>';
        break;
      case 'hoodie':
        body = '<path d="M72 18 L38 34 L18 68 L44 80 L56 66 L56 112 L164 112 L164 66 L176 80 L202 68 L182 34 L148 18 Q110 52 72 18Z" fill="' + c[0] + '"/>' +
          '<path d="M88 20 Q110 58 132 20" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="3"/><rect x="82" y="84" width="56" height="18" rx="8" fill="#000" opacity=".18"/>';
        break;
      case 'bag':
        body = '<rect x="60" y="30" width="100" height="84" rx="24" fill="' + c[0] + '"/><path d="M84 32 V24 a26 14 0 0 1 52 0 V32" fill="none" stroke="' + c[0] + '" stroke-width="6"/><rect x="82" y="72" width="56" height="26" rx="10" fill="#000" opacity=".2"/>';
        break;
      case 'cap':
        body = '<path d="M44 82 Q44 34 110 34 Q176 34 176 82 Z" fill="' + c[0] + '"/><path d="M150 80 Q200 82 208 96 Q170 94 140 88 Z" fill="' + c[0] + '" opacity=".85"/>';
        break;
      default:
        body = '<path d="M66 16 H110 V70 L138 90 Q152 104 136 114 H82 Q64 114 64 96 Z" fill="' + c[0] + '"/><path d="M110 24 H150 V76 L168 90 Q178 100 166 108 H130" fill="' + c[0] + '" opacity=".6"/>';
    }
    return '<svg class="art" viewBox="0 0 220 130" role="img" aria-label="' + esc(p.name) + '">' + shadow + body + '</svg>';
  }

  /* =====================================================
     Capas: toast, hoja inferior y pantalla completa
     ===================================================== */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }
  function openSheet(html) {
    const s = $('#sheet');
    s.innerHTML = '<div class="sheet-body" role="dialog" aria-modal="true"><div class="grabber"></div>' + html + '</div>';
    s.hidden = false;
  }
  function closeSheet() { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; ui.sheet = null; }
  let overlayCleanup = null;
  function openOverlay(name, props) {
    closeOverlay(true);
    ui.overlay = Object.assign({ name }, props || {});
    $('#overlay').hidden = false;
    renderOverlay();
  }
  function closeOverlay(silent) {
    if (overlayCleanup) { overlayCleanup(); overlayCleanup = null; }
    ui.overlay = null;
    const o = $('#overlay'); o.hidden = true; o.innerHTML = '';
    if (!silent) render();
  }
  function ovHead(title, extra) {
    return '<div class="ov-head"><button class="icon-btn" data-act="close-overlay" aria-label="Volver">' + icon('back') + '</button><h2>' + title + '</h2>' + (extra || '') + '</div>';
  }

  /* =====================================================
     Reglas de negocio
     ===================================================== */
  function addPoints(n) {
    state.points += Math.round(n);
    save();
    if (state.points >= WEEK_GOAL && !state.claimed.weekly) {
      state.claimed.weekly = true; save();
      closeSheet();
      showAchievement({ big: '5K', small: 'puntos', title: '¡Reto semanal listo, ' + state.name + '!', sub: 'Completaste ' + fmtNum(WEEK_GOAL) + ' puntos esta semana.' });
    }
  }
  function checkChallenges() {
    CHALLENGES.forEach(c => {
      if (state.claimed[c.id]) return;
      const done = c.type === 'km' ? state.kmWeek >= c.goal : c.steps.every(s => state.flags[s.k]);
      if (done) {
        state.claimed[c.id] = true; save();
        toast('¡Reto completado: ' + c.name + '! +' + c.pts + ' pts');
        addPoints(c.pts);
      }
    });
  }
  function setFlag(k) { state.flags[k] = true; save(); checkChallenges(); }
  function cartCount() { return state.cart.reduce((a, i) => a + i.qty, 0); }
  function cartTotal() { return state.cart.reduce((a, i) => a + byId(i.id).price * i.qty, 0); }
  function cartCO2() { return state.cart.reduce((a, i) => a + byId(i.id).co2 * i.qty, 0); }
  function defaultSize(p) { return p.type === 'shoe' ? REC_SIZE.shoe : p.cat === 'Accesorios' ? REC_SIZE.acc : REC_SIZE.apparel; }
  function sizesFor(p) { return p.type === 'shoe' ? SIZES_SHOE : p.cat === 'Accesorios' ? ['Única'] : SIZES_APPAREL; }
  function addToCart(id, size, qty) {
    const p = byId(id); size = size || defaultSize(p);
    const line = state.cart.find(i => i.id === id && i.size === size);
    if (line) line.qty += qty || 1; else state.cart.push({ id, size, qty: qty || 1 });
    save();
  }
  function todayPlan() { return PLANS[[2, 0, 1, 2, 0, 1, 2][new Date().getDay()]]; }
  function nextFriday() {
    const d = new Date(); const add = (5 - d.getDay() + 7) % 7;
    const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + add, 12, 0, 0);
    if (t <= d) t.setDate(t.getDate() + 7);
    return t;
  }
  function countdown() {
    const ms = nextFriday() - new Date(); const h = Math.floor(ms / 36e5);
    return h >= 24 ? Math.floor(h / 24) + ' d ' + (h % 24) + ' h' : h + ' h ' + (Math.floor(ms / 6e4) % 60) + ' min';
  }

  /* =====================================================
     Vistas principales (pestañas)
     ===================================================== */
  function topbar(title) {
    return '<div class="topbar"><span class="brand">' + (title || 'Nike') + '</span><span class="spacer"></span>' +
      '<button class="icon-btn" data-act="open-cart" aria-label="Carrito, ' + cartCount() + ' artículos">' + icon('cart') + (cartCount() ? '<span class="badge">' + cartCount() + '</span>' : '') + '</button>' +
      '<button class="icon-btn" data-act="open-profile" aria-label="Mi perfil">' + icon('user') + '</button></div>';
  }

  function viewOnboarding() {
    return '<div class="onb"><div class="topbar"><span class="brand">Nike</span></div>' +
      '<h1>Todo Nike.<br><span>Una sola app.</span></h1>' +
      '<p class="muted">Compra, entrena, prueba tus tenis en AR y comparte tus logros con tu comunidad. Un solo registro y tu historial se conserva.</p>' +
      '<form data-form="register" class="mt" novalidate>' +
      '<label class="field"><span>Tu nombre</span><input class="input" name="name" value="Sofía" autocomplete="given-name" required><div class="err" data-err="name"></div></label>' +
      '<label class="field"><span>Tu correo</span><input class="input" name="email" type="email" value="sofia.garcia@correo.com" autocomplete="email" required><div class="err" data-err="email"></div></label>' +
      '<p class="small muted" style="margin-bottom:6px">Trae tu historial de estas apps:</p>' +
      '<div class="apps-merge">' + ['Nike App', 'SNKRS', 'Run Club', 'Training Club'].map(a => '<label><input type="checkbox" name="merge" value="' + a + '" checked>' + a + '</label>').join('') + '</div>' +
      '<details><summary>Cómo usamos tus datos</summary><p class="mt-s">Usamos tu historial de entrenamiento y compras solo para recomendarte talla, calzado y retos. No vendemos tus datos. Desde Perfil → Privacidad y datos puedes ver, corregir, descargar o borrar tu información y apagar la personalización cuando quieras.</p><button type="button" class="btn btn-ghost btn-sm mt" data-act="open-privacy">Leer el aviso completo</button></details>' +
      '<label class="check"><input type="checkbox" name="consent" checked> <span>Acepto el aviso de privacidad.</span></label><div class="err" data-err="consent"></div>' +
      '<button class="btn btn-primary btn-block" type="submit">Abrir mi Súper App</button></form>' +
      '<p class="xs muted mt" style="text-align:center">Prototipo académico. Datos simulados.</p></div>';
  }

  function viewHome() {
    const plan = todayPlan();
    const rem = Math.max(0, WEEK_GOAL - state.points);
    const wear = Math.min(100, state.km / SHOE_LIFE * 100);
    const needRenew = state.km >= SHOE_LIFE * 0.9;
    return topbar() +
      '<span class="chip">' + esc(state.name) + ', hoy toca ' + plan.name.toLowerCase() + '</span>' +
      '<h1>Hola, ' + esc(state.name) + '</h1><p class="muted small mt-s">Tu asistente preparó esto para ti</p>' +
      '<div class="card mt"><div class="card-label">Recomendación IA</div>' +
      (prefs().personal
        ? '<p>Clima húmedo hoy (18 °C, simulado). Te sugerimos el <b>Pegasus 41</b> para tu carrera de las 7 am.</p><button class="btn btn-primary btn-sm mt" data-act="open-product" data-id="peg41">Ver sugerencia</button>'
        : '<p>La personalización está apagada, así que no usamos tu historial. Puedes volver a activarla cuando quieras.</p><button class="btn btn-ghost btn-sm mt" data-act="open-privacy">Ir a Privacidad y datos</button>') + '</div>' +
      '<div class="card"><div class="card-label">Reto de la semana</div><h3>' + fmtNum(Math.min(state.points, WEEK_GOAL)) + ' / ' + fmtNum(WEEK_GOAL) + ' pts · Toluca Run</h3>' +
      '<div class="progress mt-s" role="progressbar" aria-valuenow="' + Math.round(state.points / WEEK_GOAL * 100) + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + Math.min(100, state.points / WEEK_GOAL * 100) + '%"></i></div>' +
      '<p class="small muted mt-s">' + (rem ? 'Faltan ' + fmtNum(rem) + ' pts · unas ' + Math.ceil(rem / 900) + ' sesiones' : '¡Reto completado!') + '</p>' +
      '<button class="btn btn-ghost btn-sm mt" data-tab="train">Entrenar ahora</button></div>' +
      '<div class="card"><div class="card-label">Tus tenis</div>' +
      (state.km > 0
        ? '<div class="wear"><div class="grow"><h3>Pegasus 41 · ' + fmtNum(state.km) + ' km</h3><div class="progress mt-s"><i style="width:' + wear + '%"></i></div><p class="small muted mt-s">' + (needRenew ? 'Ya casi llegan a ' + SHOE_LIFE + ' km. Es momento de renovarlos.' : 'Aún tienen vida. Te avisamos cuando toque renovarlos.') + '</p></div></div>' +
          (needRenew ? '<button class="btn btn-primary btn-sm mt" data-act="ask" data-q="¿Cuándo debo renovar mis tenis?">Preguntar al asistente</button>' : '')
        : '<p class="small muted">Aún sin kilómetros. Registra tu primera carrera en Entrenar.</p>') + '</div>' +
      '<div class="card"><div class="card-label">Drop SNKRS</div><h3>Acceso anticipado el viernes</h3>' +
      '<p class="small muted mt-s">Beneficio Nike Membership · empieza en ' + countdown() + '</p>' +
      '<button class="btn ' + (state.notify ? 'btn-dark' : 'btn-ghost') + ' btn-sm mt" data-act="notify" aria-pressed="' + state.notify + '">' + (state.notify ? 'Aviso activado' : 'Avísame') + '</button></div>' +
      '<div class="card"><div class="card-label">Impacto</div><h3>Tus tenis: ' + state.co2.toFixed(1) + ' kg CO₂ estimado</h3>' +
      '<p class="small muted mt-s">Cuida el planeta: recicla o dona tus tenis viejos y gana puntos.</p>' +
      '<button class="btn btn-ghost btn-sm mt" data-act="open-sustain">Agendar recolección</button></div>';
  }

  function productCard(p) {
    return '<button class="product" data-act="open-product" data-id="' + p.id + '" aria-label="' + esc(p.name) + ', ' + fmtMXN(p.price) + '">' +
      '<div class="art-box">' + productArt(p) + '</div><div class="meta"><b>' + esc(p.name) + '</b><span class="small muted">' + p.sub + '</span>' +
      '<div class="row between mt-s"><b>' + fmtMXN(p.price) + '</b></div><span class="eco">' + icon('leaf') + p.co2 + ' kg CO₂e</span></div></button>';
  }
  function shopGrid() {
    const q = norm(ui.shopQ.trim());
    const list = PRODUCTS.filter(p => (ui.shopCat === 'Todo' || p.cat === ui.shopCat) && (!q || norm(p.name + ' ' + p.sub + ' ' + p.cat).includes(q)));
    return list.length ? list.map(productCard).join('') : '<p class="muted" style="grid-column:1/-1">No encontramos productos con eso. Prueba con “Pegasus” o cambia de categoría.</p>';
  }
  function viewShop() {
    return topbar('Tienda') +
      '<div class="search">' + icon('search') + '<input class="input" id="shop-q" type="search" placeholder="Busca tenis, ropa, accesorios" value="' + esc(ui.shopQ) + '" aria-label="Buscar productos"></div>' +
      '<div class="pills" role="group" aria-label="Categorías">' + ['Todo', 'Calzado', 'Ropa', 'Accesorios'].map(c => '<button class="pill" data-act="shop-cat" data-cat="' + c + '" aria-pressed="' + (ui.shopCat === c) + '">' + c + '</button>').join('') + '</div>' +
      '<p class="xs muted mt">Envío gratis en 24 h para miembros. Precios simulados.</p>' +
      '<div class="grid" id="shop-grid">' + shopGrid() + '</div>';
  }

  function challengeCard(c) {
    const done = !!state.claimed[c.id];
    let inner;
    if (c.type === 'km') {
      inner = '<div class="progress mt-s"><i style="width:' + Math.min(100, state.kmWeek / c.goal * 100) + '%"></i></div><p class="xs muted mt-s">' + state.kmWeek.toFixed(1) + ' de ' + c.goal + ' km</p>';
    } else {
      inner = '<ul class="steps-list mt-s">' + c.steps.map(s => '<li class="' + (state.flags[s.k] || done ? 'done' : '') + '"><span class="tick">' + (state.flags[s.k] || done ? icon('check') : '') + '</span>' + s.t + '</li>').join('') + '</ul>';
    }
    return '<div class="card"><div class="row between"><h3>' + c.name + '</h3><span class="xs ' + (done ? 'volt' : 'muted') + '">' + (done ? 'Completado' : '+' + c.pts + ' pts') + '</span></div><p class="small muted mt-s">' + c.desc + '</p>' + inner + '</div>';
  }
  function viewTrain() {
    const plan = PLANS.find(p => p.id === (ui.plan || todayPlan().id));
    return topbar('Entrenar') +
      '<div class="pills" role="group" aria-label="Planes">' + PLANS.map(p => '<button class="pill" data-act="plan-sel" data-id="' + p.id + '" aria-pressed="' + (p.id === plan.id) + '">' + p.name + '</button>').join('') + '</div>' +
      '<div class="card mt"><div class="plan-card"><div class="time">' + plan.min + '<small>min</small></div><div class="grow"><h3>' + plan.name + '</h3><p class="small muted">' + plan.lvl + ' · +' + plan.pts + ' pts</p></div></div>' +
      '<ul class="ex-list mt">' + plan.ex.map(e => '<li><span>' + e.n + '</span><span class="muted">' + e.d + '</span></li>').join('') + '</ul>' +
      '<button class="btn btn-primary btn-block mt" data-act="start-workout" data-id="' + plan.id + '">' + icon('play') + 'Empezar entrenamiento</button></div>' +
      '<div class="card"><div class="card-label">Registrar carrera</div><form data-form="run" class="row" novalidate>' +
      '<input class="input grow" name="km" type="number" inputmode="decimal" min="0.1" max="100" step="0.1" placeholder="Kilómetros" aria-label="Kilómetros corridos">' +
      '<button class="btn btn-primary btn-sm" type="submit">Guardar</button></form><div class="err" data-err="km"></div>' +
      '<p class="xs muted mt-s">Llevas ' + fmtNum(state.km) + ' km en tus Pegasus 41. +40 pts por km.</p></div>' +
      '<h2 class="section-title">Tus retos</h2>' + CHALLENGES.map(challengeCard).join('');
  }

  function viewCommunity() {
    const tabs = [['feed', 'Feed'], ['retos', 'Retos'], ['rank', 'Ranking']];
    let body = '';
    if (ui.comTab === 'feed') {
      body = '<div class="card"><div class="card-label">Tu comunidad te anima</div><ul class="kudos">' +
        '<li><span class="avatar">A</span><span><b>Andrea C.</b><br><span class="xs muted">¡Eres imparable!</span></span></li>' +
        '<li><span class="avatar">K</span><span><b>Kenia M.</b><br><span class="xs muted">Vamos por el siguiente</span></span></li>' +
        '<li><span class="avatar">T</span><span><b>Toluca Run</b><br><span class="xs muted">214 personas celebran</span></span></li></ul>' +
        '<div class="btn-row mt"><button class="btn btn-primary btn-sm" data-act="open-share">Compartir mi logro</button><button class="btn btn-ghost btn-sm" data-act="view-ach">Ver mi 10K</button></div></div>' +
        state.posts.map(p => '<div class="card"><div class="row"><span class="avatar ' + (p.me ? 'me' : '') + '">' + esc(p.who[0]) + '</span><div class="grow"><b>' + esc(p.who) + '</b><br><span class="xs muted">' + esc(p.when) + '</span></div></div>' +
          '<p class="mt">' + esc(p.text) + '</p><div class="mt"><button class="cheer" data-act="cheer" data-id="' + p.id + '" aria-pressed="' + !!state.cheered[p.id] + '">' + icon('heart') + (p.cheers + (state.cheered[p.id] ? 1 : 0)) + ' ánimos</button></div></div>').join('');
    } else if (ui.comTab === 'retos') {
      body = CHALLENGES.map(challengeCard).join('');
    } else {
      const list = RANKING_SEED.map(r => ({ who: r.who, pts: r.pts })).concat([{ who: prefs().ranking ? state.name + ' (tú)' : 'Tú (nombre oculto)', pts: state.points, me: true }]).sort((a, b) => b.pts - a.pts);
      body = '<div class="card"><ol class="rank">' + list.map((r, i) => '<li class="' + (r.me ? 'me' : '') + '"><span class="pos">' + (i + 1) + '</span><span class="avatar ' + (r.me ? 'me' : '') + '">' + esc(r.who[0]) + '</span><span class="grow">' + esc(r.who) + '</span><b>' + fmtNum(r.pts) + ' pts</b></li>').join('') + '</ol></div>';
    }
    return topbar('Comunidad') + '<div class="seg" role="tablist">' + tabs.map(t => '<button role="tab" data-act="com-tab" data-t="' + t[0] + '" aria-selected="' + (ui.comTab === t[0]) + '">' + t[1] + '</button>').join('') + '</div>' + body;
  }

  /* ---------- Asistente IA (reglas simples, no es un modelo real) ---------- */
  const CHIPS = ['¿Qué me recomiendas?', 'Arma mi outfit para entrenar', '¿Qué talla soy?', '¿Llueve hoy?', 'Quiero reciclar mis tenis', '¿Dónde está mi pedido?'];
  function seedChat() {
    if (ui.chat.length) return;
    ui.chat.push({ from: 'bot', text: state.km >= SHOE_LIFE * 0.9
      ? 'Tu Pegasus 41 lleva ' + fmtNum(state.km) + ' km. Es momento de renovarlos.'
      : 'Hola, ' + state.name + '. Soy tu asistente. Puedo recomendarte calzado, armar tu outfit o decirte cuándo renovar tus tenis.' });
  }
  function botReply(text) {
    const t = norm(text);
    const has = re => re.test(t);
    if (!prefs().personal && has(/renov|desgast|kilometr|recomiend|sugier|talla|medida|outfit|look|conjunto/)) {
      return { text: 'Tienes la personalización apagada, así que no uso tu historial para recomendarte. Si quieres recomendaciones a tu medida, actívala en Privacidad y datos.', actions: [{ act: 'open-privacy', label: 'Abrir Privacidad y datos' }] };
    }
    if (has(/renov|desgast|kilometr|viejos tenis|cuando.*(cambiar|renovar)|cuanto.*llevan/)) {
      return { text: 'Tus Pegasus 41 llevan ' + fmtNum(state.km) + ' km y la vida recomendada es de ' + SHOE_LIFE + ' km. ' + (state.km >= SHOE_LIFE * 0.9 ? 'Ya casi toca renovarlos. Por tu pisada y tu meta de 10K, te recomiendo el Vomero 18 en talla ' + REC_SIZE.shoe + '.' : 'Aún tienen vida; te aviso cuando se acerquen.'), cards: state.km >= SHOE_LIFE * 0.9 ? [{ id: 'vom18' }] : [] };
    }
    if (has(/recomiend|sugier|que me conviene|que compro/)) {
      return { text: 'El Vomero 18 se adapta a tu pisada y a tu meta de 10K. Está disponible en tu talla.', cards: [{ id: 'vom18' }] };
    }
    if (has(/outfit|look|conjunto|ropa para/)) {
      setFlag('outfitAsked');
      const ids = ['tee', 'short', 'peg41'];
      const total = ids.reduce((a, i) => a + byId(i).price, 0);
      return { text: 'Armé este look para entrenar: ligero, con buen soporte y combinable. Total: ' + fmtMXN(total) + '.', outfit: ids };
    }
    if (has(/talla|medida|size|numero de pie/)) {
      return { text: 'Por tu historial migrado, tu talla es ' + REC_SIZE.shoe + ' MX en calzado y ' + REC_SIZE.apparel + ' en ropa. Puedes confirmarlo con la prueba en AR.' };
    }
    if (has(/clima|lluev|lluvia|frio|calor|temperatura/)) {
      return { text: 'Hoy hay clima húmedo y unos 18 °C (dato simulado). Para correr te sugiero el Pegasus 41: agarra bien en piso mojado.', cards: [{ id: 'peg41' }] };
    }
    if (has(/recicl|dona|huella|co2|carbono|sostenib|segunda vuelta/)) {
      return { text: 'Tus tenis viejos tienen una segunda vuelta. Agenda una recolección, recíclalos o dónalos y gana 50 puntos por artículo.', actions: [{ act: 'open-sustain', label: 'Agendar recolección' }] };
    }
    if (has(/reto|entren|rutina|plan|pierna|ejercicio|correr/)) {
      const p = todayPlan();
      return { text: 'Hoy toca ' + p.name.toLowerCase() + ': ' + p.min + ' minutos y +' + p.pts + ' pts para tu reto semanal.', actions: [{ act: 'start-workout', id: p.id, label: 'Empezar ahora' }] };
    }
    if (has(/envio|pedido|orden|rastre|whatsapp|llega|compra/)) {
      const o = state.orders[0];
      return { text: o ? 'Tu pedido ' + o.id + ' está confirmado y llega el ' + o.eta + '. Te avisamos por WhatsApp cuando salga (simulado).' : 'Aún no tienes pedidos. Los miembros tienen envío gratis en 24 h.' };
    }
    if (has(/dato|privacidad|seguridad|pago|tarjeta|segur/)) {
      return { text: 'Tus datos se usan solo para recomendarte productos y retos. El pago se confirma en un paso y puedes borrar tu información desde Perfil.' };
    }
    if (has(/^(hola|buenas|hey|que onda)/)) return { text: 'Hola, ' + state.name + '. ¿En qué te ayudo hoy?' };
    return { text: 'Todavía no sé responder eso. Puedo ayudarte con calzado, talla, outfit, clima, retos, reciclaje o tu pedido.' };
  }
  function sendChat(text) {
    text = text.trim(); if (!text || ui.typing) return;
    ui.chat.push({ from: 'me', text });
    ui.typing = true; renderChat();
    setTimeout(() => {
      ui.typing = false;
      ui.chat.push(Object.assign({ from: 'bot' }, botReply(text)));
      if (ui.tab === 'chat') renderChat();
    }, 550);
  }
  function chatMsgHTML(m) {
    if (m.from === 'me') return '<div class="bubble me">' + esc(m.text) + '</div>';
    let h = '<div class="bubble bot">' + esc(m.text) + '</div>';
    (m.cards || []).forEach(c => {
      const p = byId(c.id);
      h += '<div class="chat-card"><div class="art-box">' + productArt(p) + '</div><div class="row between"><b>Nike ' + esc(p.name) + '</b><b class="volt">' + fmtMXN(p.price) + '</b></div>' +
        '<p class="xs muted mt-s">Talla recomendada: ' + defaultSize(p) + ' MX</p><div class="btn-row mt"><button class="btn btn-ghost btn-sm" data-act="open-ar" data-id="' + p.id + '">Probar en AR</button><button class="btn btn-primary btn-sm" data-act="chat-buy" data-id="' + p.id + '">Comprar</button></div></div>';
    });
    if (m.outfit) {
      h += '<div class="chat-card">' + m.outfit.map(id => { const p = byId(id); return '<div class="row between" style="padding:6px 0"><span class="row"><span style="width:44px">' + productArt(p) + '</span>' + esc(p.name) + '</span><span class="small">' + fmtMXN(p.price) + '</span></div>'; }).join('') +
        '<div class="btn-row mt"><button class="btn btn-ghost btn-sm" data-act="open-ar" data-id="' + m.outfit[0] + '">Probar en AR</button><button class="btn btn-primary btn-sm" data-act="outfit-add" data-ids="' + m.outfit.join(',') + '">Agregar todo</button></div></div>';
    }
    (m.actions || []).forEach(a => { h += '<button class="btn btn-primary btn-sm" style="align-self:flex-start" data-act="' + a.act + '"' + (a.id ? ' data-id="' + a.id + '"' : '') + '>' + a.label + '</button>'; });
    return h;
  }
  function viewChat() {
    seedChat();
    return '<div class="chat-wrap"><div class="chat-head">' + topbar('Asistente IA') + '<p class="small muted" style="margin-top:-8px">Basado en tus hábitos y objetivos. Respuestas simuladas.</p></div>' +
      '<div class="chat-log" id="chat-log" aria-live="polite"></div>' +
      '<div class="chat-chips">' + CHIPS.map(c => '<button class="pill" data-act="ask" data-q="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>' +
      '<form class="chat-form" data-form="chat"><input class="input" name="msg" placeholder="Escribe tu pregunta" autocomplete="off" aria-label="Mensaje para el asistente"><button type="submit" aria-label="Enviar">' + icon('send') + '</button></form></div>';
  }
  function renderChat() {
    const log = $('#chat-log'); if (!log) return;
    log.innerHTML = ui.chat.map(chatMsgHTML).join('') + (ui.typing ? '<div class="bubble bot typing">•••</div>' : '');
    log.scrollTop = log.scrollHeight;
  }

  const TABS = [['home', 'Inicio', 'home'], ['shop', 'Tienda', 'shop'], ['train', 'Entrenar', 'train'], ['community', 'Comunidad', 'users'], ['chat', 'Asistente', 'chat']];
  const VIEWS = { home: viewHome, shop: viewShop, train: viewTrain, community: viewCommunity, chat: viewChat };

  function render() {
    const sc = $('#screen'), bar = $('#tabbar');
    if (!state.registered) {
      bar.hidden = true; sc.innerHTML = viewOnboarding(); sc.scrollTop = 0; return;
    }
    const top = sc.scrollTop;
    bar.hidden = false;
    bar.innerHTML = TABS.map(t => '<button class="tab" data-tab="' + t[0] + '"' + (ui.tab === t[0] ? ' aria-current="page"' : '') + '><span class="ic-wrap">' + icon(t[2]) + '</span>' + t[1] + '</button>').join('');
    sc.innerHTML = VIEWS[ui.tab]();
    sc.scrollTop = top;
    if (ui.tab === 'chat') { sc.style.paddingBottom = '0'; renderChat(); } else { sc.style.paddingBottom = ''; }
  }
  function goTab(t) { closeOverlay(true); closeSheet(); ui.tab = t; render(); $('#screen').scrollTop = 0; }

  /* =====================================================
     Hojas: producto y carrito
     ===================================================== */
  function productSheet() {
    const s = ui.sheet, p = byId(s.id), rec = defaultSize(p);
    const sizes = sizesFor(p);
    return '<div class="hero-art">' + productArt(p, s.ci) + '</div>' +
      '<div class="row between"><h2>' + esc(p.name) + '</h2><b class="volt" style="font-size:18px">' + fmtMXN(p.price) + '</b></div>' +
      '<p class="small muted">' + p.cat + ' · ' + p.sub + '</p><p class="mt-s">' + p.desc + '</p>' +
      '<p class="eco mt-s">' + icon('leaf') + 'Huella estimada: ' + p.co2 + ' kg CO₂e</p>' +
      (p.colors.length > 1 ? '<div class="swatches" role="group" aria-label="Color">' + p.colors.map((c, i) => '<button class="swatch" data-act="p-color" data-ci="' + i + '" aria-label="Color ' + (i + 1) + '" aria-pressed="' + (s.ci === i) + '" style="background:' + c[0] + '"></button>').join('') + '</div>' : '') +
      '<h3 class="mt">Talla ' + (p.type === 'shoe' ? '(MX)' : '') + '</h3>' +
      '<div class="size-grid" role="group" aria-label="Talla">' + sizes.map(z => '<button class="size ' + (z === rec && sizes.length > 1 ? 'rec' : '') + '" data-act="p-size" data-size="' + z + '" aria-pressed="' + (s.size === z) + '">' + z + '</button>').join('') + '</div>' +
      (sizes.length > 1 ? '<p class="xs muted">IA: ' + rec + ' es tu talla recomendada según tu historial.</p>' : '') +
      '<div class="btn-row mt"><button class="btn btn-ghost" data-act="ar-from-sheet">' + icon('camera') + 'Probar en AR</button><button class="btn btn-primary" data-act="add-cart">Agregar</button></div>';
  }
  function cartSheet() {
    if (ui.cartStep === 'done') {
      const o = ui.order;
      return '<div class="achv"><div class="ring-wrap"><svg viewBox="0 0 150 150"><circle class="ring-bg" cx="75" cy="75" r="64" fill="none" stroke-width="10"/><circle class="ring-fg" cx="75" cy="75" r="64" fill="none" stroke-width="10" data-p="1" style="stroke-dasharray:402;stroke-dashoffset:402"/></svg><div class="ring-center">' + icon('check', '') + '</div></div>' +
        '<h2>¡Pedido confirmado!</h2><p class="muted">Pedido ' + o.id + ' · llega el ' + o.eta + '</p></div>' +
        '<div class="steps-track" aria-label="Estado del pedido"><div class="done">Confirmado</div><div>Preparando</div><div>En camino</div><div>Entregado</div></div>' +
        '<p class="small muted">Te avisamos por WhatsApp (simulado). Ganaste <b class="volt">+' + o.pts + ' pts</b> y sumaste ' + o.co2.toFixed(1) + ' kg CO₂e a tu huella.</p>' +
        '<div class="btn-row mt"><button class="btn btn-ghost" data-act="close-sheet">Seguir comprando</button><button class="btn btn-primary" data-act="order-ar">Preguntar al asistente</button></div>';
    }
    if (!state.cart.length) return '<h2>Tu carrito</h2><p class="muted mt">Está vacío. Elige algo en la tienda y pruébalo en AR antes de comprar.</p><button class="btn btn-primary btn-block mt" data-act="go-shop">Ir a la tienda</button>';
    const total = cartTotal();
    const sum = '<div class="total-row"><span class="muted">Subtotal</span><span>' + fmtMXN(total) + '</span></div><div class="total-row"><span class="muted">Envío (24 h, miembro)</span><span class="volt">Gratis</span></div>' +
      '<div class="total-row"><span class="muted">Huella estimada</span><span>' + cartCO2().toFixed(1) + ' kg CO₂e</span></div><div class="total-row big"><span>Total</span><span>' + fmtMXN(total) + '</span></div>';
    if (ui.cartStep === 'pay') {
      return '<h2>Pago seguro</h2><p class="small muted mt-s">Un solo paso. Tu pago se confirma sin salir de la app (simulado).</p><form data-form="pay" class="mt">' +
        ['Tarjeta de crédito o débito', 'Transferencia SPEI', 'Efectivo en tienda'].map((m, i) => '<label class="radio"><input type="radio" name="pay" value="' + m + '"' + (i === 0 ? ' checked' : '') + '>' + m + '</label>').join('') + sum +
        '<p class="xs muted mt-s">Este prototipo no procesa pagos reales ni pide datos de tarjeta.</p><div class="btn-row mt"><button type="button" class="btn btn-dark" data-act="cart-back">Regresar</button><button class="btn btn-primary" type="submit">Pagar ' + fmtMXN(total) + '</button></div></form>';
    }
    return '<h2>Tu carrito</h2>' + state.cart.map(i => {
      const p = byId(i.id), k = i.id + '|' + i.size;
      return '<div class="cart-line"><div class="thumb">' + productArt(p) + '</div><div class="grow"><b>' + esc(p.name) + '</b><br><span class="xs muted">Talla ' + i.size + ' · ' + fmtMXN(p.price) + '</span></div>' +
        '<div class="qty"><button data-act="qty" data-k="' + k + '" data-d="-1" aria-label="Quitar uno">' + icon('minus') + '</button><b>' + i.qty + '</b><button data-act="qty" data-k="' + k + '" data-d="1" aria-label="Agregar uno">' + icon('plus') + '</button></div></div>';
    }).join('') + sum + '<button class="btn btn-primary btn-block mt" data-act="to-pay">Continuar al pago</button>';
  }
  function openSheetView(kind) { openSheet(kind === 'product' ? productSheet() : kind === 'cart' ? cartSheet() : ''); animateRings(); }
  function refreshSheet() { const sb = $('.sheet-body'); const st = sb ? sb.scrollTop : 0; openSheetView(ui.sheet.kind); const n = $('.sheet-body'); if (n) n.scrollTop = st; }

  /* =====================================================
     Pantallas completas (overlay)
     ===================================================== */
  function animateRings() {
    setTimeout(() => $$('.ring-fg[data-p]').forEach(r => {
      const c = 2 * Math.PI * (+r.getAttribute('r'));
      r.style.strokeDasharray = c; r.style.strokeDashoffset = c * (1 - (+r.dataset.p));
    }), 60);
  }
  function showAchievement(a) {
    closeSheet();
    openOverlay('ach', a);
  }
  function achHTML(a) {
    let conf = '';
    for (let i = 0; i < 24; i++) conf += '<i style="left:' + (Math.random() * 100) + '%;animation-delay:' + (Math.random() * .8) + 's;background:' + (i % 3 ? '#d0ff3a' : '#fff') + '"></i>';
    return ovHead('Logro') + '<div class="ov-body"><div class="achv"><div class="confetti" aria-hidden="true">' + conf + '</div>' +
      '<div class="ring-wrap"><svg viewBox="0 0 150 150"><circle class="ring-bg" cx="75" cy="75" r="64" fill="none" stroke-width="10"/><circle class="ring-fg" cx="75" cy="75" r="64" fill="none" stroke-width="10" data-p="1" style="stroke-dasharray:402;stroke-dashoffset:402"/></svg>' +
      '<div class="ring-center"><b>' + esc(a.big) + '</b><span class="xs">' + esc(a.small) + '</span></div></div>' +
      '<h2>' + esc(a.title) + '</h2><p class="muted">' + esc(a.sub) + '</p>' +
      '<div class="card mt" style="text-align:left"><div class="card-label">Tu comunidad te anima</div><ul class="kudos"><li><span class="avatar">A</span><span><b>Andrea C.</b><br><span class="xs muted">¡Eres imparable!</span></span></li><li><span class="avatar">K</span><span><b>Kenia M.</b><br><span class="xs muted">Vamos por el siguiente</span></span></li><li><span class="avatar">T</span><span><b>Toluca Run</b><br><span class="xs muted">214 personas celebran</span></span></li></ul></div>' +
      '<button class="btn btn-primary btn-block" data-act="share-ach" data-text="' + esc(a.title + ' ' + a.sub) + '">' + icon('share') + 'Compartir mi logro</button>' +
      '<div class="card mt" style="text-align:left"><div class="card-label">Cuida el planeta</div><p class="small">Dona o recicla tus tenis de ' + fmtNum(state.km) + ' km y recibe puntos.</p><button class="btn btn-ghost btn-sm mt" data-act="open-sustain">Agendar recolección ›</button></div></div></div>';
  }

  /* ---------- Entrenamiento guiado ---------- */
  let wkTimer = null;
  function startWorkout(id) {
    const plan = PLANS.find(p => p.id === id);
    openOverlay('workout', { plan, i: 0, left: plan.ex[0].sec, running: true });
    clearInterval(wkTimer);
    wkTimer = setInterval(() => {
      const o = ui.overlay; if (!o || o.name !== 'workout') { clearInterval(wkTimer); return; }
      if (!o.running) return;
      o.left = Math.max(0, o.left - 1);
      const t = $('#wk-time'); if (t) t.textContent = mmss(o.left);
      if (o.left === 0) { toast('Ejercicio listo. Sigue con el siguiente.'); workoutNext(); }
    }, 1000);
    overlayCleanup = () => clearInterval(wkTimer);
  }
  const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  function workoutNext() {
    const o = ui.overlay; if (!o || o.name !== 'workout') return;
    if (o.i >= o.plan.ex.length - 1) return finishWorkout();
    o.i++; o.left = o.plan.ex[o.i].sec; renderOverlay();
  }
  function finishWorkout() {
    const plan = ui.overlay.plan;
    closeOverlay(true);
    state.workouts++; save();
    toast('¡Entrenamiento completo! +' + plan.pts + ' pts');
    setFlag('trained');
    addPoints(plan.pts);
    render();
  }
  function workoutHTML(o) {
    const e = o.plan.ex[o.i];
    return ovHead(o.plan.name, '<button class="btn btn-dark btn-sm" data-act="wk-end">Terminar</button>') +
      '<div class="ov-body"><div class="workout"><p class="muted small">Ejercicio ' + (o.i + 1) + ' de ' + o.plan.ex.length + '</p>' +
      '<h1 style="font-size:28px;margin-top:8px">' + esc(e.n) + '</h1><p class="muted">' + esc(e.d) + '</p>' +
      '<div class="timer" id="wk-time" role="timer">' + mmss(o.left) + '</div>' +
      '<div class="dots">' + o.plan.ex.map((_, i) => '<i class="' + (i <= o.i ? 'on' : '') + '"></i>').join('') + '</div>' +
      '<div class="btn-row mt"><button class="btn btn-dark" data-act="wk-pause">' + icon(o.running ? 'pause' : 'play') + (o.running ? 'Pausar' : 'Reanudar') + '</button>' +
      '<button class="btn btn-primary" data-act="wk-next">' + (o.i === o.plan.ex.length - 1 ? 'Finalizar' : 'Siguiente') + '</button></div></div></div>';
  }

  /* ---------- Prueba en AR (simulada) ---------- */
  let arStream = null;
  function openAR(id, ci, size) {
    const p = byId(id); closeSheet();
    openOverlay('ar', { id, ci: ci || 0, size: size || defaultSize(p), scale: 100, x: .5, y: .5, cam: false });
    setFlag('arTried');
    overlayCleanup = stopCamera;
  }
  function stopCamera() { if (arStream) { arStream.getTracks().forEach(t => t.stop()); arStream = null; } }
  function fitInfo(p, size) {
    const list = sizesFor(p); if (list.length < 2) return { cls: 'ok', txt: 'Talla única' };
    const d = list.indexOf(size) - list.indexOf(defaultSize(p));
    if (d === 0) return { cls: 'ok', txt: 'Talla ideal para ti' };
    if (Math.abs(d) === 1) return { cls: 'ok', txt: d < 0 ? 'Casi perfecta, puede quedar un poco justa' : 'Casi perfecta, puede quedar un poco amplia' };
    return { cls: 'warn', txt: d < 0 ? 'Puede quedar justa' : 'Puede quedar grande' };
  }
  function arHTML(o) {
    const p = byId(o.id), fit = fitInfo(p, o.size);
    return ovHead('Prueba en AR', '<button class="btn btn-dark btn-sm" data-act="ar-camera">' + icon('camera') + (o.cam ? 'Cámara activa' : 'Usar mi cámara') + '</button>') +
      '<div class="ar-stage" id="ar-stage"><video id="ar-video" playsinline muted ' + (o.cam ? '' : 'hidden') + '></video><div class="ar-floor"></div>' +
      '<span class="ar-hint">Arrastra para colocarlo en tu espacio</span>' +
      '<div class="ar-item" id="ar-item" style="width:' + (2 * o.scale) + 'px;left:' + (o.x * 100) + '%;top:' + (o.y * 100) + '%">' + productArt(p, o.ci) + '</div></div>' +
      '<div class="ar-panel"><p class="xs muted" style="margin-bottom:8px">La cámara solo funciona en tu dispositivo. No guardamos ni enviamos imágenes.</p><div class="row between"><b>' + esc(p.name) + '</b><span class="fit ' + fit.cls + ' small">' + fit.txt + '</span></div>' +
      '<label class="small muted mt-s" for="ar-scale">Tamaño</label><input id="ar-scale" type="range" min="50" max="140" value="' + o.scale + '">' +
      (p.colors.length > 1 ? '<div class="swatches" role="group" aria-label="Color">' + p.colors.map((c, i) => '<button class="swatch" data-act="ar-color" data-ci="' + i + '" aria-label="Color ' + (i + 1) + '" aria-pressed="' + (o.ci === i) + '" style="background:' + c[0] + '"></button>').join('') + '</div>' : '') +
      '<div class="pills mt-s" role="group" aria-label="Talla">' + sizesFor(p).map(z => '<button class="pill" data-act="ar-size" data-size="' + z + '" aria-pressed="' + (o.size === z) + '">' + z + '</button>').join('') + '</div>' +
      '<button class="btn btn-primary btn-block mt" data-act="ar-add">Agregar al carrito · ' + fmtMXN(p.price) + '</button></div>';
  }
  function bindAR() {
    const item = $('#ar-item'), stage = $('#ar-stage'); if (!item) return;
    const o = ui.overlay; let drag = false;
    item.addEventListener('pointerdown', e => { drag = true; item.setPointerCapture(e.pointerId); e.preventDefault(); });
    item.addEventListener('pointermove', e => {
      if (!drag) return; const r = stage.getBoundingClientRect();
      o.x = Math.min(.95, Math.max(.05, (e.clientX - r.left) / r.width)); o.y = Math.min(.95, Math.max(.05, (e.clientY - r.top) / r.height));
      item.style.left = o.x * 100 + '%'; item.style.top = o.y * 100 + '%';
    });
    item.addEventListener('pointerup', () => { drag = false; });
    $('#ar-scale').addEventListener('input', e => { o.scale = +e.target.value; item.style.width = 2 * o.scale + 'px'; });
    if (o.cam && arStream) { const v = $('#ar-video'); v.srcObject = arStream; v.play().catch(() => {}); }
  }
  function toggleCamera() {
    const o = ui.overlay;
    if (o.cam) { stopCamera(); o.cam = false; renderOverlay(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Tu navegador no permite usar la cámara. Seguimos con el fondo simulado.'); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(s => {
      if (!ui.overlay || ui.overlay.name !== 'ar') { s.getTracks().forEach(t => t.stop()); return; }
      arStream = s; o.cam = true; renderOverlay();
    }).catch(() => toast('No se activó la cámara. Revisa el permiso del navegador o usa el fondo simulado.'));
  }

  /* ---------- Sostenibilidad ---------- */
  function sustainHTML() {
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const iso = tomorrow.getFullYear() + '-' + String(tomorrow.getMonth() + 1).padStart(2, '0') + '-' + String(tomorrow.getDate()).padStart(2, '0');
    return ovHead('Sostenibilidad') + '<div class="ov-body">' +
      '<div class="card"><div class="card-label">Tu huella estimada</div><div class="eco-big">' + state.co2.toFixed(1) + ' kg</div><p class="small muted mt-s">CO₂e de tus compras y tenis actuales. Cada producto muestra su huella antes de comprar.</p></div>' +
      '<h1 style="font-size:26px">Tus tenis viejos también tienen una segunda vuelta</h1><p class="muted mt-s">Agenda la recolección, dona o recicla y gana 50 puntos por artículo.</p>' +
      '<form data-form="pickup" class="card mt" novalidate>' +
      '<label class="field"><span>¿Qué entregas?</span><select class="input" name="kind"><option>Tenis</option><option>Ropa</option><option>Accesorios</option></select></label>' +
      '<label class="field"><span>Cantidad</span><input class="input" name="qty" type="number" min="1" max="10" value="1"></label>' +
      '<label class="field"><span>¿Qué prefieres?</span><select class="input" name="mode"><option>Reciclar</option><option>Donar</option></select></label>' +
      '<label class="field"><span>Punto de entrega</span><select class="input" name="where">' + PICKUP_POINTS.map(p => '<option>' + p + '</option>').join('') + '</select></label>' +
      '<label class="field"><span>Fecha</span><input class="input" name="date" type="date" min="' + iso + '" value="' + iso + '"></label><div class="err" data-err="pickup"></div>' +
      '<button class="btn btn-primary btn-block" type="submit">Agendar recolección</button></form>' +
      '<h3 class="mt">Recolecciones agendadas</h3>' +
      (state.pickups.length ? state.pickups.map(p => '<div class="pickup"><span>' + esc(p.qty + ' × ' + p.kind + ' · ' + p.mode) + '<br><span class="xs muted">' + esc(p.where) + '</span></span><span class="volt">' + esc(p.date) + '</span></div>').join('') : '<p class="small muted mt-s">Aún no tienes recolecciones. Agenda la primera arriba.</p>') + '</div>';
  }

  /* ---------- Perfil ---------- */
  function profileHTML() {
    return ovHead('Mi perfil') + '<div class="ov-body"><div class="row"><span class="avatar me" style="width:64px;height:64px;font-size:26px">' + esc(state.name[0] || 'S') + '</span><div><h2>' + esc(state.name) + '</h2><p class="small muted">' + esc(state.email) + '<br>Nike Membership · desde ' + esc(state.since) + '</p></div></div>' +
      '<div class="count"><div><b>' + fmtNum(state.points) + '</b><span class="xs muted">puntos</span></div><div><b>' + fmtNum(state.km) + '</b><span class="xs muted">km</span></div><div><b>' + state.workouts + '</b><span class="xs muted">sesiones</span></div></div>' +
      '<button class="btn btn-ghost btn-block mt" data-act="open-privacy">' + icon('leaf') + 'Privacidad y datos</button><h3 class="section-title">Pedidos</h3>' + (state.orders.length ? state.orders.map(o => '<div class="pickup"><span>' + o.id + '<br><span class="xs muted">' + esc(o.items) + '</span></span><span>' + fmtMXN(o.total) + '<br><span class="xs volt">Llega ' + esc(o.eta) + '</span></span></div>').join('') : '<p class="small muted">Aún no tienes pedidos.</p>') +
      '<h3 class="section-title">Proyecto académico</h3><div class="card"><p class="small">Panel de campaña del Entregable 3: descargas, activación, compras y retención por canal (datos simulados).</p><button class="btn btn-primary btn-sm mt" data-act="open-campaign">' + icon('chart') + 'Abrir panel de campaña</button></div>' +
      '<button class="btn btn-dark btn-block mt" data-act="logout">Borrar mis datos y reiniciar demo</button></div>';
  }

  /* ---------- Campaña (Entregable 2 y 3) ---------- */
  const sum = (rows, k) => rows.reduce((a, r) => a + r[k], 0);
  const rowsFor = ch => CAMPAIGN.filter(r => ch === 'Todos' || r.canal === ch);
  const chColor = id => (CAMPAIGN_CHANNELS.find(c => c.id === id) || {}).color || '#ffffff';
  const chShort = id => (CAMPAIGN_CHANNELS.find(c => c.id === id) || { short: id }).short;

  function barChart() {
    const W = 330, H = 130, L = 78, R = 74;
    const tot = CAMPAIGN_CHANNELS.map(c => ({ c, v: sum(rowsFor(c.id), 'descargas') }));
    const max = Math.max.apply(null, tot.map(t => t.v));
    const all = sum(CAMPAIGN, 'descargas');
    let s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Descargas por canal">';
    tot.forEach((t, i) => {
      const y = 12 + i * 38, w = (W - L - R) * t.v / max, dim = ui.campCh !== 'Todos' && ui.campCh !== t.c.id;
      s += '<text x="0" y="' + (y + 17) + '">' + t.c.short + '</text>' +
        '<path class="bar-hit" data-tip="' + t.c.id + ': ' + fmtNum(t.v) + ' descargas (' + pct(t.v / all) + ')" d="M' + L + ' ' + y + ' H' + (L + w - 6) + ' a6 6 0 0 1 6 6 v14 a6 6 0 0 1 -6 6 H' + L + ' Z" fill="' + t.c.color + '" opacity="' + (dim ? .3 : 1) + '"/>' +
        '<text x="' + (L + w + 8) + '" y="' + (y + 17) + '" style="font-weight:700">' + fmtNum(t.v) + '</text>';
    });
    return s + '</svg>';
  }
  function lineChart() {
    const W = 330, H = 190, L = 40, R = 66, T = 10, B = 26;
    const chans = ui.campCh === 'Todos' ? CAMPAIGN_CHANNELS : CAMPAIGN_CHANNELS.filter(c => c.id === ui.campCh);
    const series = chans.map(c => ({ c, v: Array.from({ length: 12 }, (_, w) => sum(CAMPAIGN.filter(r => r.canal === c.id && r.semana === w + 1), 'descargas')) }));
    const max = Math.ceil(Math.max.apply(null, [].concat.apply([], series.map(s => s.v))) / 2000) * 2000;
    const x = i => L + (W - L - R) * i / 11, y = v => T + (H - T - B) * (1 - v / max);
    let s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Descargas por semana">';
    for (let g = 0; g <= 4; g++) { const v = max * g / 4; s += '<line class="grid-line" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + fmtNum(v) + '</text>'; }
    [1, 4, 8, 12].forEach(w => { s += '<text x="' + x(w - 1) + '" y="' + (H - 6) + '" text-anchor="middle">Sem ' + w + '</text>'; });
    series.forEach(sr => {
      s += '<polyline fill="none" stroke="' + sr.c.color + '" stroke-width="2" stroke-linejoin="round" points="' + sr.v.map((v, i) => x(i) + ',' + y(v)).join(' ') + '"/>';
      const last = sr.v[11]; s += '<circle cx="' + x(11) + '" cy="' + y(last) + '" r="4" fill="' + sr.c.color + '" stroke="#161616" stroke-width="2"/><text x="' + (x(11) + 8) + '" y="' + (y(last) + 4) + '">' + sr.c.short + '</text>';
    });
    for (let i = 0; i < 12; i++) {
      const tip = 'Semana ' + (i + 1) + ': ' + series.map(sr => sr.c.short + ' ' + fmtNum(sr.v[i])).join(' · ');
      s += '<rect class="bar-hit" data-tip="' + tip + '" x="' + (x(i) - 11) + '" y="' + T + '" width="22" height="' + (H - T - B) + '" fill="transparent"/>';
    }
    return s + '</svg>';
  }
  function campaignKPIs(rows) {
    const d = sum(rows, 'descargas'), a = sum(rows, 'activados'), c = sum(rows, 'compras'), r = sum(rows, 'retenidos');
    return { d, a, c, r, act: a / d, ret: r / a, ex: sum(rows, 'exposiciones'), cl: sum(rows, 'clics'), v: sum(rows, 'visitas') };
  }
  function campDash() {
    const rows = rowsFor(ui.campCh), k = campaignKPIs(rows), all = ui.campCh === 'Todos';
    const tot = campaignKPIs(CAMPAIGN);
    const per = CAMPAIGN_CHANNELS.map(c => Object.assign({ ch: c }, campaignKPIs(rowsFor(c.id))));
    const top = per.slice().sort((a, b) => b.d - a.d)[0], bestAct = per.slice().sort((a, b) => b.act - a.act)[0], lowAct = per.slice().sort((a, b) => a.act - b.act)[0];
    return '<div class="pills" role="group" aria-label="Canal">' + ['Todos'].concat(CAMPAIGN_CHANNELS.map(c => c.id)).map(c => '<button class="pill" data-act="camp-ch" data-ch="' + c + '" aria-pressed="' + (ui.campCh === c) + '">' + (c === 'Todos' ? 'Todos' : chShort(c)) + '</button>').join('') + '</div>' +
      '<div class="kpis"><div class="kpi"><span class="xs muted">Descargas</span><b>' + fmtNum(k.d) + '</b>' + (all ? '<span class="' + (k.d >= CAMPAIGN_GOAL.descargas ? 'ok' : 'low') + '">Meta: ' + fmtNum(CAMPAIGN_GOAL.descargas) + (k.d >= CAMPAIGN_GOAL.descargas ? ' ✓' : '') + '</span>' : '<span class="xs muted">' + pct(k.d / tot.d) + ' del total</span>') + '</div>' +
      '<div class="kpi"><span class="xs muted">Activación 7 días</span><b>' + pct(k.act) + '</b><span class="' + (k.act >= CAMPAIGN_GOAL.activacion ? 'ok' : 'low') + '">Meta: ≥ ' + pct(CAMPAIGN_GOAL.activacion, 0) + (k.act >= CAMPAIGN_GOAL.activacion ? ' ✓' : ' · por debajo') + '</span></div>' +
      '<div class="kpi"><span class="xs muted">Compras</span><b>' + fmtNum(k.c) + '</b><span class="xs muted">' + pct(k.c / k.d) + ' de descargas</span></div>' +
      '<div class="kpi"><span class="xs muted">Retención 30 días</span><b>' + pct(k.ret) + '</b><span class="xs muted">sobre activados</span></div></div>' +
      '<div class="card"><h3>Descargas por canal</h3>' + barChart() + '</div>' +
      '<div class="card"><h3>Descargas por semana</h3>' + lineChart() + (all ? '<div class="legend">' + CAMPAIGN_CHANNELS.map(c => '<span><i style="background:' + c.color + '"></i>' + c.id + '</span>').join('') + '</div>' : '') + '</div>' +
      '<div class="card"><h3>Lectura</h3><div class="insight"><b>' + top.ch.short + '</b> genera el mayor volumen: ' + fmtNum(top.d) + ' descargas (' + pct(top.d / tot.d) + ').</div>' +
      '<div class="insight"><b>' + bestAct.ch.short + '</b> logra la mejor activación: ' + pct(bestAct.act) + ' de sus descargas.</div>' +
      '<div class="insight"><b>' + lowAct.ch.short + '</b> tiene la activación más baja (' + pct(lowAct.act) + '): conviene mostrar mejor el registro y la primera acción.</div>' +
      '<div class="insight">La activación global es ' + pct(tot.act) + ', justo en el mínimo de ' + pct(CAMPAIGN_GOAL.activacion, 0) + '. Primero hay que proteger la activación y luego aumentar el volumen.</div></div>' +
      '<div class="card table-wrap"><h3>Tabla de datos</h3><table class="data-table mt-s"><thead><tr><th>Canal</th><th>Desc.</th><th>Activ.</th><th>Compras</th><th>Ret. 30d</th></tr></thead><tbody>' +
      per.map(p => '<tr><td>' + p.ch.short + '</td><td>' + fmtNum(p.d) + '</td><td>' + pct(p.act) + '</td><td>' + fmtNum(p.c) + '</td><td>' + pct(p.ret) + '</td></tr>').join('') +
      '<tr><td><b>Total</b></td><td><b>' + fmtNum(tot.d) + '</b></td><td><b>' + pct(tot.act) + '</b></td><td><b>' + fmtNum(tot.c) + '</b></td><td><b>' + pct(tot.ret) + '</b></td></tr></tbody></table><p class="xs muted mt-s">Datos ficticios del Entregable 3 (12 semanas, 3 canales).</p></div>';
  }
  function campFunnel() {
    const k = campaignKPIs(rowsFor(ui.campCh));
    const st = [
      ['Descubrimiento', 'Exposiciones', k.ex, 'CTR (clics / exposiciones)', k.cl / k.ex],
      ['Consideración', 'Visitas a landing o tienda', k.v, 'Visitas / clics', k.v / k.cl],
      ['Conversión', 'Descargas', k.d, 'Descargas / visitas', k.d / k.v],
      ['Activación 7 días', 'Usuarios activados', k.a, 'Activados / descargas', k.a / k.d],
      ['Fidelización', 'Retenidos a 30 días', k.r, 'Retenidos / activados', k.r / k.a]
    ];
    return '<div class="pills" role="group" aria-label="Canal">' + ['Todos'].concat(CAMPAIGN_CHANNELS.map(c => c.id)).map(c => '<button class="pill" data-act="camp-ch" data-ch="' + c + '" aria-pressed="' + (ui.campCh === c) + '">' + (c === 'Todos' ? 'Todos' : chShort(c)) + '</button>').join('') + '</div>' +
      '<div class="card mt">' + st.map(s => '<div class="funnel-row"><div class="row between"><b>' + s[0] + '</b><b>' + fmtNum(s[2]) + '</b></div><span class="xs muted">' + s[1] + '</span>' +
        '<div class="progress mt-s" role="img" aria-label="' + s[3] + ': ' + pct(s[4]) + '"><i style="width:' + Math.min(100, s[4] * 100) + '%"></i></div><span class="xs muted">' + s[3] + ': <b style="color:#fff">' + pct(s[4]) + '</b></span></div>').join('') + '</div>' +
      '<p class="xs muted">Cada barra muestra la tasa de paso de la etapa anterior. Las exposiciones no son equivalentes entre canales, así que se comparan tasas dentro de cada canal.</p>';
  }
  function campEmail() {
    return (prefs().marketing ? '' : '<div class="card"><p class="small">Apagaste los correos y promociones en Privacidad y datos, así que Sofía no recibiría este mensaje.</p></div>') + '<div class="email"><div class="hdr">De: Nike Membership (simulado)<br>Para: ' + esc(state.email || 'sofia.garcia@correo.com') + '<br><b>Asunto: ' + esc(state.name) + ', tu Pegasus 41 ya dio ' + fmtNum(state.km) + ' km. Es hora de renovarlos</b></div>' +
      '<div class="body"><span class="brand">Nike</span><br><span class="xs volt" style="font-weight:800">MEMBERSHIP</span><div class="img">[ imagen: corredora en la lluvia + Vomero 18 ]</div>' +
      '<h4>' + esc(state.name) + ', tus tenis ya dieron todo.</h4><p>Llevas ' + fmtNum(state.km) + ' km y 3 retos completados este mes. Nuestro asistente detectó el desgaste y, por tu pisada y tu meta de 10K, te recomienda el Vomero 18 en tu talla 25.0.</p>' +
      '<div class="perks"><b class="volt">Para ti, solo en la Súper App</b><br>Envío gratis en 24 h · Prueba en AR · Acceso anticipado<br>Recibe puntos al reciclar o donar tus tenis actuales</div>' +
      '<button class="btn btn-primary btn-block" data-act="camp-cta">Abre tu Súper App</button><p class="xs" style="text-align:center;color:#888">Todo Nike en un solo lugar: compra, entrena y comparte.</p></div></div>';
  }
  function campSocial() {
    return '<div class="social"><div class="shdr"><span class="avatar">N</span><div><b>nike_mexico</b><br><span style="color:#777">Patrocinado</span></div></div><div class="post"><span class="tag">NIKE SÚPER APP</span><h4>Todo tu mundo Nike.<br><span>Una sola app.</span></h4><p class="small" style="color:#ccc">Compra, entrena, prueba tus tenis en AR y comparte tus logros con tu comunidad.</p><div><button class="btn btn-primary btn-sm" data-act="camp-cta">Descárgala hoy</button></div></div><div class="cap">Un solo registro, todo Nike. #JustDoIt #NikeSúperApp</div></div>' +
      '<div class="social"><div class="shdr"><span class="avatar">N</span><div><b>nike_mexico</b><br><span style="color:#777">Patrocinado</span></div></div><div class="post"><span class="tag">NIKE SÚPER APP · SOSTENIBILIDAD</span><h4>Tus tenis viejos también tienen <span>una segunda vuelta.</span></h4><p class="small" style="color:#ccc">Agenda la recolección desde la app, dona o recicla y gana puntos. Cada par muestra su huella de carbono antes de que lo compres.</p><div class="row between"><b class="volt" style="font-size:22px">3.1 kg CO₂</b><button class="btn btn-primary btn-sm" data-act="camp-cta">Dona o recicla</button></div></div><div class="cap">Dona, recicla y gana puntos. #JustDoIt</div></div>';
  }
  function campInfluencers() {
    const card = (n, h, why, idea, guion, fmt) => '<div class="card"><div class="row"><span class="avatar">' + n[0] + '</span><div><h3>' + n + '</h3><span class="xs muted">' + h + '</span></div></div>' +
      '<p class="small mt"><b>Por qué se eligió:</b> ' + why + '</p><p class="small mt-s"><b>Idea de contenido:</b> ' + idea + '</p><ol class="small mt-s" style="padding-left:18px">' + guion.map(g => '<li>' + g + '</li>').join('') + '</ol><p class="small mt-s"><b>Formato:</b> ' + fmt + '</p><p class="xs muted mt-s">Publicidad etiquetada con #Publicidad. Las cifras de seguidores deben verificarse al contratar.</p></div>';
    return card('Luisito Comunica', 'YouTube / TikTok', 'su formato de retos encaja con la gamificación de la app y amplía el alcance a hombres y a ciudades fuera de Toluca.', '“Un día con una sola app”: completar retos de entrenamiento, comprar con prueba en AR y compartir logros.', ['Gancho: el reto del día', 'Muestra el registro de un toque', 'Cumple un reto y recibe el logro', 'Prueba un producto en AR', 'Cierre con llamado a descargar'], 'video de 8 a 10 min en YouTube y 3 cortos en TikTok.') +
      card('Yuya', 'Instagram / TikTok / YouTube', 'coincide con el perfil de Sofía y con la función de armar outfits con IA y probarlos en AR.', '“Mi outfit para entrenar”: el asistente arma el look, ella lo prueba en AR y lo compra desde la app.', ['Gancho: armar el look de entrenamiento', 'Pide una recomendación al asistente', 'Prueba la prenda en AR', 'Muestra el reciclaje de prendas', 'Cierre con llamado a descargar'], 'reel de 45 a 60 s en Instagram y TikTok, con stories y encuesta.');
  }
  function campaignHTML() {
    const tabs = [['dash', 'Dashboard'], ['funnel', 'Funnel'], ['email', 'Correo'], ['social', 'Redes'], ['inf', 'Influencers']];
    const body = { dash: campDash, funnel: campFunnel, email: campEmail, social: campSocial, inf: campInfluencers }[ui.campTab]();
    return ovHead('Campaña · 90 días') + '<div class="ov-body"><p class="small muted" style="margin-bottom:10px">Simulación académica · México · datos ficticios</p>' +
      '<div class="pills" role="tablist" style="margin-bottom:12px">' + tabs.map(t => '<button class="pill" role="tab" data-act="camp-tab" data-t="' + t[0] + '" aria-selected="' + (ui.campTab === t[0]) + '">' + t[1] + '</button>').join('') + '</div>' + body + '</div>';
  }


  /* ---------- Privacidad y datos ---------- */
  function sw(key, label, desc) {
    const on = prefs()[key];
    return '<div class="sw-row"><div class="grow"><b>' + label + '</b><p class="xs muted">' + desc + '</p></div><button class="switch" role="switch" aria-checked="' + on + '" aria-label="' + label + '" data-act="pref" data-k="' + key + '"><i></i></button></div>';
  }
  function myData() {
    return { nombre: state.name, correo: state.email, miembro_desde: state.since, aceptaste_aviso: state.consentAt || 'sin registro',
      puntos: state.points, kilometros: state.km, entrenamientos: state.workouts, pedidos: state.orders, recolecciones: state.pickups,
      publicaciones: state.posts.filter(p => p.me).map(p => p.text), preferencias: prefs() };
  }
  function privacyHTML() {
    const never = [
      ['Ubicación exacta y continua', 'No la necesitas para comprar ni entrenar. El clima usa solo tu ciudad.'],
      ['Fotos o video de tu cámara', 'La prueba en AR se procesa en tu dispositivo y no se envía ni se guarda.'],
      ['Datos médicos o de salud sensibles', 'Diagnósticos, peso o ritmo cardiaco con fines clínicos. Para un reto basta con km y tiempo.'],
      ['Contactos, mensajes y fotos personales', 'La comunidad funciona con lo que tú decides publicar.'],
      ['Datos de menores de 18 años sin su tutor', 'La app está pensada para personas de 18 a 30 años.'],
      ['Datos de tarjeta en este prototipo', 'No se pide ningún número de tarjeta.']
    ];
    return ovHead('Privacidad y datos') + '<div class="ov-body">' +
      '<h1 style="font-size:28px">Tus datos, en palabras claras</h1><p class="muted mt-s">Aceptaste el aviso el ' + esc(state.consentAt || 'día de tu registro') + '. Aquí ves qué usamos, qué nunca pedimos y cómo controlarlo.</p>' +
      '<div class="card mt"><div class="card-label">Lo que sí usamos y para qué</div><ul class="plain">' +
      '<li><b>Nombre y correo:</b> crear tu cuenta y avisarte de tu pedido.</li><li><b>Compras, talla y kilómetros:</b> recomendarte calzado y avisarte cuándo renovarlo.</li>' +
      '<li><b>Entrenamientos y puntos:</b> llevar tus retos y logros.</li></ul><p class="xs muted mt-s">Solo los usamos para eso y no los vendemos.</p></div>' +
      '<div class="card"><div class="card-label">Lo que nunca recolectamos</div><ul class="plain">' + never.map(n => '<li><b>' + n[0] + '.</b> ' + n[1] + '</li>').join('') + '</ul></div>' +
      '<div class="card"><div class="card-label">Tú decides</div>' +
      sw('personal', 'Personalización con IA', 'Usa tu historial para recomendarte productos y retos. Apagada, la app funciona igual con contenido general.') +
      sw('marketing', 'Correos y promociones', 'Avisos de lanzamientos y renovación de calzado. Los avisos de tu pedido siempre llegan.') +
      sw('ranking', 'Mostrar mi nombre en el ranking', 'Apagado, otras personas ven “Nombre oculto”.') + '</div>' +
      '<div class="card"><div class="card-label">Tus derechos (acceso, rectificación, cancelación y oposición)</div>' +
      '<details><summary>Acceso: ver mis datos</summary><pre class="data-pre">' + esc(JSON.stringify(myData(), null, 2)) + '</pre></details>' +
      '<form data-form="rectify" class="mt-s" novalidate><p class="small"><b>Rectificación:</b> corrige tu nombre o correo.</p>' +
      '<label class="field mt-s"><span>Nombre</span><input class="input" name="name" value="' + esc(state.name) + '"></label>' +
      '<label class="field"><span>Correo</span><input class="input" name="email" type="email" value="' + esc(state.email) + '"></label><div class="err" data-err="rectify"></div>' +
      '<button class="btn btn-ghost btn-sm" type="submit">Guardar cambios</button></form>' +
      '<p class="small mt"><b>Descargar:</b> llévate una copia de tus datos.</p><button class="btn btn-dark btn-sm mt-s" data-act="download-data">Descargar mis datos (JSON)</button>' +
      '<p class="small mt"><b>Cancelación:</b> borra tu información de este dispositivo.</p><button class="btn btn-dark btn-sm mt-s" data-act="logout">Borrar mis datos</button>' +
      '<p class="small mt"><b>Oposición:</b> usa los interruptores de arriba.</p></div>' +
      '<div class="card"><div class="card-label">Principios y normas que seguimos</div><ul class="plain">' +
      '<li><b>Ley Federal de Protección de Datos Personales en Posesión de los Particulares y su aviso de privacidad:</b> te informamos qué datos usamos y pedimos tu consentimiento.</li>' +
      '<li><b>Derechos ARCO:</b> acceso, rectificación, cancelación y oposición, disponibles arriba.</li>' +
      '<li><b>Transparencia en publicidad:</b> el contenido con creadores se marca como #Publicidad.</li>' +
      '<li><b>Minimización y finalidad:</b> pedimos solo lo necesario y lo usamos solo para lo que te dijimos.</li>' +
      '<li><b>IA explicable:</b> el asistente indica que sus respuestas son simuladas y puedes apagarlo.</li></ul>' +
      '<p class="xs muted mt-s">Resumen educativo del prototipo, no asesoría legal.</p></div></div>';
  }

  function renderOverlay() {
    const o = ui.overlay, el = $('#overlay'); if (!o) return;
    const bodyScroll = $('.ov-body', el) ? $('.ov-body', el).scrollTop : 0;
    el.innerHTML = { ach: () => achHTML(o), workout: () => workoutHTML(o), ar: () => arHTML(o), sustain: sustainHTML, profile: profileHTML, campaign: campaignHTML, privacy: privacyHTML }[o.name]();
    const b = $('.ov-body', el); if (b) b.scrollTop = bodyScroll;
    if (o.name === 'ar') bindAR();
    animateRings();
  }

  /* =====================================================
     Eventos (delegación)
     ===================================================== */
  const acts = {
    'open-product': el => { ui.sheet = { kind: 'product', id: el.dataset.id, ci: 0, size: defaultSize(byId(el.dataset.id)) }; openSheetView('product'); },
    'p-color': el => { ui.sheet.ci = +el.dataset.ci; refreshSheet(); },
    'p-size': el => { ui.sheet.size = el.dataset.size; refreshSheet(); },
    'add-cart': () => { addToCart(ui.sheet.id, ui.sheet.size, 1); toast(byId(ui.sheet.id).name + ' agregado al carrito'); closeSheet(); render(); },
    'ar-from-sheet': () => openAR(ui.sheet.id, ui.sheet.ci, ui.sheet.size),
    'open-ar': el => openAR(el.dataset.id),
    'ar-color': el => { ui.overlay.ci = +el.dataset.ci; renderOverlay(); },
    'ar-size': el => { ui.overlay.size = el.dataset.size; renderOverlay(); },
    'ar-camera': () => toggleCamera(),
    'ar-add': () => { const o = ui.overlay; addToCart(o.id, o.size, 1); toast(byId(o.id).name + ' agregado al carrito'); closeOverlay(); },
    'open-cart': () => { ui.sheet = { kind: 'cart' }; ui.cartStep = 'cart'; openSheetView('cart'); },
    'qty': el => { const [id, size] = el.dataset.k.split('|'); const l = state.cart.find(i => i.id === id && i.size === size); if (!l) return; l.qty += +el.dataset.d; if (l.qty <= 0) state.cart = state.cart.filter(i => i !== l); save(); refreshSheet(); render(); },
    'to-pay': () => { ui.cartStep = 'pay'; refreshSheet(); },
    'cart-back': () => { ui.cartStep = 'cart'; refreshSheet(); },
    'go-shop': () => goTab('shop'),
    'order-ar': () => { closeSheet(); goTab('chat'); sendChat('¿Dónde está mi pedido?'); },
    'close-sheet': () => { closeSheet(); render(); },
    'close-overlay': () => closeOverlay(),
    'shop-cat': el => { ui.shopCat = el.dataset.cat; render(); },
    'plan-sel': el => { ui.plan = el.dataset.id; render(); },
    'start-workout': el => { goTab('train'); startWorkout(el.dataset.id); },
    'wk-pause': () => { ui.overlay.running = !ui.overlay.running; renderOverlay(); },
    'wk-next': () => workoutNext(),
    'wk-end': () => { closeOverlay(); toast('Entrenamiento detenido. Puedes retomarlo cuando quieras.'); },
    'com-tab': el => { ui.comTab = el.dataset.t; render(); },
    'cheer': el => { state.cheered[el.dataset.id] = !state.cheered[el.dataset.id]; save(); render(); },
    'open-share': () => { ui.sheet = { kind: 'share' }; openSheet('<h2>Comparte un logro</h2><form data-form="post" class="mt"><label class="field"><span>Cuéntale a tu comunidad</span><textarea class="input" name="text" rows="3" maxlength="200">¡Completé mi entrenamiento de hoy!</textarea></label><div class="err" data-err="post"></div><button class="btn btn-primary btn-block" type="submit">Publicar</button></form>'); },
    'view-ach': () => showAchievement({ big: '10K', small: 'completado', title: '¡Lo lograste, ' + state.name + '!', sub: 'Nuevo logro desbloqueado' }),
    'share-ach': el => {
      const text = el.dataset.text + ' #NikeSúperApp';
      setFlag('shared');
      if (navigator.share) navigator.share({ text }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Texto copiado para compartir'), () => toast('Logro compartido en tu comunidad'));
      else toast('Logro compartido en tu comunidad');
      state.posts.unshift({ id: 'u' + Date.now(), who: state.name, me: true, when: 'ahora', text: el.dataset.text, cheers: 0 }); save();
    },
    'ask': el => { if (ui.tab !== 'chat') goTab('chat'); sendChat(el.dataset.q); },
    'chat-buy': el => { addToCart(el.dataset.id, null, 1); toast('Agregado con tu talla recomendada'); ui.sheet = { kind: 'cart' }; ui.cartStep = 'cart'; openSheetView('cart'); render(); },
    'outfit-add': el => { el.dataset.ids.split(',').forEach(id => addToCart(id, null, 1)); toast('Outfit agregado al carrito'); ui.sheet = { kind: 'cart' }; ui.cartStep = 'cart'; openSheetView('cart'); render(); },
    'open-sustain': () => openOverlay('sustain'),
    'open-profile': () => openOverlay('profile'),
    'open-privacy': () => openOverlay('privacy'),
    'pref': el => { const k = el.dataset.k; state.prefs = Object.assign(prefs(), { [k]: !prefs()[k] }); save(); toast(prefs()[k] ? 'Activado' : 'Apagado'); renderOverlay(); },
    'download-data': () => {
      const blob = new Blob([JSON.stringify(myData(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mis-datos-nike-super-app.json';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Descargaste una copia de tus datos');
    },
    'open-campaign': () => openOverlay('campaign'),
    'camp-tab': el => { ui.campTab = el.dataset.t; renderOverlay(); },
    'camp-ch': el => { ui.campCh = el.dataset.ch; renderOverlay(); },
    'camp-cta': () => { closeOverlay(true); goTab('home'); toast('Así llegaría Sofía a su Súper App'); },
    'notify': () => { state.notify = !state.notify; save(); toast(state.notify ? 'Te avisamos cuando empiece el drop' : 'Aviso desactivado'); render(); },
    'logout': () => { if (!confirm('Se borrarán tus datos de este prototipo. ¿Continuar?')) return; try { localStorage.removeItem(KEY); } catch (e) { /* ignorar */ } location.reload(); }
  };

  document.addEventListener('click', e => {
    const tab = e.target.closest('[data-tab]');
    if (tab) { goTab(tab.dataset.tab); return; }
    const el = e.target.closest('[data-act]');
    if (el && acts[el.dataset.act]) { acts[el.dataset.act](el, e); return; }
    if (e.target.id === 'sheet') { closeSheet(); render(); }
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!$('#sheet').hidden) { closeSheet(); render(); } else if (ui.overlay) closeOverlay();
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'shop-q') { ui.shopQ = e.target.value; $('#shop-grid').innerHTML = shopGrid(); }
  });

  const setErr = (form, key, msg) => { const n = $('[data-err="' + key + '"]', form); if (n) n.textContent = msg || ''; };

  document.addEventListener('submit', e => {
    const f = e.target; const kind = f.dataset.form; if (!kind) return;
    e.preventDefault();
    const fd = new FormData(f);
    if (kind === 'register') {
      const name = (fd.get('name') || '').toString().trim(), email = (fd.get('email') || '').toString().trim();
      let ok = true;
      setErr(f, 'name', ''); setErr(f, 'email', ''); setErr(f, 'consent', '');
      if (!name) { setErr(f, 'name', 'Escribe tu nombre.'); ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr(f, 'email', 'Escribe un correo válido, por ejemplo nombre@correo.com.'); ok = false; }
      if (!fd.get('consent')) { setErr(f, 'consent', 'Necesitamos que aceptes el aviso de privacidad para continuar.'); ok = false; }
      if (!ok) return;
      const migrated = fd.getAll('merge').length > 0;
      Object.assign(state, defaults(), { registered: true, name, email, since: new Date().getFullYear(), consentAt: new Date().toLocaleDateString('es-MX') });
      if (!migrated) Object.assign(state, { points: 0, km: 0, kmWeek: 0, co2: 0 });
      state.flagsDate = todayKey(); state.posts = COMMUNITY_SEED.map(p => Object.assign({}, p));
      save(); ui.chat = []; ui.tab = 'home'; render();
      toast(migrated ? 'Listo. Traemos tu historial a un solo lugar.' : '¡Bienvenida, ' + name + '!');
    } else if (kind === 'run') {
      const km = parseFloat(fd.get('km'));
      if (!(km > 0) || km > 100) { setErr(f, 'km', 'Escribe los kilómetros, entre 0.1 y 100.'); return; }
      state.km += km; state.kmWeek += km; state.flags.trained = true; save();
      const pts = km * 40;
      if (km >= 10 && !state.achieved10k) { state.achieved10k = true; save(); showAchievement({ big: '10K', small: 'completado', title: '¡Lo lograste, ' + state.name + '!', sub: 'Nuevo logro desbloqueado' }); }
      else toast('Carrera guardada: ' + km.toFixed(1) + ' km · +' + Math.round(pts) + ' pts');
      checkChallenges(); addPoints(pts);
      if (state.km >= SHOE_LIFE && state.km - km < SHOE_LIFE) setTimeout(() => toast('Tus Pegasus 41 llegaron a ' + SHOE_LIFE + ' km. Pregúntale al asistente.'), 2600);
      render();
    } else if (kind === 'rectify') {
      const name = String(fd.get('name') || '').trim(), email = String(fd.get('email') || '').trim();
      if (!name) { setErr(f, 'rectify', 'Escribe tu nombre.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr(f, 'rectify', 'Escribe un correo válido, por ejemplo nombre@correo.com.'); return; }
      state.name = name; state.email = email; save(); toast('Datos actualizados'); renderOverlay();
    } else if (kind === 'chat') {
      const v = fd.get('msg'); f.reset(); sendChat(String(v || ''));
    } else if (kind === 'pay') {
      const total = cartTotal(), co2 = cartCO2(), n = cartCount();
      const eta = new Date(); eta.setDate(eta.getDate() + 1);
      const order = { id: 'NK-' + (1000 + Math.floor(Math.random() * 9000)), total, eta: eta.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }), pts: Math.floor(total / 10), co2,
        items: n + (n === 1 ? ' artículo' : ' artículos') + ' · ' + fd.get('pay') };
      state.orders.unshift(order); state.co2 += co2; state.cart = []; save();
      ui.order = order; ui.cartStep = 'done'; refreshSheet(); render();
      state.flags.bought = true; state.points += order.pts; save();
      checkChallenges(); addPoints(0);
    } else if (kind === 'post') {
      const text = String(fd.get('text') || '').trim();
      if (!text) { setErr(f, 'post', 'Escribe algo para compartir.'); return; }
      state.posts.unshift({ id: 'u' + Date.now(), who: state.name, me: true, when: 'ahora', text, cheers: 0 }); save();
      closeSheet(); setFlag('shared'); addPoints(50); toast('Publicado. +50 pts'); render();
    } else if (kind === 'pickup') {
      const qty = parseInt(fd.get('qty'), 10), date = fd.get('date');
      if (!(qty >= 1 && qty <= 10)) { setErr(f, 'pickup', 'Elige entre 1 y 10 artículos.'); return; }
      if (!date || new Date(date + 'T00:00:00') <= new Date()) { setErr(f, 'pickup', 'Elige una fecha a partir de mañana.'); return; }
      state.pickups.unshift({ qty, kind: fd.get('kind'), mode: fd.get('mode'), where: fd.get('where'), date }); save();
      toast(fd.get('mode') + ' agendado. +' + (qty * 50) + ' pts');
      addPoints(qty * 50); if (ui.overlay && ui.overlay.name === 'sustain') renderOverlay();
    }
  });

  /* Tooltips de las gráficas */
  const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; document.body.appendChild(tip);
  document.addEventListener('pointerover', e => {
    const t = e.target.closest ? e.target.closest('[data-tip]') : null;
    if (!t) { tip.hidden = true; return; }
    tip.textContent = t.dataset.tip; tip.hidden = false; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px';
  });
  document.addEventListener('pointermove', e => { if (!tip.hidden) { tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; } });

  /* Reloj de la barra de estado */
  function tick() { const d = new Date(); $('#clock').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); }
  tick(); setInterval(tick, 30000);

  /* Inicio */
  render();
})();
