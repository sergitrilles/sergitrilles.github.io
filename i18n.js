/* Traducción ES → VA / EN de la página de visitas, que se dibuja en el navegador.
   Las demás páginas ya se publican traducidas. */
(function () {
  var LANGS = ['es', 'va', 'en'];
  var HTML_LANG = { es: 'es', va: 'ca-ES-valencia', en: 'en' };
  var LOCALE = { es: 'es-ES', va: 'ca-ES', en: 'en-GB' };

  // "castellano": ["valencià", "English"]
  var D = {
    "Cambiar entre tema claro y oscuro": ["Canviar entre tema clar i fosc", "Switch between light and dark theme"],
    "Idioma": ["Idioma", "Language"],
    "Visitas": ["Visites", "Visits"],
    "Quién pasa por la web, según GoatCounter. No usa cookies ni guarda direcciones IP. Se actualiza cada día.": ["Qui passa pel web, segons GoatCounter. No fa servir galetes ni guarda adreces IP. Es actualitza cada dia.", "Who visits the site, according to GoatCounter. It uses no cookies and stores no IP addresses. Updated daily."],
    "Periodo": ["Període", "Period"],
    "7 días": ["7 dies", "7 days"],
    "30 días": ["30 dies", "30 days"],
    "90 días": ["90 dies", "90 days"],
    "Cargando datos…": ["Carregant dades…", "Loading data…"],
    "Visitantes por día": ["Visitants per dia", "Visitors per day"],
    "{n} visitantes": ["{n} visitants", "{n} visitors"],
    "Día": ["Dia", "Day"],
    "Visitantes": ["Visitants", "Visitors"],
    "visitantes": ["visitants", "visitors"],
    "en los últimos {d} días": ["en els últims {d} dies", "in the last {d} days"],
    "últimos {d} días": ["últims {d} dies", "last {d} days"],
    "media al día": ["mitjana diària", "daily average"],
    "visitantes por día": ["visitants per dia", "visitors per day"],
    "día con más visitas": ["dia amb més visites", "busiest day"],
    "Páginas": ["Pàgines", "Pages"],
    "Procedencia": ["Procedència", "Referrers"],
    "Países": ["Països", "Countries"],
    "Navegadores": ["Navegadors", "Browsers"],
    "Sistemas": ["Sistemes", "Systems"],
    "Pantallas": ["Pantalles", "Screens"],
    "Portada": ["Portada", "Home page"],
    "Directo o desconocido": ["Directe o desconegut", "Direct or unknown"],
    "Desconocido": ["Desconegut", "Unknown"],
    "Sin datos todavía.": ["Encara no hi ha dades.", "No data yet."],
    "Móviles": ["Mòbils", "Phones"],
    "Móviles grandes y tabletas pequeñas": ["Mòbils grans i tauletes petites", "Large phones and small tablets"],
    "Tabletas y portátiles pequeños": ["Tauletes i portàtils petits", "Tablets and small laptops"],
    "Ordenadores": ["Ordinadors", "Computers"],
    "Pantallas grandes (más que HD)": ["Pantalles grans (més que HD)", "Large screens (above HD)"],
    "Actualizado el {d}": ["Actualitzat el {d}", "Updated {d}"],
    "Panel completo en GoatCounter": ["Tauler complet a GoatCounter", "Full dashboard on GoatCounter"],
    "Todavía no hay datos: la primera actualización llegará en las próximas horas.": ["Encara no hi ha dades: la primera actualització arribarà en les pròximes hores.", "No data yet: the first update will arrive within a few hours."],
    "Proyectos": ["Projectes", "Projects"],
    "Investigación": ["Recerca", "Research"],
    "Contacto": ["Contacte", "Contact"],
    "Ver como tabla": ["Veure com a taula", "Show as table"],
    "Ocultar tabla": ["Amagar la taula", "Hide table"],
    "Portada en valenciano": ["Portada en valencià", "Home page (Valencian)"],
    "Portada en inglés": ["Portada en anglés", "Home page (English)"],
    "CV en valenciano": ["CV en valencià", "CV (Valencian)"],
    "CV en inglés": ["CV en anglés", "CV (English)"],
    "st-01, inicio": ["st-01, inici", "st-01, home"],
    "Principal": ["Principal", "Main"]
  };

  // plantillas: claves con {x}, de la más larga a la más corta
  var TPL = Object.keys(D).filter(function (k) { return k.indexOf('{') >= 0; })
    .sort(function (a, b) { return b.length - a.length; })
    .map(function (k) {
      var names = [];
      var re = k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w+)\}/g, function (_, n) { names.push(n); return '(.+?)'; });
      return { key: k, re: new RegExp('^' + re + '$'), names: names };
    });

  function pick() {
    try { var q = new URLSearchParams(location.search).get('lang'); if (LANGS.indexOf(q) >= 0) return q; } catch (e) {}
    try { var s = localStorage.getItem('lang'); if (LANGS.indexOf(s) >= 0) return s; } catch (e) {}
    var n = (navigator.language || 'es').toLowerCase();
    if (n.indexOf('ca') === 0 || n.indexOf('valencia') >= 0) return 'va';
    if (n.indexOf('es') === 0) return 'es';
    return 'en';
  }
  var lang = pick();

  function fill(tpl, vars) { return tpl.replace(/\{(\w+)\}/g, function (_, n) { return vars[n] != null ? vars[n] : ''; }); }

  // traduce un texto en castellano al idioma actual
  function tr(es) {
    if (lang === 'es') return es;
    var i = lang === 'va' ? 0 : 1, r = D[es];
    if (r) return r[i];
    for (var j = 0; j < TPL.length; j++) {
      var m = TPL[j].re.exec(es);
      if (m) {
        var vars = {}; TPL[j].names.forEach(function (n, k) { vars[n] = m[k + 1]; });
        return fill(D[TPL[j].key][i], vars);
      }
    }
    return es;
  }

  var ATTRS = ['aria-label', 'alt', 'placeholder', 'title'];
  function translateNode(root) {
    if (!root) return;
    if (root.nodeType === 3) return textNode(root);
    if (root.nodeType !== 1 || root.tagName === 'SCRIPT' || root.tagName === 'STYLE') return;
    attrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) textNode(n);
      else if (n.tagName !== 'SCRIPT' && n.tagName !== 'STYLE') attrs(n);
    }
  }
  function textNode(n) {
    if (n.__src === undefined) n.__src = n.nodeValue;
    var raw = n.__src, core = raw.trim();
    if (!core) return;
    var out = tr(core);
    var v = raw.replace(core, out);
    if (n.nodeValue !== v) n.nodeValue = v;
  }
  function attrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!el.hasAttribute(a)) continue;
      el.__srcA = el.__srcA || {};
      if (el.__srcA[a] === undefined) el.__srcA[a] = el.getAttribute(a);
      var v = tr(el.__srcA[a]);
      if (el.getAttribute(a) !== v) el.setAttribute(a, v);
    }
  }

  function apply() {
    document.documentElement.lang = HTML_LANG[lang];
    translateNode(document.body);
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
  }

  function setLang(l) {
    if (LANGS.indexOf(l) < 0 || l === lang) return;
    lang = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
    apply();
    document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }

  window.I18N = {
    get lang() { return lang; },
    locale: function () { return LOCALE[lang]; },
    t: function (es, vars) { return fill(tr(es), vars || {}); },
    nf: function (n, opts) { return Number(n).toLocaleString(LOCALE[lang], opts); },
    setLang: setLang
  };

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lang]');
    if (b) setLang(b.dataset.lang);
  });

  function start() {
    apply();
    // lo que se pinte después (listas, contadores, gráfica) también se traduce
    new MutationObserver(function (muts) {
      muts.forEach(function (m) { m.addedNodes.forEach(translateNode); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
