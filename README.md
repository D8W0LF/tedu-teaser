# Tedu-Teaser

Kleine Web-App, die aus Tedu-Artikeln (PDF) Vorschaubilder erzeugt und sie mit dem Link per Teilen-Menü an WhatsApp schickt.
Reines HTML/CSS/JS ohne Build-Schritt.

## Benutzen

1. PDF-Link einfügen (oder PDF-Datei auswählen) → „PDF laden“. Alternativ: `…/?url=<Link>` aufrufen.
2. Titel, Zusammenfassung und Kernpunkte prüfen und bei Bedarf anpassen → „Karten aktualisieren“.
3. Format wählen: **Status (9:16)** für den WhatsApp-Status (Standard) oder **Chat (4:5)**.
   Im Status-Format steht der Link mit QR-Code auf jeder Karte, weil WhatsApp den Begleittext im Status meist weglässt.
4. Karten antippen, die mitgeschickt werden sollen → „Auswahl teilen“ → WhatsApp → „Mein Status“.

Optional in den Einstellungen: eigener Claude-API-Schlüssel (KI-Zusammenfassung + Zitat-Karte) und ein Proxy-Präfix,
falls der Server das direkte Laden per CORS blockiert.

## Artikelliste

Oben in der App kann man einen Artikel direkt aus der Tedu wählen. Die Liste kommt von https://tec-edu.net/tedu/
(Übersicht → Ausgabe-Seiten → PDF-Links, Parser in `tedu-artikel.js`):

- Bei jedem Laden versucht die App, die Seite live abzurufen (direkt bzw. über den Proxy aus den Einstellungen).
  tec-edu.net erlaubt das direkte Abrufen aus dem Browser vermutlich nicht (CORS) – dann ohne Proxy kein Live-Abruf.
- Fallback: `articles.json`, die die GitHub Action `Artikelliste aktualisieren` täglich (und manuell unter
  Actions → „Run workflow“) erzeugt und committet. Die App liest sie direkt von raw.githubusercontent.com.

## Hosting (GitHub Pages)

Settings → Pages → „Deploy from a branch“ → `main` / `/ (root)`. Die App braucht HTTPS (Web Share API, Service Worker);
alle Pfade sind relativ, sie läuft also auch unter `https://<user>.github.io/tedu-teaser/`.

Auf Android über „Zum Startbildschirm hinzufügen“ installieren – danach erscheint Tedu-Teaser im Teilen-Menü
für PDFs und Links. iOS unterstützt das Teilen-Ziel nicht; dort Link einfügen oder Datei auswählen.

## Fremdcode

`qrcode.js`: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4 von Kazuhiko Arase, MIT-Lizenz (unverändert).
