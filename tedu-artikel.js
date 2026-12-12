/* Tedu-Teaser – Artikel-Verzeichnis der Tedu (tec-edu.net/tedu) auslesen.
   Wird im Browser (window.TeduArtikel) und in der GitHub Action (Node, require) benutzt.
   Bewusst ohne DOM: reines Text-Parsing, damit es überall gleich läuft. */
(function (wurzel, fabrik) {
  if (typeof module === 'object' && module.exports) module.exports = fabrik();
  else wurzel.TeduArtikel = fabrik();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const UEBERSICHT_URL = 'https://tec-edu.net/tedu/';

  const ENTITAETEN = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—',
    auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', hellip: '…',
    bdquo: '„', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', laquo: '«', raquo: '»', shy: '' };

  function entschluesseln(s) {
    return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
      if (e[0] === '#') {
        const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(n) ? String.fromCodePoint(n) : m;
      }
      return Object.prototype.hasOwnProperty.call(ENTITAETEN, e) ? ENTITAETEN[e] : m;
    });
  }

  function reinerText(html) {
    return entschluesseln(String(html).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  }

  /** Alle <a href="…">Text</a> eines HTML-Texts, mit absolut aufgelöster URL. */
  function links(html, basis) {
    const ergebnis = [];
    const re = /<a\b[^>]*?\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi;
    let m;
    while ((m = re.exec(html))) {
      let url;
      try { url = new URL(entschluesseln(m[2].trim()), basis).href; } catch (e) { continue; }
      ergebnis.push({ url, text: reinerText(m[3]) });
    }
    return ergebnis;
  }

  function ausgabeTitelAusSlug(slug) {
    if (slug === 'erste-ausgabe') return 'Ausgabe 1';
    const m = /^ausgabe-(\d+)-(\d)-(\d{4})$/.exec(slug);
    if (!m) return slug.replace(/-/g, ' ');
    return `Ausgabe ${m[1]} (${m[2]}/${m[3]})`; // Notlösung – der Linktext ist verlässlicher
  }

  /** Übersichtsseite → Liste der Ausgaben (neueste zuerst, in Seitenreihenfolge). */
  function parseUebersicht(html, basis = UEBERSICHT_URL) {
    const ausgaben = [];
    const gesehen = new Map();
    for (const l of links(html, basis)) {
      const m = /^https?:\/\/(?:www\.)?tec-edu\.net\/tedu\/([a-z0-9-]+)\/?(?:[?#].*)?$/i.exec(l.url);
      if (!m) continue;
      const slug = m[1].toLowerCase();
      if (!/^ausgabe-|^erste-ausgabe$/.test(slug)) continue;
      const url = `https://tec-edu.net/tedu/${slug}/`;
      if (!gesehen.has(slug)) {
        const a = { slug, url, titel: ausgabeTitelAusSlug(slug), _ausText: false };
        gesehen.set(slug, a);
        ausgaben.push(a);
      }
      // Linktext wie "Ausgabe 10, 2|2025" bevorzugen (der Slug ist nicht immer eindeutig, z. B. "ausgabe-910-2-2025")
      const a = gesehen.get(slug);
      const t = /^Ausgabe\s+(\d+(?:\s*\/\s*\d+)?)\s*[,–-]?\s*(\d)\s*[|/]\s*(\d{4})$/i.exec(l.text);
      if (t && !a._ausText) { a.titel = `Ausgabe ${t[1].replace(/\s+/g, '')} (${t[2]}/${t[3]})`; a._ausText = true; }
    }
    ausgaben.forEach((a) => delete a._ausText);
    return ausgaben;
  }

  /** Zitat "Autor, A. (2026b). Titel. technik-education …" zerlegen. */
  function zerlegeZitat(text) {
    const t = text.replace(/\s+/g, ' ').trim();
    const m = /^(.*?)\s*\((\d{4}[a-z]?|o\.\s?J\.)\)\s*[.:,]?\s*(.+)$/.exec(t);
    if (!m) return { titel: t, autoren: '', jahr: '' };
    let titel = m[3].replace(/^[„“"»]+|[“”"«]+$/g, '');
    // Quellenangabe abschneiden ("… . technik-education (tedu) …"); ? und ! am Titelende bleiben stehen
    const quelle = /([.?!])\s+(?:technik[- ]education|tedu\b|in:\s|In\s)/i.exec(titel);
    if (quelle) titel = titel.slice(0, quelle.index + (quelle[1] === '.' ? 0 : 1));
    titel = titel.replace(/\s*[.]$/, '').trim();
    return { titel, autoren: m[1].replace(/[,;\s]+$/, ''), jahr: m[2] };
  }

  /** Ausgabe-Seite → Artikel mit PDF-Link. Das Gesamtheft-PDF wird übersprungen. */
  function parseAusgabe(html, basis) {
    const artikel = [];
    const gesehen = new Set();
    let heft = '';
    for (const l of links(html, basis)) {
      if (!/\.pdf(?:[?#].*)?$/i.test(l.url)) continue;
      const datei = l.url.split(/[?#]/)[0].split('/').pop().toLowerCase();
      if (/^tedu_\d+_\d+(?:-\d+)?\.pdf$/.test(datei)) { heft = heft || l.url; continue; } // ganzes Heft
      if (/hinweis|manuskript/.test(datei)) continue;              // Autorenhinweise
      if (!l.text || /^(download|pdf|hier)$/i.test(l.text) || l.text.length < 15) continue;
      if (gesehen.has(l.url)) continue;
      gesehen.add(l.url);
      artikel.push(Object.assign(zerlegeZitat(l.text), { pdf: l.url }));
    }
    // Manche Ausgaben haben keine Einzelbeiträge, nur das Gesamtheft
    if (!artikel.length && heft) artikel.push({ titel: 'Gesamtes Heft (alle Beiträge in einem PDF)', autoren: '', jahr: '', pdf: heft });
    return artikel;
  }

  return { UEBERSICHT_URL, parseUebersicht, parseAusgabe, zerlegeZitat, ausgabeTitelAusSlug };
}));
