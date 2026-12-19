# Geiger-Fischer · Website-Konzept mit Projektkonfigurator

Konzeptionelle Neugestaltung der Website von **Geiger-Fischer Ingenieurpartnerschaft PartG mbB**
(Augsburg) auf Basis der Gestaltungs- und Inhaltsvorgaben von
[geiger-fischer.de](https://www.geiger-fischer.de/leistungen/). Das Projekt überträgt die Idee
des Konfigurators aus
[thomastrumpp/oberland-elektro-konfigurator](https://github.com/thomastrumpp/oberland-elektro-konfigurator)
auf ein Ingenieurbüro für Tragwerksplanung, Sanierung und Energieberatung.

**Vorschau:** <https://aumetron-dev.github.io/customer-geigerfischer/>

> Diese Seite ist eine Vorschau (`noindex, nofollow`) und ersetzt nicht die offizielle Website.
> Vor einer Veröffentlichung unter der offiziellen Domain müssen Inhalte, Rechtstexte und echte
> Fotografien durch die Partnerschaft geprüft und freigegeben werden.

## Was enthalten ist

- **Startseite** (`index.html`): Hero mit Originalmotiv, Leistungsübersicht, interaktiver
  Projektkonfigurator, vollständiges Projektarchiv mit 124 Objekten, menschenzentriertes
  „Über uns“, Kontakt und Footer.
- **Leistungen** (`leistungen.html`): Hochbau & Tragwerk, Sanierung, Energie & EnEV sowie
  SiGeKo & Objektüberwachung mit den belegten Leistungspunkten der bisherigen Website.
- **Über uns** (`ueber-uns.html`): Die Partner Bettina Geiger-Fischer und Axel Geiger mit
  Porträtplatzhalter und ausführlichem Profil, die Gründergeneration Max Geiger und Hans
  Gretzinger – jeweils mit Porträtplatzhalter und „Was ihn ausmacht“ –, Team und ein bewusst
  nachrangiger
  Technik-Abschnitt.
- **Impressum** (`impressum.html`) und **Datenschutz** (`datenschutz.html`): auf die Vorschau
  zugeschnittene Rechtstexte.
- **Projektkonfigurator** (`assets/js/config.js`, `assets/js/app.js`): fünf Schritte,
  Live-Projektbogen, Deep-Links, Teilen, Kopieren, Druck und E-Mail-Versand
  über `mailto:`.
- **Projektarchiv** (`assets/js/projects-data.js`, `assets/js/projects.js`): alle 124 Objekte der
  bisherigen Website (104 Projekte, 10 Sanierungen, 10 Einfamilienhäuser) mit lokalen Bildern,
  Architekturbüros, Filter- und Suchfunktion sowie 29 PDF-Links zu 24 lokal gesicherten PDFs.
- **Aumetron-Copyright**: Auf allen Seiten ist ein dezentes, leicht schräg gestelltes
  Wasserzeichen `© Aumetron GmbH` im Hintergrund eingebunden.
- **Originalarchiv** (`originals/`): Archivhinweise, Quellen und Import-Workflow für den
  vollständigen Snapshot der bisherigen öffentlichen Website.

## Designsystem

Die Gestaltung greift die überwiegend weiße Flächen, den roten Markenstreifen, das
Original-Logo und die Typografie der bisherigen Website auf und übersetzt sie in eine
eigenständige, redaktionelle Bildsprache:

| Token | Wert | Herkunft |
| --- | --- | --- |
| Markenrot | `#d31125` | bisherige Website (`#d31128` / `#d31125`) |
| Text / Linien | `#0b0b0c` | dunkle Typografie, sparsam eingesetzt |
| Weiß / Hellgrau | `#ffffff` / `#f5f5f3` | dominante Flächen der bisherigen Website |
| Display-Schrift | Montserrat (lokal, WOFF2) | Open-Source-Ersatz für Century Gothic der bisherigen Website |
| Lauftext | Inter (lokal, WOFF2) | neutrale, gut lesbare Begleitschrift (Open Source) |

Alle Schriften, Grafiken und Skripte werden lokal geladen. Es gibt keine externen Schriftdienste
und keine Analyse-Tools. Für die Standortanzeige im Kontaktbereich wird Google Maps eingebettet.
Die Schriftdateien werden bei Bedarf über
`.github/workflows/prepare-fonts.yml` als Latin-Subsets neu geladen und anschließend lokal
committet.

## Projektkonfigurator

Der Konfigurator fragt in fünf Schritten ab:

1. Leistungsbereich (Hochbau, Sanierung, Energie/EnEV, SiGeKo)
2. Objektart, Bauweise, Fläche, Geschosse und ggf. Baujahr
3. Gewünschter Umfang und vorhandene Unterlagen
4. Zeitrahmen und Priorität
5. Kontaktdaten und Datenschutzbestätigung

Das Ergebnis ist eine **unverbindliche Projekt- und Aufwandseinschätzung** mit den Kategorien
*Kompakt*, *Standard*, *Erweitert* oder *Umfassend*, einer Leistungsempfehlung und nächsten
Schritten. Es werden **bewusst keine Preise erfunden oder genannt**. Verbindlich wird ein Angebot
erst nach Prüfung der Unterlagen und einem persönlichen Gespräch.

Technische Eigenschaften:

- vollständig clientseitig, keine Server-Kommunikation
- keine dauerhafte Speicherung: Eingaben bleiben nur in der aktuellen Seitensitzung, ein Reload
  setzt den Konfigurator auf den Startzustand zurück
- Deep-Links wie `?service=hochbau#konfigurator`
- E-Mail-Zusammenfassung über `mailto:info@geiger-fischer.de`
- Kopieren, Teilen (Web Share API mit Fallback), Druck/PDF-Ansicht
- Tastaturbedienung, Fokusführung, `aria-live`-Ansagen und sichtbare Fokuszustände
- keine externen Abhängigkeiten, keine Build-Tools

## Lokale Vorschau

```bash
cd geigerfischer
python3 -m http.server 8000
# http://localhost:8000/
```

## Originalmaterial und Archiv

Der öffentliche Auftritt von `geiger-fischer.de` wurde am **16.12.2026** vollständig gesichert:
38 Seiten, 271 Assets, 14 Screenshots sowie Design-Tokens und Personen-Metadaten. Der Snapshot
liegt im Capture-Branch `capture/geiger-fischer-20261216` des Referenz-Repositories
`thomastrumpp/oberland-elektro-konfigurator` und zusätzlich als Workflow-Artefakt
`geiger-fischer-snapshot.zip` (Artefakt-ID `16988006960`, ca. 29,1 MB) vor. Herkunft und Details
stehen in `originals/geiger-fischer-20261216/ARCHIVE_INFO.md`.

Der Import in dieses Repository ist über `.github/workflows/import-originals.yml` vorbereitet.
Solange der Import nicht ausgeführt wurde, enthält `originals/` nur die Metadaten und den
Import-Trigger – nicht die 271 Asset-Dateien selbst.

Wichtige Hinweise aus der Quellprüfung:

- Die vier Porträt-SVGs sind bewusst **neutrale Porträtplatzhalter** mit einer einfachen
  Silhouette, keine erkennbaren Porträts und keine Fotografien. Die Beschreibungen „Was sie
  ausmacht“ sind aus den belegten Rollen, Abschlüssen und Tätigkeitsfeldern abgeleitet und
  erfinden keine privaten Biografie-Details.
- Die Teamseite nennt eine Person verkürzt als „Sandra Ba“. Der Name wurde exakt so übernommen.
- Axel Geiger wird auf der bisherigen Website teils mit `B.Eng.`, teils mit `M.Eng.` geführt;
  hier wurde `B.Eng./M.Eng.` zusammengeführt.
- Die bisherige Website nennt die EnEV 2014. Auf der neuen Seite wird ergänzend darauf
  hingewiesen, dass die Anforderungen heute maßgeblich im GEG geregelt sind.
- Die Projektbilder sind die Originalmotive der bisherigen Website und wurden für die lokale
  Auslieferung als WebP optimiert unter `assets/img/projekte/` gesichert. Die 24 zugehörigen
  Objekt-PDFs liegen unter `assets/pdf/`.

### Echte Porträts einsetzen

Die bisherigen SVGs sind neutrale Platzhalter. Für echte Porträts:

1. Fotos im Format 4:5 (empfohlen: mind. 1600 × 2000 px, WebP/JPG) unter
   `assets/img/` ablegen, z. B. `portrait-bettina.jpg`.
2. In `index.html` und `ueber-uns.html` die `src`-Pfade der jeweiligen `<img>`-Elemente auf die
   neuen Dateien umstellen und `alt` entsprechend anpassen.
3. Die `<figcaption class="portrait-note">`-Hinweise auf „Porträt“ ändern oder entfernen.

Das Original-Logo liegt als `assets/img/logo.png` (198 × 36 px, rote Blöcke links,
„GEIGER - FISCHER“ oben und „Ingenieurpartnerschaft“ darunter) unverändert im Repository.

## Deployment

Der Workflow `.github/workflows/pages.yml` veröffentlicht die Website über GitHub Actions auf
GitHub Pages und schließt dabei den Ordner `originals/` aus dem ausgelieferten Artefakt aus.
`.nojekyll` ist vorhanden, damit Dateien und Ordner mit Unterstrich nicht angefasst werden.

Der vollständige Original-Snapshot liegt in einem privaten Capture-Branch des Referenz-Repos.
Für den einmaligen Import über `.github/workflows/import-originals.yml` muss im Repository das
Secret `SNAPSHOT_TOKEN` hinterlegt sein (Classic PAT mit `repo`-Lesezugriff auf
`thomastrumpp/oberland-elektro-konfigurator`). Der Workflow schreibt die Zugangsdaten nur
temporär in eine `.netrc` auf dem Runner und löscht sie nach dem Klonen wieder. Nach dem
Hinterlegen des Secrets kann der Import jederzeit manuell über `workflow_dispatch` gestartet
werden.

## Struktur

```text
.
├── index.html
├── leistungen.html
├── ueber-uns.html
├── impressum.html
├── datenschutz.html
├── assets/
│   ├── css/style.css
│   ├── fonts/
│   ├── img/projekte/          # 122 optimierte Projektmotive (WebP)
│   ├── pdf/                   # 24 Objekt-PDFs
│   └── js/config.js, app.js, projects-data.js, projects.js
├── originals/                 # Archivhinweise, Metadaten und Import-Trigger
└── .github/workflows/
    ├── pages.yml              # GitHub-Pages-Deployment
    ├── import-originals.yml   # Übernahme des Capture-Branches in originals/
    └── prepare-fonts.yml      # Lokale Open-Source-WOFF2-Schriften
```

## Herkunft des Konzepts

Die Struktur des Konfigurators (Leistungskacheln, dynamische Schritte, Live-Zusammenfassung,
Deep-Links, Teilen und Druck) orientiert sich am Konzept von
[oberland-elektro-konfigurator](https://github.com/thomastrumpp/oberland-elektro-konfigurator).
Die Umsetzung, Inhalte und Gestaltung für Geiger-Fischer wurden eigenständig neu erstellt.
