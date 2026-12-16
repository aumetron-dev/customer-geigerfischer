/* ==========================================================================
   Geiger-Fischer · Projektkonfigurator
   Reine Daten- und Berechnungslogik (ohne DOM-Abhängigkeit, testbar).
   Grundsatz: keine erfundenen Preise – nur eine unverbindliche Einordnung
   von Umfang, Planungsaufwand und sinnvollen nächsten Schritten.
   ========================================================================== */

(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.GFConfig = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STORAGE_KEY = 'gf-konfigurator-v1';
  var CONTACT_EMAIL = 'info@geiger-fischer.de';
  var PHONE_DISPLAY = '0821 / 57 90 57';
  var PHONE_HREF = 'tel:+49821579057';
  var TOTAL_STEPS = 5;

  var SERVICE_ORDER = ['hochbau', 'sanierung', 'enev', 'sige'];

  var SERVICES = {
    hochbau: {
      id: 'hochbau',
      short: 'Hochbau',
      title: 'Hochbau & Tragwerk',
      summary: 'Statik, Bewehrungspläne und Nachweise für Neubau und Bestand.',
      icon: 'building',
      objectTitle: 'Welches Tragwerk planen Sie?',
      scopeTitle: 'Was sollen wir für Sie übernehmen?',
      buildingTypes: [
        { value: 'efh', label: 'Einfamilienhaus', hint: 'Neubau oder Erweiterung eines Wohnhauses.' },
        { value: 'mfh', label: 'Mehrfamilienhaus / Wohnungsbau', hint: 'Geschosswohnungsbau und Wohnanlagen.' },
        { value: 'gewerbe', label: 'Gewerbe / Büro', hint: 'Geschäftsgebäude, Bürohäuser, Mischnutzung.' },
        { value: 'industrie', label: 'Industrie / Halle', hint: 'Produktionshallen, Logistik, großformatige Tragwerke.' },
        { value: 'oeffentlich', label: 'Öffentliches Gebäude', hint: 'Schulen, Kitas, Verwaltung, Infrastruktur.' },
        { value: 'sonstiges', label: 'Sonstiges Projekt', hint: 'Wir ordnen Ihren Fall gern gemeinsam ein.' }
      ],
      constructions: true,
      floors: true,
      year: false,
      areaLabel: 'Fläche in m² (ca.)',
      areaHint: 'Eine ungefähre Angabe genügt – z. B. Grundfläche oder Bruttogeschossfläche.',
      scope: [
        { value: 'statik', label: 'Prüffähige Statik', hint: 'Tragwerksberechnung für Massiv-, Holz- oder Stahlbau.' },
        { value: 'plaene', label: 'Positions- & Bewehrungspläne', hint: 'Ausführungspläne inklusive Stahllisten.' },
        { value: 'stahl', label: 'Stahlliste / Stahlschätzung', hint: 'Mengen und Kosten frühzeitig abschätzen.' },
        { value: 'vergabe', label: 'Vergabe & Ausschreibung', hint: 'Vorbereitung und Mitwirkung bei der Vergabe.' },
        { value: 'ueberwachung', label: 'Objektüberwachung', hint: 'Begleitung der Ausführung auf der Baustelle.' },
        { value: 'abnahme', label: 'Bewehrungsabnahme', hint: 'Kontrolle der Bewehrung vor dem Betonieren.' },
        { value: 'brand', label: 'Feuerwiderstandsnachweis', hint: 'Nachweis der Feuerwiderstandsdauer.' },
        { value: 'schall', label: 'Schallschutznachweis', hint: 'Nachweis bauakustischer Anforderungen.' },
        { value: 'beratung', label: 'Noch unklar – bitte beraten', hint: 'Wir klären den sinnvollen Umfang gemeinsam.' }
      ],
      defaults: [
        'Tragwerksplanung und prüffähige Statik',
        'Abstimmung mit Architektur und Bauherrschaft'
      ]
    },
    sanierung: {
      id: 'sanierung',
      short: 'Sanierung',
      title: 'Sanierung im Bestand',
      summary: 'Bestandsaufnahme, tragfähige Lösungen und Ausführungspläne.',
      icon: 'renew',
      objectTitle: 'Welchen Bestand möchten Sie sanieren?',
      scopeTitle: 'Welche Schritte sind für Sie wichtig?',
      buildingTypes: [
        { value: 'efh', label: 'Einfamilienhaus', hint: 'Umbau, Erweiterung oder energetische Sanierung.' },
        { value: 'mfh', label: 'Mehrfamilienhaus / Wohnungsbau', hint: 'Ertüchtigung und Umbau im bewohnten Bestand.' },
        { value: 'gewerbe', label: 'Gewerbe / Büro', hint: 'Umbau, Nutzungsänderung oder Aufstockung.' },
        { value: 'oeffentlich', label: 'Öffentliches Gebäude', hint: 'Kitas, Schulen, Verwaltung und Bestandsbauten.' },
        { value: 'bestand', label: 'Denkmal / besonderer Bestand', hint: 'Substanz erhalten und tragfähig weiterentwickeln.' },
        { value: 'sonstiges', label: 'Sonstiges Projekt', hint: 'Wir ordnen Ihren Fall gern gemeinsam ein.' }
      ],
      constructions: true,
      floors: true,
      year: true,
      areaLabel: 'Fläche in m² (ca.)',
      areaHint: 'Eine ungefähre Angabe genügt – z. B. Grundfläche oder Nutzfläche.',
      scope: [
        { value: 'aufnahme', label: 'Bestandsaufnahme vor Ort', hint: 'Daten und Substanz des Gebäudes erfassen.' },
        { value: 'beratung', label: 'Maßnahmenberatung', hint: 'Varianten und sinnvolle Eingriffe abwägen.' },
        { value: 'berechnung', label: 'Prüffähige Berechnung', hint: 'Tragwerk im Bestand nachweisen oder ertüchtigen.' },
        { value: 'ausfuehrung', label: 'Ausführungspläne', hint: 'Konkrete Pläne für die Umsetzung.' },
        { value: 'waerme', label: 'Wärmeschutz', hint: 'Bauphysikalische Anforderungen prüfen.' },
        { value: 'schall', label: 'Schallschutz', hint: 'Schallschutz im Bestand bewerten.' },
        { value: 'brand', label: 'Feuerwiderstand', hint: 'Brandschutztechnische Nachweise.' },
        { value: 'unklar', label: 'Noch unklar – bitte beraten', hint: 'Wir klären den sinnvollen Umfang gemeinsam.' }
      ],
      defaults: [
        'Bestandsaufnahme und tragfähige Sanierungslösung',
        'Bauphysikalische Einordnung von Wärme, Schall und Brandschutz'
      ]
    },
    enev: {
      id: 'enev',
      short: 'Energie',
      title: 'Energie & EnEV',
      summary: 'Energieausweise, Nachweise und KfW-Beratung für Wohn- und Nichtwohngebäude.',
      icon: 'energy',
      objectTitle: 'Welches Gebäude bewerten wir?',
      scopeTitle: 'Welche Nachweise oder Beratungen brauchen Sie?',
      buildingTypes: [
        { value: 'wg-neubau', label: 'Wohngebäude – Neubau', hint: 'Nachweise und Energieausweis für neues Wohnen.' },
        { value: 'wg-bestand', label: 'Wohngebäude – Bestand', hint: 'Einordnung, Energieausweis und Fördermöglichkeiten.' },
        { value: 'nwg-neubau', label: 'Nichtwohngebäude – Neubau', hint: 'Bilanzierung nach DIN V 18599.' },
        { value: 'nwg-bestand', label: 'Nichtwohngebäude – Bestand', hint: 'Bestandsbewertung und Nachweise.' },
        { value: 'umbau', label: 'Anbau, Umbau oder Sanierung', hint: 'Anforderungen im Bestand bei Veränderungen.' },
        { value: 'unklar', label: 'Noch unklar', hint: 'Wir klären die passende Nachweisart gemeinsam.' }
      ],
      constructions: false,
      floors: false,
      year: true,
      areaLabel: 'Beheizte Nutzfläche in m² (ca.)',
      areaHint: 'Eine ungefähre Angabe reicht für die erste Einordnung.',
      scope: [
        { value: 'ausweis', label: 'Energieausweis', hint: 'Bedarf oder Verbrauch, für Wohn- und Nichtwohngebäude.' },
        { value: 'nachweis', label: 'Nachweis EnEV / GEG', hint: 'Anforderungen an Neubau, Umbau und Bestand.' },
        { value: 'din18599', label: 'DIN V 18599', hint: 'Bilanzierung von Nichtwohngebäuden.' },
        { value: 'kfw', label: 'KfW-Beratung', hint: 'Förderprogramme im Neubau und Bestand prüfen.' },
        { value: 'kfw-antrag', label: 'KfW-Antrag / Bestätigung', hint: 'Antragstellung und Bestätigung zur Vorlage bei Banken.' },
        { value: 'pruefung', label: 'Prüfung vorhandener Nachweise', hint: 'Sachverständigenprüfung durch Bettina Geiger-Fischer.' },
        { value: 'unklar', label: 'Noch unklar – bitte beraten', hint: 'Wir klären den sinnvollen Umfang gemeinsam.' }
      ],
      defaults: [
        'Energieausweis und passende Nachweise',
        'Einordnung der Fördermöglichkeiten (z. B. KfW)'
      ]
    },
    sige: {
      id: 'sige',
      short: 'SiGeKo',
      title: 'SiGeKo & Objektüberwachung',
      summary: 'Sicherheitskoordination, Objektüberwachung, Abnahmen und Dokumentation.',
      icon: 'shield',
      objectTitle: 'Welche Baumaßnahme begleiten wir?',
      scopeTitle: 'Welchen Umfang wünschen Sie sich?',
      buildingTypes: [
        { value: 'neubau', label: 'Neubau', hint: 'Begleitung von der Planung bis zur Übergabe.' },
        { value: 'umbau', label: 'Umbau / Sanierung', hint: 'Sicher koordinieren im laufenden Bestand.' },
        { value: 'abbruch', label: 'Abbruch / Rückbau', hint: 'Rückbau planen und Sicherheit gewährleisten.' },
        { value: 'mehrere', label: 'Mehrere Bauabschnitte', hint: 'Koordination über mehrere Phasen.' },
        { value: 'sonstiges', label: 'Sonstiges Projekt', hint: 'Wir ordnen Ihren Fall gern gemeinsam ein.' }
      ],
      constructions: false,
      floors: false,
      year: false,
      areaLabel: 'Fläche in m² (ca.)',
      areaHint: 'Optional – eine ungefähre Angabe hilft bei der Einordnung.',
      scope: [
        { value: 'planung', label: 'SiGeKo-Planung', hint: 'Sicherheits- und Gesundheitsschutzkoordination.' },
        { value: 'begehung', label: 'Baustellenbegehung', hint: 'Regelmäßige Kontrollen und Protokolle.' },
        { value: 'ueberwachung', label: 'Objektüberwachung', hint: 'Termine, Qualität und Ausführung im Blick.' },
        { value: 'abnahme', label: 'Bewehrungsabnahme', hint: 'Kontrolle der Bewehrung vor dem Betonieren.' },
        { value: 'doku', label: 'Dokumentation & Abschluss', hint: 'Unterlagen für Behörden und Bauherrschaft.' },
        { value: 'unklar', label: 'Noch unklar – bitte beraten', hint: 'Wir klären den sinnvollen Umfang gemeinsam.' }
      ],
      defaults: [
        'Sicherheits- und Gesundheitsschutzkoordination (SiGeKo)',
        'Dokumentation und Begleitung auf der Baustelle'
      ]
    }
  };

  var CONSTRUCTIONS = [
    { value: 'massiv', label: 'Massivbau', hint: 'Beton, Mauerwerk oder Mischkonstruktion.' },
    { value: 'holz', label: 'Holzbau', hint: 'Holzrahmen, Massivholz oder Hybrid.' },
    { value: 'stahl', label: 'Stahlbau', hint: 'Stahl- und Verbundtragwerke.' },
    { value: 'misch', label: 'Mischbauweise', hint: 'Mehrere Bauweisen im selben Tragwerk.' },
    { value: 'offen', label: 'Noch offen – bitte beraten', hint: 'Die Bauweise wird noch entschieden.' }
  ];

  var DOCUMENTS = [
    { value: 'complete', label: 'Vollständig vorhanden', hint: 'Pläne, Schnitte und relevante Unterlagen liegen vor.' },
    { value: 'partial', label: 'Teilweise vorhanden', hint: 'Wir sichten, was da ist, und fragen gezielt nach.' },
    { value: 'none', label: 'Noch nicht vorhanden', hint: 'Wir starten mit einer Bestandsaufnahme oder ersten Skizze.' },
    { value: 'unknown', label: 'Noch offen', hint: 'Das klären wir im ersten Gespräch.' }
  ];

  var TIMELINES = [
    { value: 'asap', label: 'Sofort / dringend', hint: 'Das Projekt drängt – wir prüfen kurzfristige Möglichkeiten.' },
    { value: '1-3', label: 'In 1–3 Monaten', hint: 'Der Start ist absehbar.' },
    { value: '3-6', label: 'In 3–6 Monaten', hint: 'Die Planung läuft bereits oder beginnt bald.' },
    { value: 'later', label: 'Später / noch offen', hint: 'Erst einmal unverbindlich einordnen.' }
  ];

  var PRIORITIES = [
    { value: 'time', label: 'Terminsicherheit', hint: 'Verlässliche Abläufe und klare Meilensteine.' },
    { value: 'cost', label: 'Kostentransparenz', hint: 'Sinnvolle Maßnahmen ohne unnötige Eingriffe.' },
    { value: 'clarity', label: 'Technische Klärung', hint: 'Offene Fragen sauber und nachvollziehbar beantworten.' },
    { value: 'support', label: 'Ganzheitliche Begleitung', hint: 'Von der ersten Skizze bis zur Baustelle.' }
  ];

  var FLOORS = ['1', '2', '3', '4', '5', '6 oder mehr'];

  var EFFORT_LEVELS = [
    {
      key: 'kompakt',
      label: 'Kompakt',
      description: 'Überschaubarer Umfang mit wenigen Schnittstellen. Eine erste Einschätzung ist meist nach kurzer Prüfung möglich.'
    },
    {
      key: 'standard',
      label: 'Standard',
      description: 'Typisches Planungs- und Abstimmungspaket mit mehreren Fachthemen. Ein klarer Ablauf und feste Ansprechpartner zahlen sich aus.'
    },
    {
      key: 'erweitert',
      label: 'Erweitert',
      description: 'Mehrere Leistungsbereiche und Schnittstellen treffen aufeinander. Eine strukturierte Planung und frühe Abstimmung sind besonders wichtig.'
    },
    {
      key: 'umfassend',
      label: 'Umfassend',
      description: 'Großer oder komplexer Projektumfang mit vielen Beteiligten. Wir empfehlen ein frühes Koordinationsgespräch, bevor Details festgelegt werden.'
    }
  ];

  var DISCLAIMER =
    'Unverbindliche Projekt- und Aufwandseinschätzung – kein Angebot und keine Preisangabe. ' +
    'Verbindlich wird es nach Prüfung der Unterlagen und einem persönlichen Gespräch.';

  function isKnownService(value) {
    return typeof value === 'string' && Object.prototype.hasOwnProperty.call(SERVICES, value);
  }

  function trimString(value) {
    return typeof value === 'string' ? value.trim() : '';
  }

  function createInitialState() {
    return {
      service: null,
      buildingType: '',
      construction: '',
      area: '',
      floors: '',
      year: '',
      scope: [],
      documents: '',
      timeline: '',
      priority: '',
      name: '',
      company: '',
      email: '',
      phone: '',
      location: '',
      message: '',
      privacy: false,
      step: 0,
      completed: false,
      startedAt: new Date().toISOString()
    };
  }

  function normalizeState(raw) {
    var base = createInitialState();
    if (!raw || typeof raw !== 'object') {
      return base;
    }

    base.service = isKnownService(raw.service) ? raw.service : null;
    base.buildingType = trimString(raw.buildingType);
    base.construction = trimString(raw.construction);
    base.area = trimString(raw.area);
    base.floors = trimString(raw.floors);
    base.year = trimString(raw.year);
    base.scope = Array.isArray(raw.scope)
      ? raw.scope.filter(function (item, index, list) {
          return typeof item === 'string' && list.indexOf(item) === index;
        })
      : [];
    base.documents = trimString(raw.documents);
    base.timeline = trimString(raw.timeline);
    base.priority = trimString(raw.priority);
    base.name = trimString(raw.name);
    base.company = trimString(raw.company);
    base.email = trimString(raw.email);
    base.phone = trimString(raw.phone);
    base.location = trimString(raw.location);
    base.message = trimString(raw.message);
    base.privacy = raw.privacy === true;
    base.startedAt = trimString(raw.startedAt) || base.startedAt;

    var step = Number(raw.step);
    base.step = isFinite(step) ? Math.max(0, Math.min(TOTAL_STEPS - 1, Math.floor(step))) : 0;
    base.completed = raw.completed === true;

    if (!base.service && base.step > 0) {
      base.step = 0;
    }
    if (base.completed && validationErrorsForAll(base).length > 0) {
      base.completed = false;
    }
    return base;
  }

  function loadState(storage) {
    try {
      var target = storage || (typeof window !== 'undefined' ? window.localStorage : null);
      if (!target) {
        return createInitialState();
      }
      var serialized = target.getItem(STORAGE_KEY);
      if (!serialized) {
        return createInitialState();
      }
      return normalizeState(JSON.parse(serialized));
    } catch (error) {
      return createInitialState();
    }
  }

  function saveState(state, storage) {
    try {
      var target = storage || (typeof window !== 'undefined' ? window.localStorage : null);
      if (!target) {
        return false;
      }
      target.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      return false;
    }
  }

  function clearState(storage) {
    try {
      var target = storage || (typeof window !== 'undefined' ? window.localStorage : null);
      if (target) {
        target.removeItem(STORAGE_KEY);
      }
      return true;
    } catch (error) {
      return false;
    }
  }

  function getService(serviceId) {
    return isKnownService(serviceId) ? SERVICES[serviceId] : null;
  }

  function getOptionLabel(options, value) {
    for (var i = 0; i < options.length; i += 1) {
      if (options[i].value === value) {
        return options[i].label;
      }
    }
    return '';
  }

  function getBuildingTypeLabel(state) {
    var service = getService(state.service);
    return service ? getOptionLabel(service.buildingTypes, state.buildingType) : '';
  }

  function getConstructionLabel(state) {
    return getOptionLabel(CONSTRUCTIONS, state.construction);
  }

  function getScopeOptions(state) {
    var service = getService(state.service);
    return service ? service.scope : [];
  }

  function getScopeLabels(state) {
    var options = getScopeOptions(state);
    return options
      .filter(function (option) {
        return state.scope.indexOf(option.value) !== -1;
      })
      .map(function (option) {
        return option.label;
      });
  }

  function parseArea(state) {
    var raw = trimString(state.area).replace(',', '.');
    if (!raw) {
      return 0;
    }
    var parsed = Number(raw);
    if (!isFinite(parsed) || parsed <= 0) {
      return 0;
    }
    return parsed;
  }

  function parseFloors(state) {
    var raw = trimString(state.floors);
    if (!raw) {
      return 0;
    }
    var parsed = parseInt(raw, 10);
    return isFinite(parsed) ? parsed : 0;
  }

  function formatArea(area) {
    if (!area) {
      return '';
    }
    var rounded = Math.round(area);
    return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m²';
  }

  function getSteps(state) {
    var service = getService(state.service);
    var scopeOptions = service ? service.scope : [];

    var objectFields = [];
    if (service) {
      objectFields.push({
        field: 'area',
        label: service.areaLabel,
        type: 'number',
        min: 0,
        step: 10,
        placeholder: 'z. B. 480',
        hint: service.areaHint,
        inputMode: 'decimal'
      });
      if (service.floors) {
        objectFields.push({
          field: 'floors',
          label: 'Geschosse',
          type: 'select',
          placeholder: 'Bitte wählen',
          options: FLOORS.map(function (value) {
            return { value: value, label: value };
          })
        });
      }
      if (service.year) {
        objectFields.push({
          field: 'year',
          label: 'Baujahr (ca.)',
          type: 'text',
          placeholder: 'z. B. 1978',
          hint: 'Optional – bei Bestandsgebäuden hilfreich.',
          inputMode: 'numeric'
        });
      }
    }

    return [
      {
        id: 'service',
        short: 'Leistung wählen',
        kicker: 'Schritt 1 · Leistung',
        title: 'Worum geht es bei Ihrem Projekt?',
        lead: 'Wählen Sie den Leistungsbereich, der am besten passt. Sie können Ihre Angaben jederzeit anpassen.',
        blocks: []
      },
      {
        id: 'object',
        short: 'Objekt & Größe',
        kicker: 'Schritt 2 · Objekt',
        title: service ? service.objectTitle : 'Welches Objekt planen Sie?',
        lead: service
          ? 'Ein paar Eckdaten genügen für eine erste Einordnung. Alle Angaben sind freiwillig, helfen aber bei der Einschätzung.'
          : 'Bitte wählen Sie zuerst einen Leistungsbereich.',
        blocks: [
          {
            type: 'single',
            field: 'buildingType',
            legend: 'Objektart',
            options: service ? service.buildingTypes : [],
            required: true
          },
          service && service.constructions
            ? {
                type: 'single',
                field: 'construction',
                legend: 'Bauweise',
                options: CONSTRUCTIONS,
                required: false
              }
            : null
        ].filter(Boolean),
        fields: objectFields
      },
      {
        id: 'scope',
        short: 'Umfang',
        kicker: 'Schritt 3 · Umfang',
        title: service ? service.scopeTitle : 'Welche Leistungen wünschen Sie?',
        lead: 'Mehrfachauswahl möglich. Wenn Sie unsicher sind, wählen Sie „Noch unklar – bitte beraten“.',
        blocks: [
          {
            type: 'multi',
            field: 'scope',
            legend: 'Leistungspakete',
            options: scopeOptions,
            required: true
          },
          {
            type: 'single',
            field: 'documents',
            legend: 'Liegen Pläne oder Unterlagen bereits vor?',
            options: DOCUMENTS,
            required: true
          }
        ]
      },
      {
        id: 'frame',
        short: 'Rahmen',
        kicker: 'Schritt 4 · Rahmen',
        title: 'Wie ist Ihr Zeitrahmen?',
        lead: 'Damit wir einschätzen können, wie schnell wir starten sollten und worauf es Ihnen besonders ankommt.',
        blocks: [
          {
            type: 'single',
            field: 'timeline',
            legend: 'Geplanter Start',
            options: TIMELINES,
            required: true
          },
          {
            type: 'single',
            field: 'priority',
            legend: 'Was ist Ihnen besonders wichtig?',
            options: PRIORITIES,
            required: true
          }
        ]
      },
      {
        id: 'contact',
        short: 'Kontakt',
        kicker: 'Schritt 5 · Kontakt',
        title: 'Wohin dürfen wir die Einschätzung schicken?',
        lead: 'Ihre Angaben bleiben in diesem Browser gespeichert und werden erst beim Öffnen der E-Mail an uns übermittelt.',
        blocks: [],
        fields: [
          { field: 'name', label: 'Name', type: 'text', placeholder: 'Vor- und Nachname', required: true, autocomplete: 'name', full: false },
          { field: 'company', label: 'Unternehmen / Rolle (optional)', type: 'text', placeholder: 'z. B. Architekturbüro, Bauherrschaft', autocomplete: 'organization', full: false },
          { field: 'email', label: 'E-Mail', type: 'email', placeholder: 'name@beispiel.de', required: true, autocomplete: 'email', full: false },
          { field: 'phone', label: 'Telefon (optional)', type: 'tel', placeholder: 'Für Rückfragen', autocomplete: 'tel', full: false },
          { field: 'location', label: 'Ort / PLZ (optional)', type: 'text', placeholder: 'z. B. 86179 Augsburg', autocomplete: 'address-level2', full: true },
          { field: 'message', label: 'Kurze Nachricht (optional)', type: 'textarea', placeholder: 'Gibt es Besonderheiten, Termine oder offene Fragen?', full: true },
          { field: 'privacy', label: 'Ich habe die Datenschutzhinweise gelesen und bin mit der Verarbeitung meiner Angaben zur Bearbeitung der Anfrage einverstanden.', type: 'checkbox', required: true, full: true, privacyLink: 'datenschutz.html' }
        ]
      }
    ];
  }

  function isValidEmail(value) {
    var email = trimString(value);
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  }

  function validateStep(state, stepIndex) {
    var errors = [];
    var stepNumber = Math.max(0, Math.min(TOTAL_STEPS - 1, Number(stepIndex) || 0));
    var service = getService(state.service);

    if (stepNumber === 0) {
      if (!service) {
        errors.push('Bitte wählen Sie einen Leistungsbereich.');
      }
      return errors;
    }

    if (!service) {
      errors.push('Bitte wählen Sie zuerst einen Leistungsbereich.');
      return errors;
    }

    if (stepNumber === 1) {
      if (!state.buildingType) {
        errors.push('Bitte wählen Sie die Objektart.');
      }
      if (state.area) {
        var numericArea = Number(trimString(state.area).replace(',', '.'));
        if (!isFinite(numericArea) || numericArea < 0 || numericArea > 5000000) {
          errors.push('Bitte geben Sie eine plausible Fläche in m² an oder lassen Sie das Feld leer.');
        }
      }
    }

    if (stepNumber === 2) {
      if (!Array.isArray(state.scope) || state.scope.length === 0) {
        errors.push('Bitte wählen Sie mindestens einen Leistungspunkt.');
      }
      if (!state.documents) {
        errors.push('Bitte geben Sie an, ob Unterlagen bereits vorliegen.');
      }
    }

    if (stepNumber === 3) {
      if (!state.timeline) {
        errors.push('Bitte wählen Sie einen Zeitrahmen.');
      }
      if (!state.priority) {
        errors.push('Bitte wählen Sie, was Ihnen besonders wichtig ist.');
      }
    }

    if (stepNumber === 4) {
      if (!trimString(state.name)) {
        errors.push('Bitte geben Sie Ihren Namen an.');
      }
      if (!isValidEmail(state.email)) {
        errors.push('Bitte geben Sie eine gültige E-Mail-Adresse an.');
      }
      if (state.privacy !== true) {
        errors.push('Bitte bestätigen Sie die Datenschutzhinweise.');
      }
    }

    return errors;
  }

  function validationErrorsForAll(state) {
    var all = [];
    for (var step = 0; step < TOTAL_STEPS; step += 1) {
      all = all.concat(validateStep(state, step));
    }
    return all;
  }

  function completionPercent(state) {
    var checks = [
      Boolean(getService(state.service)),
      Boolean(state.buildingType),
      Boolean(trimString(state.area)),
      Array.isArray(state.scope) && state.scope.length > 0,
      Boolean(state.documents),
      Boolean(state.timeline),
      Boolean(state.priority),
      Boolean(trimString(state.name)),
      isValidEmail(state.email),
      state.privacy === true
    ];
    var done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }

  function computeEstimate(state) {
    var service = getService(state.service);
    if (!service) {
      return {
        key: 'offen',
        label: 'Noch offen',
        description: 'Wählen Sie eine Leistung, um eine erste Einschätzung zu erhalten.',
        score: 0,
        recommended: [],
        nextSteps: [
          'Leistungsbereich wählen und die wenigen Eckdaten ergänzen.',
          'Danach erhalten Sie sofort eine Orientierung zu Umfang und nächsten Schritten.'
        ]
      };
    }

    var score = 0;
    var area = parseArea(state);
    var floors = parseFloors(state);

    if (service.id === 'sanierung') {
      score += 2;
    } else if (service.id === 'hochbau') {
      score += 1;
    } else {
      score += 1;
    }

    if (area > 0) {
      if (area <= 250) {
        score += 0;
      } else if (area <= 600) {
        score += 1;
      } else if (area <= 1500) {
        score += 2;
      } else if (area <= 4000) {
        score += 3;
      } else {
        score += 4;
      }
    }

    if (floors >= 6) {
      score += 3;
    } else if (floors >= 3) {
      score += 1;
    }

    if (state.construction === 'misch') {
      score += 1;
    }

    score += Math.min(state.scope.length, 5);

    if (state.documents === 'partial') {
      score += 1;
    } else if (state.documents === 'none') {
      score += 2;
    }

    if (
      state.buildingType === 'oeffentlich' ||
      state.buildingType === 'industrie' ||
      state.buildingType === 'nwg-neubau' ||
      state.buildingType === 'nwg-bestand' ||
      state.buildingType === 'mehrere'
    ) {
      score += 1;
    }

    var level;
    if (score <= 4) {
      level = EFFORT_LEVELS[0];
    } else if (score <= 8) {
      level = EFFORT_LEVELS[1];
    } else if (score <= 12) {
      level = EFFORT_LEVELS[2];
    } else {
      level = EFFORT_LEVELS[3];
    }

    var recommended = [];
    var scopeLabels = getScopeLabels(state).filter(function (label) {
      return label.indexOf('Noch unklar') === -1;
    });
    for (var i = 0; i < scopeLabels.length && recommended.length < 4; i += 1) {
      recommended.push(scopeLabels[i]);
    }
    for (var j = 0; j < service.defaults.length && recommended.length < 6; j += 1) {
      if (recommended.indexOf(service.defaults[j]) === -1) {
        recommended.push(service.defaults[j]);
      }
    }

    var nextSteps = [];
    if (state.documents === 'none') {
      nextSteps.push('Wir klären in einem kurzen Gespräch, welche Bestandsdaten oder Planstände zuerst gebraucht werden.');
    } else if (state.documents === 'partial') {
      nextSteps.push('Senden Sie uns die vorhandenen Unterlagen – wir sichten sie und fragen gezielt nach.');
    } else {
      nextSteps.push('Halten Sie Pläne, Schnitte und relevante Unterlagen für die Prüfung bereit.');
    }

    if (state.priority === 'time') {
      nextSteps.push('Für terminkritische Projekte: Starttermin und Meilensteine frühzeitig fixieren.');
    } else if (state.priority === 'cost') {
      nextSteps.push('Wir priorisieren Maßnahmen, die Sicherheit schaffen und unnötige Eingriffe vermeiden.');
    } else if (state.priority === 'clarity') {
      nextSteps.push('Wir beantworten offene technische Fragen nachvollziehbar und in klarer Sprache.');
    } else {
      nextSteps.push('In einem ersten Gespräch klären wir Umfang, Schnittstellen und die nächsten Schritte.');
    }

    nextSteps.push('Nach Prüfung der Unterlagen erhalten Sie ein verbindliches Angebot – diese Einschätzung ist unverbindlich.');

    return {
      key: level.key,
      label: level.label,
      description: level.description,
      score: score,
      recommended: recommended,
      nextSteps: nextSteps
    };
  }

  function formatDate(date) {
    var value = date instanceof Date ? date : new Date();
    try {
      return new Intl.DateTimeFormat('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).format(value);
    } catch (error) {
      return value.toLocaleDateString();
    }
  }

  function getDocumentLabel(state) {
    return getOptionLabel(DOCUMENTS, state.documents);
  }

  function getTimelineLabel(state) {
    return getOptionLabel(TIMELINES, state.timeline);
  }

  function getPriorityLabel(state) {
    return getOptionLabel(PRIORITIES, state.priority);
  }

  function buildBrief(state) {
    var service = getService(state.service);
    var estimate = computeEstimate(state);
    var lines = [];

    lines.push('GEIGER-FISCHER · UNVERBINDLICHE PROJEKTEINSCHÄTZUNG');
    lines.push('Erstellt am ' + formatDate(new Date()));
    lines.push('');

    lines.push('LEISTUNGSBEREICH');
    lines.push(service ? service.title : 'Noch nicht gewählt');
    lines.push('');

    lines.push('PROJEKT');
    lines.push('Objekt: ' + (getBuildingTypeLabel(state) || 'Noch offen'));
    if (service && service.constructions) {
      lines.push('Bauweise: ' + (getConstructionLabel(state) || 'Noch offen'));
    }
    lines.push('Fläche: ' + (formatArea(parseArea(state)) || 'Noch offen'));
    if (service && service.floors) {
      lines.push('Geschosse: ' + (state.floors || 'Noch offen'));
    }
    if (service && service.year) {
      lines.push('Baujahr (ca.): ' + (state.year || 'Noch offen'));
    }
    lines.push('Unterlagen: ' + (getDocumentLabel(state) || 'Noch offen'));
    lines.push('');

    lines.push('GEWÜNSCHTER UMFANG');
    var scopeLabels = getScopeLabels(state);
    if (scopeLabels.length > 0) {
      scopeLabels.forEach(function (label) {
        lines.push('- ' + label);
      });
    } else {
      lines.push('- Noch offen');
    }
    lines.push('');

    lines.push('RAHMEN');
    lines.push('Zeitrahmen: ' + (getTimelineLabel(state) || 'Noch offen'));
    lines.push('Priorität: ' + (getPriorityLabel(state) || 'Noch offen'));
    lines.push('');

    lines.push('AUFWANDSEINSCHÄTZUNG');
    lines.push('Kategorie: ' + estimate.label);
    lines.push(estimate.description);
    lines.push('');

    lines.push('EMPFOHLENE NÄCHSTE SCHRITTE');
    estimate.nextSteps.forEach(function (step) {
      lines.push('- ' + step);
    });
    lines.push('');

    lines.push('KONTAKT');
    lines.push('Name: ' + (trimString(state.name) || 'Noch offen'));
    if (trimString(state.company)) {
      lines.push('Unternehmen / Rolle: ' + trimString(state.company));
    }
    lines.push('E-Mail: ' + (trimString(state.email) || 'Noch offen'));
    if (trimString(state.phone)) {
      lines.push('Telefon: ' + trimString(state.phone));
    }
    if (trimString(state.location)) {
      lines.push('Ort / PLZ: ' + trimString(state.location));
    }
    if (trimString(state.message)) {
      lines.push('Nachricht: ' + trimString(state.message).slice(0, 500));
    }
    lines.push('');
    lines.push(DISCLAIMER);
    return lines.join('\n');
  }

  function buildMailto(state) {
    var service = getService(state.service);
    var objectLabel = getBuildingTypeLabel(state);
    var subjectParts = ['Projekteinschätzung'];
    if (service) {
      subjectParts.push(service.title);
    }
    if (objectLabel) {
      subjectParts.push(objectLabel);
    }
    var subject = subjectParts.join(' – ');
    var body = buildBrief(state);
    return (
      'mailto:' +
      CONTACT_EMAIL +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(body)
    );
  }

  function clearProjectFields(state) {
    state.buildingType = '';
    state.construction = '';
    state.area = '';
    state.floors = '';
    state.year = '';
    state.scope = [];
    state.documents = '';
    state.completed = false;
    return state;
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    CONTACT_EMAIL: CONTACT_EMAIL,
    PHONE_DISPLAY: PHONE_DISPLAY,
    PHONE_HREF: PHONE_HREF,
    TOTAL_STEPS: TOTAL_STEPS,
    SERVICE_ORDER: SERVICE_ORDER,
    SERVICES: SERVICES,
    CONSTRUCTIONS: CONSTRUCTIONS,
    DOCUMENTS: DOCUMENTS,
    TIMELINES: TIMELINES,
    PRIORITIES: PRIORITIES,
    FLOORS: FLOORS,
    EFFORT_LEVELS: EFFORT_LEVELS,
    DISCLAIMER: DISCLAIMER,
    isKnownService: isKnownService,
    createInitialState: createInitialState,
    normalizeState: normalizeState,
    loadState: loadState,
    saveState: saveState,
    clearState: clearState,
    getService: getService,
    getSteps: getSteps,
    getBuildingTypeLabel: getBuildingTypeLabel,
    getConstructionLabel: getConstructionLabel,
    getScopeOptions: getScopeOptions,
    getScopeLabels: getScopeLabels,
    getDocumentLabel: getDocumentLabel,
    getTimelineLabel: getTimelineLabel,
    getPriorityLabel: getPriorityLabel,
    parseArea: parseArea,
    formatArea: formatArea,
    isValidEmail: isValidEmail,
    validateStep: validateStep,
    validationErrorsForAll: validationErrorsForAll,
    completionPercent: completionPercent,
    computeEstimate: computeEstimate,
    buildBrief: buildBrief,
    buildMailto: buildMailto,
    clearProjectFields: clearProjectFields
  };
});
