/* Lakeview Threading Salon concept. No framework, no build step.
   Edit SERVICES and HOURS below to change prices and opening times. */
(function () {
  'use strict';

  // ---- Facts to edit -------------------------------------------------------
  // Prices read from lakeviewthreadingsalon.com/pricing.html on Dec 7, 2026.
  var SERVICES = [
    { group: 'Threading', id: 'threading', items: [
      ['Eyebrow', 13], ['Lip', 6], ['Chin', 6], ['Neck', 6], ['Forehead', 6], ['Sides', 10], ['Full face', 40]
    ]},
    { group: 'Brow and lash tint', id: 'tint', items: [
      ['Eyebrow tint only', 20], ['Eyebrow threading with tint', 30], ['Eyelash tint', 25],
      ['Eyelash lifting', 70], ['Eyelash lamination', 75]
    ]},
    { group: 'Waxing', id: 'waxing', items: [
      ['Eyebrow', 13], ['Lip', 6], ['Lower lip', 3], ['Chin', 6], ['Neck', 6], ['Sides', 10], ['Full face', 45],
      ['Nose', 8], ['Ear', 12], ['Underarm', 15], ['Half arm', 30], ['Full arm', 35], ['Half leg', 45],
      ['Full leg', 50], ['Full leg with bikini', 70], ['Bikini', 40], ['Brazilian', 50], ['Butt', 20],
      ['Half back', 30], ['Full back', 40], ['Back and stomach', 40], ['Full body', 175]
    ]},
    { group: 'Facials', id: 'facials', items: [
      ['Mini facial', 35], ['Herbal skin facial', 65], ['Anti-aging skin facial', 75]
    ]},
    { group: 'Henna', id: 'henna', items: [
      ['Henna tattoo', 15, 'and up']
    ]},
    { group: 'Hair care', id: 'hair', items: [
      ['Hair oil massage', 25, '20 min'], ['Herbal hair oil massage', 30, '25 min']
    ]}
  ];
  // Keys of the services shown in the short list on the home page.
  var QUICK = ['threading:Eyebrow', 'threading:Lip', 'threading:Full face', 'tint:Eyebrow threading with tint', 'waxing:Underarm', 'henna:Henna tattoo'];

  // 0 = Sunday. [open, close] in 24 hour time, or null when closed.
  // Matches the salon's home page and its Google listing on Dec 7, 2026.
  var HOURS = [null, [11, 19], [11, 19], [11, 19], [11, 19], [11, 19], [10, 17]];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var STORE_KEY = 'lts-concept-requests';
  var CART_KEY = 'lts-concept-cart';
  // --------------------------------------------------------------------------

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* storage blocked: page still works */ } }

  var BY_KEY = {};
  SERVICES.forEach(function (g) {
    g.items.forEach(function (it) {
      BY_KEY[g.id + ':' + it[0]] = { key: g.id + ':' + it[0], group: g.group, name: it[0], price: it[1], note: it[2] || '' };
    });
  });
  var cart = load(CART_KEY, []).filter(function (k) { return BY_KEY[k]; });

  function fmtHour(h) { var s = h >= 12 ? 'pm' : 'am'; var n = h % 12 || 12; return n + ' ' + s; }
  function fmtTime(mins) {
    var h = Math.floor(mins / 60), m = mins % 60, s = h >= 12 ? 'pm' : 'am';
    return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + s;
  }
  function label(s) { return s.group + ': ' + s.name; }
  function priceText(s) { return '$' + s.price + (s.note === 'and up' ? '+' : ''); }
  function total() { return cart.reduce(function (t, k) { return t + BY_KEY[k].price; }, 0); }
  function hasFrom() { return cart.some(function (k) { return BY_KEY[k].note === 'and up'; }); }
  function totalText() { return '$' + total() + (hasFrom() ? ' and up' : ''); }

  // ---- Price rows -----------------------------------------------------------
  function rowButton(s, showGroup) {
    var b = el('button', { type: 'button', class: 'row', 'data-key': s.key, 'aria-pressed': 'false' });
    b.appendChild(el('span', { class: 'tick', 'aria-hidden': 'true' }));
    var nm = el('span', { class: 'nm', text: showGroup ? s.name + ' ' : s.name });
    b.appendChild(nm);
    var note = [showGroup ? s.group.toLowerCase() : '', s.note].filter(Boolean).join(', ');
    if (note) b.appendChild(el('span', { class: 'nt', text: note }));
    b.appendChild(el('span', { class: 'dots', 'aria-hidden': 'true' }));
    b.appendChild(el('span', { class: 'pr', text: '$' + s.price }));
    return b;
  }

  function buildMenus() {
    var quick = $('[data-quick]');
    QUICK.forEach(function (k) { if (BY_KEY[k]) quick.appendChild(el('li', {}, [rowButton(BY_KEY[k], true)])); });

    var menu = $('[data-menu]'), jump = $('[data-jump]'), sel = $('[data-add-service]');
    SERVICES.forEach(function (g) {
      var jb = el('button', { type: 'button', text: g.group });
      jb.addEventListener('click', function () {
        var t = document.getElementById('grp-' + g.id);
        t.scrollIntoView({ block: 'start' }); t.focus({ preventScroll: true });
      });
      jump.appendChild(jb);

      var h = el('h2', { id: 'grp-' + g.id, tabindex: '-1', text: g.group + ' ' });
      h.appendChild(el('small', { text: g.items.length + (g.items.length === 1 ? ' service' : ' services') }));
      var ul = el('ul', { class: 'menu-list menu-cols' });
      var og = el('optgroup', { label: g.group });
      g.items.forEach(function (it) {
        var s = BY_KEY[g.id + ':' + it[0]];
        ul.appendChild(el('li', {}, [rowButton(s, false)]));
        og.appendChild(el('option', { value: s.key, text: s.name + ' ' + priceText(s) }));
      });
      menu.appendChild(el('div', { class: 'menu-group' }, [h, ul]));
      sel.appendChild(og);
    });
  }

  function renderCart() {
    $$('button.row').forEach(function (b) {
      b.setAttribute('aria-pressed', cart.indexOf(b.getAttribute('data-key')) > -1 ? 'true' : 'false');
    });
    var tray = $('[data-tray]');
    tray.hidden = cart.length === 0;
    $('[data-tray-count]').textContent = cart.length + (cart.length === 1 ? ' service' : ' services');
    $('[data-tray-total]').textContent = totalText();
    $('[data-form-total]').textContent = totalText();
    var picked = $('[data-picked]');
    picked.textContent = '';
    cart.forEach(function (k) {
      var s = BY_KEY[k];
      var c = el('button', { type: 'button', class: 'chip', 'data-remove': k, 'aria-label': 'Remove ' + label(s) });
      c.appendChild(el('span', { text: label(s) }));
      c.appendChild(el('b', { text: priceText(s) }));
      c.appendChild(el('i', { text: 'Remove' }));
      picked.appendChild(c);
    });
    save(CART_KEY, cart);
  }
  function toggle(k) {
    var i = cart.indexOf(k);
    if (i > -1) cart.splice(i, 1); else cart.push(k);
    renderCart();
  }

  // ---- Hours ----------------------------------------------------------------
  function chicagoNow() {
    // Read the clock in the salon's time zone, wherever the visitor is.
    try {
      var p = {};
      new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return { day: DAYS.indexOf(p.weekday), mins: parseInt(p.hour, 10) * 60 + parseInt(p.minute, 10) };
    } catch (e) { var d = new Date(); return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() }; }
  }
  function renderHours() {
    var now = chicagoNow();
    $$('[data-hours]').forEach(function (dl) {
      dl.textContent = '';
      [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
        var h = HOURS[d];
        var row = el('div', d === now.day ? { class: 'today' } : {});
        row.appendChild(el('dt', { text: DAYS[d] }));
        row.appendChild(el('dd', { text: h ? fmtHour(h[0]) + ' to ' + fmtHour(h[1]) : 'Closed' }));
        dl.appendChild(row);
      });
    });
    var h = HOURS[now.day], open = h && now.mins >= h[0] * 60 && now.mins < h[1] * 60, msg;
    if (open) msg = 'Open now until ' + fmtHour(h[1]) + '. Walk-ins welcome.';
    else if (h && now.mins < h[0] * 60) msg = 'Closed now. Opens today at ' + fmtHour(h[0]) + '.';
    else {
      var n = now.day, i = 0;
      do { n = (n + 1) % 7; i++; } while (!HOURS[n] && i < 8);
      msg = 'Closed now. Opens ' + (i === 1 ? 'tomorrow' : DAYS[n]) + ' at ' + fmtHour(HOURS[n][0]) + '.';
    }
    $$('[data-open-status]').forEach(function (s) {
      s.textContent = msg; s.classList.toggle('is-open', !!open); s.classList.toggle('is-closed', !open);
    });
  }

  // ---- Booking form -----------------------------------------------------------
  function isoDate(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function parseDate(v) { var p = v.split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  function setErr(name, msg, field) {
    var e = $('[data-err="' + name + '"]');
    e.textContent = msg || ''; e.hidden = !msg;
    (field || []).forEach(function (f) { if (msg) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid'); });
  }
  function fillTimes() {
    var date = $('#f-date'), time = $('#f-time'), d = parseDate(date.value), keep = time.value;
    time.textContent = '';
    if (!d || isNaN(d)) { time.appendChild(el('option', { value: '', text: 'Pick a day first' })); return; }
    var h = HOURS[d.getDay()];
    if (!h) {
      time.appendChild(el('option', { value: '', text: 'Closed that day' }));
      setErr('when', 'The salon is closed on ' + DAYS[d.getDay()] + 's. Pick another day.', [date]);
      return;
    }
    setErr('when', '', [date, time]);
    time.appendChild(el('option', { value: '', text: 'Choose a time' }));
    // Last request slot is 30 minutes before close.
    for (var m = h[0] * 60; m <= h[1] * 60 - 30; m += 30) {
      var o = el('option', { value: String(m), text: fmtTime(m) });
      if (String(m) === keep) o.selected = true;
      time.appendChild(o);
    }
  }
  function initForm() {
    var form = $('#book-form'), date = $('#f-date'), today = new Date(), max = new Date();
    max.setDate(max.getDate() + 60);
    date.min = isoDate(today); date.max = isoDate(max);
    date.addEventListener('change', fillTimes);

    $('[data-add-service]').addEventListener('change', function () {
      if (this.value && cart.indexOf(this.value) === -1) { cart.push(this.value); renderCart(); setErr('services', ''); }
      this.value = '';
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = $('#f-name'), phone = $('#f-phone'), time = $('#f-time'), first = null;
      var d = parseDate(date.value), digits = phone.value.replace(/\D/g, '');

      if (!cart.length) { setErr('services', 'Pick at least one service.'); first = first || $('#add-service'); } else setErr('services', '');

      var whenMsg = '';
      if (!d || isNaN(d)) whenMsg = 'Pick a day.';
      else if (date.value < isoDate(new Date())) whenMsg = 'That day has passed. Pick today or later.';
      else if (!HOURS[d.getDay()]) whenMsg = 'The salon is closed on ' + DAYS[d.getDay()] + 's. Pick another day.';
      else if (!time.value) whenMsg = 'Choose a time.';
      var whenField = whenMsg === 'Choose a time.' ? time : date;
      date.removeAttribute('aria-invalid'); time.removeAttribute('aria-invalid');
      setErr('when', whenMsg, whenMsg ? [whenField] : []);
      if (whenMsg) first = first || whenField;

      if (!name.value.trim()) { setErr('name', 'Add your name.', [name]); first = first || name; } else setErr('name', '', [name]);
      if (digits.length < 10) { setErr('phone', 'Add a 10 digit mobile number so the salon can confirm.', [phone]); first = first || phone; } else setErr('phone', '', [phone]);

      if (first) { first.focus(); return; }

      var when = DAYS[d.getDay()] + ', ' + d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) + ' at ' + fmtTime(+time.value);
      var req = {
        id: Date.now(), sent: new Date().toISOString(), name: name.value.trim(), phone: phone.value.trim(),
        when: when, services: cart.map(function (k) { return label(BY_KEY[k]) + ' ' + priceText(BY_KEY[k]); }),
        total: totalText(), note: $('#f-note').value.trim()
      };
      var all = load(STORE_KEY, []); all.unshift(req); save(STORE_KEY, all);

      $('[data-done-text]').textContent = req.name + ', your request for ' + when + ' (' + req.services.length +
        (req.services.length === 1 ? ' service, ' : ' services, ') + req.total + ') is saved on this device.';
      form.hidden = true;
      var done = $('[data-done]'); done.hidden = false; done.focus();
      cart = []; renderCart(); form.reset(); fillTimes();
    });

    [['#f-name', 'name'], ['#f-phone', 'phone']].forEach(function (pair) {
      $(pair[0]).addEventListener('input', function () { setErr(pair[1], '', [this]); });
    });
    $('#f-time').addEventListener('change', function () { if (this.value) setErr('when', '', [this]); });

    $('[data-again]').addEventListener('click', function () {
      $('[data-done]').hidden = true; form.hidden = false; $('#add-service').focus();
    });
  }

  // ---- Demo staff inbox --------------------------------------------------------
  function renderInbox() {
    var box = $('[data-inbox]'), all = load(STORE_KEY, []);
    box.textContent = '';
    if (!all.length) { box.appendChild(el('p', { class: 'empty', text: 'No demo requests yet. Send one from the Book page and it will show here.' })); return; }
    all.forEach(function (r) {
      var card = el('article', { class: 'req' });
      card.appendChild(el('h2', { text: r.when }));
      card.appendChild(el('p', { text: r.name + ', ' + r.phone }));
      card.appendChild(el('p', { text: r.services.join(', ') }));
      card.appendChild(el('p', { text: 'Estimated total: ' + r.total }));
      if (r.note) card.appendChild(el('p', { text: 'Note: ' + r.note }));
      card.appendChild(el('p', { class: 'fine', text: 'Received ' + new Date(r.sent).toLocaleString('en-US') }));
      box.appendChild(card);
    });
  }

  // ---- Router --------------------------------------------------------------------
  var TITLES = { home: 'Lakeview Threading Salon', services: 'Services and prices', book: 'Book', gallery: 'Gallery', visit: 'Visit', admin: 'Demo staff inbox' };
  function route(isFirst) {
    var name = (location.hash || '').replace(/^#\/?/, '').split(/[/?]/)[0] || 'home';
    if (!TITLES[name]) name = 'home';
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== name; });
    $$('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = (name === 'home' ? '' : TITLES[name] + ' | ') + 'Lakeview Threading Salon website concept';
    if (name === 'admin') renderInbox();
    if (!isFirst) { window.scrollTo(0, 0); $('#main').focus({ preventScroll: true }); }
  }

  // ---- Concept panel ---------------------------------------------------------------
  var lastFocus = null;
  function openPanel(from) { lastFocus = from; $('[data-panel]').hidden = false; $('[data-close-concept]').focus(); }
  function closePanel() { $('[data-panel]').hidden = true; if (lastFocus) lastFocus.focus(); }
  function initPanel() {
    var panel = $('[data-panel]'), tabs = $$('[role="tab"]', panel);
    function pick(t) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
        if (j < 0 && e.key !== 'ArrowLeft') return;
        var n = tabs[(j + tabs.length) % tabs.length]; pick(n); n.focus(); e.preventDefault();
      });
    });
    $$('[data-open-concept]').forEach(function (b) { b.addEventListener('click', function () { openPanel(b); }); });
    $('[data-close-concept]').addEventListener('click', closePanel);
    panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });
    document.addEventListener('keydown', function (e) {
      if (panel.hidden) return;
      if (e.key === 'Escape') closePanel();
      if (e.key === 'Tab') {
        var f = $$('button:not([hidden]):not([tabindex="-1"]), a[href]', panel).filter(function (n) { return n.offsetParent !== null; });
        if (e.shiftKey && document.activeElement === f[0]) { f[f.length - 1].focus(); e.preventDefault(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { f[0].focus(); e.preventDefault(); }
      }
    });
  }

  var toastTimer;
  function toast(msg) {
    var t = $('[data-toast]'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 2500);
  }

  // ---- Start --------------------------------------------------------------------------
  buildMenus(); renderCart(); renderHours(); initForm(); initPanel(); route(true);
  window.addEventListener('hashchange', function () { route(false); });
  setInterval(renderHours, 60000);

  document.addEventListener('click', function (e) {
    var row = e.target.closest('button.row');
    if (row) { toggle(row.getAttribute('data-key')); return; }
    var chip = e.target.closest('[data-remove]');
    if (chip) { toggle(chip.getAttribute('data-remove')); $('#add-service').focus(); return; }
    var copy = e.target.closest('[data-copy]');
    if (copy) {
      var text = copy.getAttribute('data-copy');
      var ok = function () { toast('Copied ' + text); };
      var fail = function () { toast('Press and hold the text to copy it.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fail); else fail();
      return;
    }
    if (e.target.closest('[data-clear]')) { save(STORE_KEY, []); renderInbox(); toast('Demo requests cleared.'); }
  });
})();
