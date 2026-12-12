#!/usr/bin/env node
/* Liest das Artikel-Verzeichnis von tec-edu.net/tedu und schreibt articles.json.
   Läuft täglich per GitHub Action (.github/workflows/artikel.yml), kann aber auch lokal laufen:
   node scripts/artikel-sammeln.js */
'use strict';
const fs = require('fs');
const path = require('path');
const T = require('../tedu-artikel.js');

const ZIEL = path.join(__dirname, '..', 'articles.json');
const KOPF = { 'user-agent': 'tedu-teaser-artikelliste (+https://github.com/D8W0LF/tedu-teaser)' };

async function holen(url) {
  for (let versuch = 1; ; versuch++) {
    try {
      const r = await fetch(url, { headers: KOPF, signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.text();
    } catch (e) {
      if (versuch >= 3) throw new Error(`${url}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, 2000 * versuch));
    }
  }
}

(async () => {
  const ausgaben = T.parseUebersicht(await holen(T.UEBERSICHT_URL));
  if (!ausgaben.length) throw new Error('Keine Ausgaben auf der Übersichtsseite gefunden – hat sich die Seite geändert?');
  for (const a of ausgaben) {
    a.artikel = T.parseAusgabe(await holen(a.url), a.url);
    console.log(`${a.titel}: ${a.artikel.length} Artikel`);
  }
  const summe = ausgaben.reduce((n, a) => n + a.artikel.length, 0);
  if (!summe) throw new Error('Keine Artikel gefunden – articles.json bleibt unverändert.');

  // Nur schreiben, wenn sich der Inhalt geändert hat (sonst entsteht täglich ein Commit)
  let alt = null;
  try { alt = JSON.parse(fs.readFileSync(ZIEL, 'utf8')); } catch (e) {}
  if (alt && JSON.stringify(alt.ausgaben) === JSON.stringify(ausgaben)) {
    console.log('Keine Änderungen.');
    return;
  }
  const daten = { aktualisiert: new Date().toISOString(), quelle: T.UEBERSICHT_URL, ausgaben };
  fs.writeFileSync(ZIEL, JSON.stringify(daten, null, 1) + '\n');
  console.log(`articles.json geschrieben: ${ausgaben.length} Ausgaben, ${summe} Artikel.`);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
