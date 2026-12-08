/* Hello Media site v2 : consentement cookies (RGPD) + animations douces.
   Le pixel Meta, le CAPI et GA4 ne se chargent QUE si l'utilisateur clique « Accepter ». */
(function () {
  'use strict';
  var META_PIXEL_ID = '1752722625448113'; // Pixel Meta Hello Media
  var GA4_ID = 'G-M20M0L3F67';            // GA4 Hello Media
  // CAPI : chaque événement du pixel est doublé côté serveur (/api/capi, fonction Vercel)
  // avec le même event_id, pour que Meta les dédoublonne. Le jeton reste côté serveur (variable META_CAPI_TOKEN).
  var KEY = 'hm_consent_v1';
  var lang = document.documentElement.lang || 'fr';
  var T = {
    fr: { t: 'Cookies', p: 'Avec votre accord, nous utilisons des cookies pour mesurer l’audience du site et de nos pubs (Meta, Google). Détails : ', a: 'politique de confidentialité', ok: 'Accepter', no: 'Refuser' },
    en: { t: 'Cookies', p: 'With your consent, we use cookies to measure traffic to the site and our ads (Meta, Google). Details: ', a: 'privacy policy', ok: 'Accept', no: 'Decline' },
    pl: { t: 'Pliki cookie', p: 'Za Twoją zgodą używamy plików cookie do pomiaru ruchu w serwisie i skuteczności reklam (Meta, Google). Szczegóły: ', a: 'polityka prywatności', ok: 'Akceptuję', no: 'Odrzucam' }
  }[lang] || null;

  var MAX_AGE = 395 * 864e5; // 13 mois
  function read() {
    try {
      var r = localStorage.getItem(KEY); if (!r) return null;
      var o = JSON.parse(r);
      if (!o || !o.t || Date.now() - o.t > MAX_AGE) { localStorage.removeItem(KEY); return null; }
      return o.v;
    } catch (e) { return null; }
  }
  function write(v) { try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) { /* stockage bloqué : le choix vaut pour la page */ } }
  function isPlaceholder(v) { return !v || /A_REMPLACER/.test(v); }
  var loaded = false;

  function loadTrackers() {
    if (loaded) return; loaded = true;
    if (!isPlaceholder(META_PIXEL_ID)) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', META_PIXEL_ID);
      track('PageView');
    }
    if (!isPlaceholder(GA4_ID)) {
      var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_ID); document.head.appendChild(g);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });
      window.gtag('js', new Date());
      window.gtag('config', GA4_ID, { anonymize_ip: true, cookie_expires: 395 * 86400 });
    }
  }

  // Envoi d'un événement Meta : pixel (navigateur) + CAPI (serveur), même event_id.
  function cookie(n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : undefined; }
  function eid() { return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); }
  function track(name, data) {
    if (!window.fbq) return;
    var id = eid();
    window.fbq('track', name, data || {}, { eventID: id });
    var fbc = cookie('_fbc');
    if (!fbc) { var c = new URLSearchParams(location.search).get('fbclid'); if (c) fbc = 'fb.1.' + Date.now() + '.' + c; }
    var body = JSON.stringify({ event_name: name, event_id: id, event_source_url: location.href, fbp: cookie('_fbp'), fbc: fbc, custom_data: data || {} });
    // laisse le temps au pixel de poser _fbp, puis envoie au serveur
    setTimeout(function () {
      try {
        body = JSON.stringify(Object.assign(JSON.parse(body), { fbp: cookie('_fbp') }));
        if (navigator.sendBeacon) navigator.sendBeacon('/api/capi/', new Blob([body], { type: 'application/json' }));
        else fetch('/api/capi/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true });
      } catch (e) { /* rien */ }
    }, name === 'PageView' ? 800 : 0);
  }

  function banner() {
    if (!T || document.getElementById('cb')) return;
    var d = document.createElement('div');
    d.id = 'cb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-labelledby', 'cb-t');
    d.innerHTML = '<h2 id="cb-t">' + T.t + '</h2><p>' + T.p + '<a href="' + ({en: '/en/privacy.html', pl: '/pl/polityka-prywatnosci.html'}[lang] || '/confidentialite.html') + '">' + T.a + '</a>.</p>' +
      '<div class="row"><button type="button" class="btn btn-ref" data-c="no">' + T.no + '</button><button type="button" class="btn btn-acc" data-c="ok">' + T.ok + '</button></div>';
    document.body.appendChild(d);
    d.className = 'on';
    d.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      write(c === 'ok' ? 'granted' : 'denied');
      d.className = '';
      if (c === 'ok') loadTrackers();
    });
  }

  var v = read();
  if (v === 'granted') loadTrackers(); else if (v !== 'denied') banner();

  // Lien « Gérer mes cookies » : réaffiche le choix (retirer un consentement rechargera la page sans trackers).
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cookies]');
    if (!t) return;
    e.preventDefault();
    try { localStorage.removeItem(KEY); } catch (x) { /* rien */ }
    if (loaded) { location.reload(); } else { banner(); var b = document.getElementById('cb'); if (b) b.className = 'on'; }
  });

  // Boutons d'appel : événement « Contact » (si consentement), puis fenêtre Hello Media avec le calendrier Calendly intégré.
  // Si Calendly ne se charge pas (bloqueur, réseau), le lien s'ouvre normalement vers calendly.com.
  var CAL_JS = 'https://assets.calendly.com/assets/external/widget.js';
  var CAL_TXT = {
    fr: { t: 'Réserve ton appel découverte', p: '30 minutes en visio, gratuit et sans engagement. On regarde ton tunnel ensemble et on te dit franchement où tu perds du chiffre d’affaires.', n: 'Le calendrier s’affiche en anglais, l’appel se fait en français.', c: 'Fermer', l: 'Chargement du calendrier…' },
    en: { t: 'Book your discovery call', p: '30-minute video call, free and with no commitment. We look at your funnel together and tell you plainly where you are losing revenue.', n: 'Pick a time slot below.', c: 'Close', l: 'Loading the calendar…' },
    pl: { t: 'Umów bezpłatną rozmowę', p: '30 minut online, bezpłatnie i bez zobowiązań. Razem przeglądamy Twój lejek i szczerze mówimy, gdzie tracisz przychody.', n: 'Kalendarz wyświetla się po angielsku, rozmowa odbywa się po polsku.', c: 'Zamknij', l: 'Ładowanie kalendarza…' }
  }[lang] || null;
  var calReady = null;
  function loadCalendly() {
    if (calReady) return calReady;
    calReady = new Promise(function (ok, ko) {
      if (window.Calendly) return ok();
      var s = document.createElement('script'); s.src = CAL_JS; s.async = true;
      s.onload = function () { window.Calendly ? ok() : ko(); };
      s.onerror = ko;
      document.head.appendChild(s);
      setTimeout(ko, 6000);
    });
    calReady.catch(function () { calReady = null; });
    return calReady;
  }
  function utm() {
    var p = new URLSearchParams(location.search), o = {};
    [['utm_source', 'utmSource'], ['utm_medium', 'utmMedium'], ['utm_campaign', 'utmCampaign'], ['utm_content', 'utmContent'], ['utm_term', 'utmTerm']]
      .forEach(function (k) { if (p.get(k[0])) o[k[1]] = p.get(k[0]); });
    return o;
  }
  var dlg = null, dlgUrl = '';
  function calDialog() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.id = 'cal'; dlg.setAttribute('aria-labelledby', 'cal-t');
    dlg.innerHTML = '<div class="cal-head"><button type="button" class="cal-x" aria-label="' + CAL_TXT.c + '">×</button>' +
      '<h2 id="cal-t">' + CAL_TXT.t + '</h2><p>' + CAL_TXT.p + '</p><p class="cal-n">' + CAL_TXT.n + '</p></div>' +
      '<div class="cal-body"><div class="cal-w"><p class="cal-l">' + CAL_TXT.l + '</p></div></div>';
    document.body.appendChild(dlg);
    dlg.querySelector('.cal-x').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); // clic sur le fond
    dlg.addEventListener('close', function () { document.documentElement.classList.remove('cal-open'); });
    return dlg;
  }
  function openCal(href) {
    var d = calDialog();
    var url = href + (href.indexOf('?') < 0 ? '?' : '&') + 'hide_gdpr_banner=1';
    if (dlgUrl !== url) {
      dlgUrl = url;
      var w = d.querySelector('.cal-w');
      w.innerHTML = '<p class="cal-l">' + CAL_TXT.l + '</p>';
      window.Calendly.initInlineWidget({ url: url, parentElement: w, utm: utm() });
    }
    document.documentElement.classList.add('cal-open');
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-cta]');
    if (!a) return;
    track('Contact', { content_name: 'Appel decouverte', cta_position: a.getAttribute('data-cta') });
    if (window.gtag) window.gtag('event', 'cta_click', { cta_position: a.getAttribute('data-cta') });
    var href = a.getAttribute('href') || '';
    if (!CAL_TXT || !/calendly\.com/.test(href) || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    a.setAttribute('aria-busy', 'true');
    loadCalendly().then(function () { openCal(href); }, function () { location.href = href; })
      .then(function () { a.removeAttribute('aria-busy'); });
  });
  // Préchargement discret au survol, pour une ouverture plus rapide
  document.addEventListener('pointerover', function (e) {
    if (e.target.closest && e.target.closest('[data-cta][href*="calendly.com"]')) loadCalendly().catch(function () {});
  }, { passive: true });

  // Réservation confirmée dans Calendly : événement « Schedule » (Meta) et « generate_lead » (GA4), si consentement.
  var booked = false;
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://calendly.com' || !e.data || e.data.event !== 'calendly.event_scheduled' || booked) return;
    booked = true;
    track('Schedule', { content_name: 'Appel decouverte' });
    if (window.gtag) window.gtag('event', 'generate_lead', { method: 'calendly' });
  });

  // Reveal on scroll
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  // Boutons et curseur, repris de la V1 : anneau qui suit la souris et grossit sur les éléments cliquables,
  // boutons "aimantés". Souris uniquement, jamais en reduced-motion.
  var ring = document.getElementById('ring');
  var fine = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (!reduce && fine) {
    if (ring) {
      var cx = 0, cy = 0, tx = 0, ty = 0, seen = false;
      window.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; if (!seen) { seen = true; cx = tx; cy = ty; ring.style.opacity = '1'; } }, { passive: true });
      (function loop() { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; ring.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; requestAnimationFrame(loop); })();
      var SEL = '.btn,.nav a,.burger summary,.lang a,summary,a';
      document.addEventListener('mouseover', function (e) { if (e.target.closest && e.target.closest(SEL)) ring.classList.add('grow'); });
      document.addEventListener('mouseout', function (e) { if (e.target.closest && e.target.closest(SEL)) ring.classList.remove('grow'); });
    }
    document.querySelectorAll('.btn-lg,.btn-nav').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + (e.clientX - (r.left + r.width / 2)) * 0.24 + 'px,' + (e.clientY - (r.top + r.height / 2)) * 0.34 + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = 'translate(0,0)'; });
    });
  }

  // Menu mobile : se ferme après un clic sur un lien
  document.querySelectorAll('.burger-panel a').forEach(function (a) {
    a.addEventListener('click', function () { var d = a.closest('details'); if (d) d.removeAttribute('open'); });
  });
})();
