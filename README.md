# Tedu-Teaser

Kleine Web-App, die aus Tedu-Artikeln (PDF) Vorschaubilder erzeugt und sie mit dem Link per Teilen-Menü an WhatsApp schickt.
Reines HTML/CSS/JS ohne Build-Schritt.

## Benutzen

1. PDF-Link einfügen (oder PDF-Datei auswählen) → „PDF laden“. Alternativ: `…/?url=<Link>` aufrufen.
2. Titel, Zusammenfassung und Kernpunkte prüfen und bei Bedarf anpassen → „Karten aktualisieren“.
3. Karten antippen, die mitgeschickt werden sollen → „Auswahl teilen“ → WhatsApp.

Optional in den Einstellungen: eigener Claude-API-Schlüssel (KI-Zusammenfassung + Zitat-Karte) und ein Proxy-Präfix,
falls der Server das direkte Laden per CORS blockiert.

## Hosting (GitHub Pages)

Settings → Pages → „Deploy from a branch“ → `main` / `/ (root)`. Die App braucht HTTPS (Web Share API, Service Worker);
alle Pfade sind relativ, sie läuft also auch unter `https://<user>.github.io/tedu-teaser/`.

Auf Android über „Zum Startbildschirm hinzufügen“ installieren – danach erscheint Tedu-Teaser im Teilen-Menü
für PDFs und Links. iOS unterstützt das Teilen-Ziel nicht; dort Link einfügen oder Datei auswählen.
