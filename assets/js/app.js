/* ==========================================================================
   Geiger-Fischer · Interaktion
   Navigation, Scroll-Reveals und der Projektkonfigurator.
   ========================================================================== */

(function () {
  'use strict';

  var config = window.GFConfig || null;

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (error) {
    reduceMotion = false;
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function pad2(number) {
    return (number < 10 ? '0' : '') + number;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ---------- Navigation & Scroll ---------- */

  function setupNavigation() {
    var header = byId('siteHeader');
    var toggle = byId('menuToggle');
    var mobileNav = byId('mobileNav');

    if (header) {
      var updateHeader = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
      };
      updateHeader();
      window.addEventListener('scroll', updateHeader, { passive: true });
    }

    if (!toggle || !mobileNav) {
      return;
    }

    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileNav.classList.toggle('is-open', open);
      mobileNav.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.classList.toggle('menu-open', open);
      if ('inert' in mobileNav) {
        mobileNav.inert = !open;
      }
    };

    setMenu(false);

    toggle.addEventListener('click', function () {
      var willOpen = toggle.getAttribute('aria-expanded') !== 'true';
      setMenu(willOpen);
    });

    mobileNav.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('a') : null;
      if (link) {
        setMenu(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
      }
    });
  }

  function setupReveal() {
    var elements = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!elements.length) {
      return;
    }

    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      elements.forEach(function (element) {
        element.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px -5% 0px' }
    );

    elements.forEach(function (element) {
      observer.observe(element);
    });
  }

  /* ---------- Toast & Clipboard ---------- */

  var toastTimer = null;

  function showToast(message) {
    var toast = byId('toast');
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var succeeded = false;
    try {
      succeeded = document.execCommand('copy');
    } catch (error) {
      succeeded = false;
    }
    document.body.removeChild(area);
    return succeeded;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return fallbackCopy(text);
        }
      );
    }
    return Promise.resolve(fallbackCopy(text));
  }

  /* ---------- Icons für den Konfigurator ---------- */

  function serviceIcon(name) {
    var paths = {
      building:
        '<path d="M4 21h16M6 21V8l6-4 6 4v13M9 21v-5h6v5M9 11h.01M12 11h.01M15 11h.01"/>',
      renew:
        '<path d="M4 12a8 8 0 0 1 13.6-5.7L20 8M20 4v4h-4M20 12a8 8 0 0 1-13.6 5.7L4 16M4 20v-4h4"/>',
      energy:
        '<path d="M13 2 5 13h6l-1 9 8-11h-6l1-9Z"/>',
      shield:
        '<path d="M12 3 5 6v6c0 4.4 2.9 7.7 7 9 4.1-1.3 7-4.6 7-9V6l-7-3ZM9 12l2 2 4-4"/>'
    };
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">' +
      (paths[name] || paths.building) +
      '</svg>'
    );
  }

  /* ---------- Konfigurator ---------- */

  var state = null;
  var lastRenderedStep = -1;
  var liveRegion = null;
  var els = {};

  function initConfigurator() {
    if (!byId('configuratorApp')) {
      return;
    }

    state = config.createInitialState();
    config.clearState();

    els = {
      app: byId('configuratorApp'),
      body: byId('configBody'),
      result: byId('configResult'),
      stepCount: byId('configStepCount'),
      stepLabel: byId('configStepLabel'),
      progressFill: byId('configProgressFill'),
      reset: byId('configReset'),
      live: byId('configLive'),
      resultTitle: byId('configResultTitle'),
      resultLead: byId('configResultLead'),
      resultEstimate: byId('configResultEstimate'),
      resultRecommended: byId('configResultRecommended'),
      resultNext: byId('configResultNext'),
      resultDraft: byId('configResultDraft'),
      resultMail: byId('resultMail'),
      resultCopy: byId('resultCopy'),
      resultPrint: byId('resultPrint'),
      resultBack: byId('resultBack'),
      sheetServiceLabel: byId('sheetServiceLabel'),
      sheetServiceTitle: byId('sheetServiceTitle'),
      sheetMetricService: byId('sheetMetricService'),
      sheetMetricObject: byId('sheetMetricObject'),
      sheetMetricArea: byId('sheetMetricArea'),
      sheetMetricEffort: byId('sheetMetricEffort'),
      sheetTags: byId('sheetTags'),
      sheetRecommended: byId('sheetRecommended'),
      sheetNextSteps: byId('sheetNextSteps'),
      sheetProgressText: byId('sheetProgressText'),
      sheetProgressFill: byId('sheetProgressFill'),
      sheetMail: byId('sheetMail'),
      sheetCopy: byId('sheetCopy'),
      sheetPrint: byId('sheetPrint'),
      sheetShare: byId('sheetShare')
    };

    liveRegion = els.live;

    applyDeepLink();

    els.body.addEventListener('click', handleBodyClick);
    els.body.addEventListener('submit', handleFormSubmit);
    els.body.addEventListener('input', handleFieldUpdate);
    els.body.addEventListener('change', handleFieldUpdate);

    els.reset.addEventListener('click', function () {
      state = config.createInitialState();
      config.clearState();
      render({ focusHeading: true, force: true, announce: 'Konfigurator zurückgesetzt.' });
      showToast('Konfigurator zurückgesetzt.');
    });

    if (els.sheetCopy) {
      els.sheetCopy.addEventListener('click', function () {
        copyText(config.buildBrief(state)).then(function (ok) {
          showToast(ok ? 'Zusammenfassung kopiert.' : 'Kopieren nicht möglich – bitte manuell markieren.');
        });
      });
    }

    if (els.sheetPrint) {
      els.sheetPrint.addEventListener('click', function () {
        window.print();
      });
    }

    if (els.sheetShare) {
      els.sheetShare.addEventListener('click', shareProject);
    }

    if (els.resultCopy) {
      els.resultCopy.addEventListener('click', function () {
        copyText(config.buildBrief(state)).then(function (ok) {
          showToast(ok ? 'Zusammenfassung kopiert.' : 'Kopieren nicht möglich – bitte manuell markieren.');
        });
      });
    }

    if (els.resultPrint) {
      els.resultPrint.addEventListener('click', function () {
        window.print();
      });
    }

    if (els.resultBack) {
      els.resultBack.addEventListener('click', function () {
        state.completed = false;
        state.step = config.TOTAL_STEPS - 1;
        render({ focusHeading: true, announce: 'Angaben bearbeiten.' });
      });
    }

    render({ focusHeading: false });
  }

  function applyDeepLink() {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (error) {
      return;
    }

    var requestedService = params.get('service');
    if (!requestedService || !config.isKnownService(requestedService)) {
      return;
    }

    if (state.service !== requestedService) {
      state.service = requestedService;
      config.clearProjectFields(state);
      state.step = 1;
    } else if (state.step === 0 && !state.completed) {
      state.step = 1;
    }

    try {
      var cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('service');
      window.history.replaceState(null, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
    } catch (error) {
      /* Ohne History-API bleibt der Deep-Link bestehen. */
    }
  }

  function announce(message) {
    if (liveRegion) {
      liveRegion.textContent = '';
      window.setTimeout(function () {
        liveRegion.textContent = message;
      }, 40);
    }
  }

  function getStepIndex() {
    return Math.max(0, Math.min(config.TOTAL_STEPS - 1, Number(state.step) || 0));
  }

  function handleBodyClick(event) {
    var serviceButton = event.target.closest ? event.target.closest('[data-service]') : null;
    if (serviceButton) {
      var nextService = serviceButton.getAttribute('data-service');
      if (!config.isKnownService(nextService)) {
        return;
      }
      if (state.service !== nextService) {
        state.service = nextService;
        config.clearProjectFields(state);
      }
      state.step = 1;
      state.completed = false;
      render({ focusHeading: true, force: true, announce: 'Objekt und Größe.' });
      return;
    }

    var action = event.target.closest ? event.target.closest('[data-config-action]') : null;
    if (!action) {
      return;
    }

    var actionName = action.getAttribute('data-config-action');
    if (actionName === 'back') {
      if (getStepIndex() > 0) {
        state.step = getStepIndex() - 1;
        state.completed = false;
        render({ focusHeading: true });
      }
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    var stepIndex = getStepIndex();
    var errors = config.validateStep(state, stepIndex);
    if (errors.length > 0) {
      showErrors(errors, stepIndex);
      return;
    }

    if (stepIndex < config.TOTAL_STEPS - 1) {
      state.step = stepIndex + 1;
      render({
        focusHeading: true,
        announce: 'Schritt ' + (state.step + 1) + ' von ' + config.TOTAL_STEPS + '.'
      });
      return;
    }

    var allErrors = config.validationErrorsForAll(state);
    if (allErrors.length > 0) {
      var firstInvalid = 0;
      for (var i = 0; i < config.TOTAL_STEPS; i += 1) {
        if (config.validateStep(state, i).length > 0) {
          firstInvalid = i;
          break;
        }
      }
      state.step = firstInvalid;
      state.completed = false;
      render({ focusHeading: true, force: true });
      showErrors(config.validateStep(state, firstInvalid), firstInvalid);
      return;
    }

    state.completed = true;
    render({ focusHeading: true, announce: 'Ihre unverbindliche Projekteinschätzung ist erstellt.' });
  }

  function handleFieldUpdate(event) {
    var target = event.target;
    if (!target || !target.name) {
      return;
    }

    var name = target.name;
    var type = (target.type || '').toLowerCase();

    if (type === 'checkbox') {
      if (name === 'scope') {
        var allowed = config.getScopeOptions(state).map(function (option) {
          return option.value;
        });
        var checked = Array.prototype.slice
          .call(els.body.querySelectorAll('input[name="scope"]:checked'))
          .map(function (input) {
            return input.value;
          })
          .filter(function (value, index, list) {
            return allowed.indexOf(value) !== -1 && list.indexOf(value) === index;
          });
        state.scope = checked;
      } else if (name === 'privacy') {
        state.privacy = target.checked;
      }
    } else if (type === 'radio') {
      if (target.checked) {
        state[name] = target.value;
      }
    } else {
      state[name] = target.value;
    }

    if (name === 'name' || name === 'email' || name === 'company' || name === 'phone' || name === 'location' || name === 'message' || name === 'privacy') {
      state.completed = false;
    }

    hideErrors();
    updateSheet();
  }

  function updateResultLinks() {
    var mailto = config.buildMailto(state);
    if (els.resultMail) {
      els.resultMail.setAttribute('href', mailto);
    }
    if (els.sheetMail) {
      if (config.getService(state.service)) {
        els.sheetMail.setAttribute('href', mailto);
        els.sheetMail.removeAttribute('aria-disabled');
      } else {
        els.sheetMail.setAttribute('href', '#konfigurator');
        els.sheetMail.setAttribute('aria-disabled', 'true');
      }
    }
  }

  function getSheetTags() {
    var tags = config.getScopeLabels(state).slice();
    var service = config.getService(state.service);
    if (service && service.constructions && state.construction) {
      var construction = config.getConstructionLabel(state);
      if (construction) {
        tags.push(construction);
      }
    }
    return tags;
  }

  function fillList(element, items, emptyText) {
    if (!element) {
      return;
    }
    element.innerHTML = '';
    if (!items || !items.length) {
      var empty = document.createElement('li');
      empty.textContent = emptyText || 'Noch keine Angaben.';
      element.appendChild(empty);
      return;
    }
    items.forEach(function (item) {
      var li = document.createElement('li');
      li.textContent = item;
      element.appendChild(li);
    });
  }

  function updateSheet() {
    var service = config.getService(state.service);
    var estimate = config.computeEstimate(state);
    var area = config.parseArea(state);

    if (els.sheetServiceLabel) {
      els.sheetServiceLabel.textContent = service ? 'Leistungsbereich' : 'Noch nicht gewählt';
    }
    if (els.sheetServiceTitle) {
      els.sheetServiceTitle.textContent = service ? service.title : 'Ihr Projekt';
    }
    if (els.sheetMetricService) {
      els.sheetMetricService.textContent = service ? service.short : '–';
    }
    if (els.sheetMetricObject) {
      els.sheetMetricObject.textContent = config.getBuildingTypeLabel(state) || '–';
    }
    if (els.sheetMetricArea) {
      els.sheetMetricArea.textContent = config.formatArea(area) || '–';
    }
    if (els.sheetMetricEffort) {
      els.sheetMetricEffort.textContent = estimate.key === 'offen' ? 'offen' : estimate.label;
    }

    if (els.sheetTags) {
      els.sheetTags.innerHTML = '';
      var tags = getSheetTags();
      if (tags.length === 0) {
        var emptyTag = document.createElement('span');
        emptyTag.className = 'sheet-tag sheet-tag--empty';
        emptyTag.textContent = 'Noch keine Leistungen gewählt';
        els.sheetTags.appendChild(emptyTag);
      } else {
        tags.slice(0, 7).forEach(function (tag) {
          var chip = document.createElement('span');
          chip.className = 'sheet-tag';
          chip.textContent = tag;
          els.sheetTags.appendChild(chip);
        });
        if (tags.length > 7) {
          var more = document.createElement('span');
          more.className = 'sheet-tag';
          more.textContent = '+' + (tags.length - 7) + ' weitere';
          els.sheetTags.appendChild(more);
        }
      }
    }

    fillList(els.sheetRecommended, estimate.recommended, 'Wählen Sie eine Leistung für Empfehlungen.');
    fillList(els.sheetNextSteps, estimate.nextSteps, '');

    var percent = config.completionPercent(state);
    if (els.sheetProgressText) {
      els.sheetProgressText.textContent = percent + ' %';
    }
    if (els.sheetProgressFill) {
      els.sheetProgressFill.style.width = percent + '%';
    }

    updateResultLinks();
  }

  function showErrors(errors, stepIndex) {
    var errorBox = byId('configError');
    if (!errorBox) {
      return;
    }
    errorBox.innerHTML = '';
    errors.forEach(function (message) {
      var line = document.createElement('div');
      line.textContent = message;
      errorBox.appendChild(line);
    });
    errorBox.hidden = false;
    announce(errors[0]);

    var body = els.body;
    Array.prototype.forEach.call(body.querySelectorAll('[aria-invalid="true"]'), function (field) {
      field.removeAttribute('aria-invalid');
      var group = field.closest ? field.closest('.config-options') : null;
      if (group) {
        group.removeAttribute('aria-invalid');
      }
    });

    var markGroup = function (fieldName) {
      var first = body.querySelector('input[name="' + fieldName + '"]');
      if (first) {
        first.setAttribute('aria-invalid', 'true');
        var group = first.closest ? first.closest('.config-options') : null;
        if (group) {
          group.setAttribute('aria-invalid', 'true');
        }
      }
    };
    var markField = function (fieldName) {
      var field = byId('field-' + fieldName);
      if (field) {
        field.setAttribute('aria-invalid', 'true');
      }
    };

    if (stepIndex === 1 && !state.buildingType) {
      markGroup('buildingType');
    }
    if (stepIndex === 2) {
      if (!state.scope.length) {
        markGroup('scope');
      }
      if (!state.documents) {
        markGroup('documents');
      }
    }
    if (stepIndex === 3) {
      if (!state.timeline) {
        markGroup('timeline');
      }
      if (!state.priority) {
        markGroup('priority');
      }
    }
    if (stepIndex === 4) {
      if (!state.name.trim()) {
        markField('name');
      }
      if (!config.isValidEmail(state.email)) {
        markField('email');
      }
      if (!state.privacy) {
        markField('privacy');
      }
    }

    var firstInvalid = body.querySelector('[aria-invalid="true"]');
    if (firstInvalid && firstInvalid.focus) {
      firstInvalid.focus({ preventScroll: true });
    }
  }

  function hideErrors() {
    var errorBox = byId('configError');
    if (errorBox) {
      errorBox.hidden = true;
      errorBox.innerHTML = '';
    }
    if (els.body) {
      Array.prototype.forEach.call(els.body.querySelectorAll('[aria-invalid="true"]'), function (field) {
        field.removeAttribute('aria-invalid');
      });
    }
  }

  function buildOptionBlock(block) {
    var isMulti = block.type === 'multi';
    var html = '';
    html += '<h4 class="config-legend">' + escapeHtml(block.legend) + '</h4>';
    html += '<div class="config-options" role="' + (isMulti ? 'group' : 'radiogroup') + '"';
    html += ' aria-label="' + escapeHtml(block.legend) + '">';
    block.options.forEach(function (option) {
      var checked = false;
      if (isMulti) {
        checked = Array.isArray(state[block.field]) && state[block.field].indexOf(option.value) !== -1;
      } else {
        checked = state[block.field] === option.value;
      }
      html += '<label class="config-option ' + (isMulti ? 'config-option--multi' : 'config-option--single') + '">';
      html += '<input type="' + (isMulti ? 'checkbox' : 'radio') + '" name="' + escapeHtml(block.field) + '"';
      html += ' value="' + escapeHtml(option.value) + '"' + (checked ? ' checked' : '') + '>';
      html += '<span class="config-option__control" aria-hidden="true"></span>';
      html += '<span class="config-option__text">';
      html += '<strong>' + escapeHtml(option.label) + '</strong>';
      html += '<span>' + escapeHtml(option.hint) + '</span>';
      html += '</span>';
      html += '</label>';
    });
    html += '</div>';
    return html;
  }

  function buildField(field) {
    var value = state[field.field];
    var id = 'field-' + field.field;
    var classes = 'field' + (field.full ? ' field--full' : '');
    var requiredMark = field.required ? ' <span class="accent" aria-hidden="true">*</span>' : '';

    if (field.type === 'checkbox') {
      var checked = state[field.field] === true;
      var html = '<div class="' + classes + '">';
      html += '<label class="config-option config-option--multi" for="' + id + '">';
      html += '<input type="checkbox" id="' + id + '" name="' + escapeHtml(field.field) + '"' + (checked ? ' checked' : '') + '>';
      html += '<span class="config-option__control" aria-hidden="true"></span>';
      html += '<span class="config-option__text"><span>' + escapeHtml(field.label) + '</span></span>';
      html += '</label>';
      if (field.privacyLink) {
        html += '<small><a class="text-link" href="' + escapeHtml(field.privacyLink) + '" target="_blank" rel="noopener">Datenschutzhinweise öffnen</a></small>';
      }
      html += '</div>';
      return html;
    }

    html = '<div class="' + classes + '">';
    html += '<label for="' + id + '">' + escapeHtml(field.label) + requiredMark + '</label>';

    if (field.type === 'select') {
      html += '<select id="' + id + '" name="' + escapeHtml(field.field) + '"' + (field.required ? ' required' : '') + '>';
      html += '<option value="">' + escapeHtml(field.placeholder || 'Bitte wählen') + '</option>';
      field.options.forEach(function (option) {
        html += '<option value="' + escapeHtml(option.value) + '"' + (value === option.value ? ' selected' : '') + '>';
        html += escapeHtml(option.label) + '</option>';
      });
      html += '</select>';
    } else if (field.type === 'textarea') {
      html += '<textarea id="' + id + '" name="' + escapeHtml(field.field) + '"';
      if (field.placeholder) {
        html += ' placeholder="' + escapeHtml(field.placeholder) + '"';
      }
      html += ' rows="4">' + escapeHtml(value || '') + '</textarea>';
    } else {
      html += '<input id="' + id + '" name="' + escapeHtml(field.field) + '" type="' + escapeHtml(field.type) + '"';
      html += ' value="' + escapeHtml(value || '') + '"';
      if (field.placeholder) {
        html += ' placeholder="' + escapeHtml(field.placeholder) + '"';
      }
      if (field.autocomplete) {
        html += ' autocomplete="' + escapeHtml(field.autocomplete) + '"';
      }
      if (field.inputMode) {
        html += ' inputmode="' + escapeHtml(field.inputMode) + '"';
      }
      if (typeof field.min === 'number') {
        html += ' min="' + field.min + '"';
      }
      if (typeof field.step === 'number') {
        html += ' step="' + field.step + '"';
      }
      if (field.required) {
        html += ' required';
      }
      html += '>';
    }

    if (field.hint) {
      html += '<small>' + escapeHtml(field.hint) + '</small>';
    }
    html += '</div>';
    return html;
  }

  function buildFields(fields) {
    if (!fields || !fields.length) {
      return '';
    }
    return '<div class="config-fields">' + fields.map(buildField).join('') + '</div>';
  }

  function buildNav(stepIndex) {
    var html = '<div class="config-nav">';
    html += '<button type="button" class="btn btn--ghost" data-config-action="back"' + (stepIndex === 0 ? ' disabled' : '') + '>Zurück</button>';
    html += '<div class="config-nav__right">';
    if (stepIndex < config.TOTAL_STEPS - 1) {
      html += '<button type="submit" class="btn" id="configNext">Weiter</button>';
    } else {
      html += '<button type="submit" class="btn" id="configNext">Einschätzung erstellen</button>';
    }
    html += '</div></div>';
    return html;
  }

  function buildServiceStep(step) {
    var html = '<div class="config-kicker">' + escapeHtml(step.kicker) + '</div>';
    html += '<h3 id="configHeading" tabindex="-1">' + escapeHtml(step.title) + '</h3>';
    html += '<p class="config-lead">' + escapeHtml(step.lead) + '</p>';
    html += '<div class="config-service-grid" role="radiogroup" aria-label="Leistungsbereich">';
    config.SERVICE_ORDER.forEach(function (serviceId) {
      var service = config.SERVICES[serviceId];
      var selected = state.service === serviceId;
      html += '<button type="button" class="config-service' + (selected ? ' is-selected' : '') + '"';
      html += ' data-service="' + escapeHtml(serviceId) + '" role="radio" aria-checked="' + (selected ? 'true' : 'false') + '">';
      html += '<span class="config-service__icon">' + serviceIcon(service.icon) + '</span>';
      html += '<span class="config-service__text"><strong>' + escapeHtml(service.title) + '</strong><span>' + escapeHtml(service.summary) + '</span></span>';
      html += '<span class="config-service__arrow" aria-hidden="true">→</span>';
      html += '</button>';
    });
    html += '</div>';
    html += buildNav(0);
    return html;
  }

  function buildStepMarkup(step, stepIndex) {
    if (step.id === 'service') {
      return buildServiceStep(step);
    }

    var html = '<div class="config-kicker">' + escapeHtml(step.kicker) + '</div>';
    html += '<h3 id="configHeading" tabindex="-1">' + escapeHtml(step.title) + '</h3>';
    html += '<p class="config-lead">' + escapeHtml(step.lead) + '</p>';

    if (step.id === 'contact') {
      html += buildFields(step.fields);
    } else {
      (step.blocks || []).forEach(function (block) {
        html += buildOptionBlock(block);
      });
      html += buildFields(step.fields);
    }

    html += '<div class="config-error" id="configError" role="alert" hidden></div>';
    html += buildNav(stepIndex);
    return html;
  }

  function renderStep(stepIndex, options) {
    var steps = config.getSteps(state);
    var step = steps[stepIndex];

    els.result.classList.remove('is-active');
    els.body.hidden = false;

    if (lastRenderedStep === stepIndex && !options.force && els.body.querySelector('#configHeading')) {
      updateBar(step, stepIndex);
      updateSheet();
      return;
    }

    els.body.innerHTML = '<form id="configForm" novalidate>' + buildStepMarkup(step, stepIndex) + '</form>';
    lastRenderedStep = stepIndex;
    updateBar(step, stepIndex);
    updateSheet();

    if (options.focusHeading) {
      focusStepHeading();
    }
  }

  function updateBar(step, stepIndex) {
    if (els.stepCount) {
      els.stepCount.textContent = pad2(stepIndex + 1) + ' / ' + pad2(config.TOTAL_STEPS);
    }
    if (els.stepLabel) {
      els.stepLabel.textContent = step.short;
    }
    if (els.progressFill) {
      els.progressFill.style.width = Math.round(((stepIndex + 1) / config.TOTAL_STEPS) * 100) + '%';
    }
  }

  function focusStepHeading() {
    var heading = byId('configHeading');
    if (!heading) {
      return;
    }
    heading.focus({ preventScroll: true });
    var main = els.app;
    if (main) {
      var rect = main.getBoundingClientRect();
      var headerHeight = 90;
      if (rect.top < headerHeight || rect.top > window.innerHeight * 0.55) {
        main.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    }
  }

  function renderResult(options) {
    var service = config.getService(state.service);
    var estimate = config.computeEstimate(state);
    var objectLabel = config.getBuildingTypeLabel(state);

    els.body.hidden = true;
    els.result.classList.add('is-active');
    lastRenderedStep = -1;

    if (els.stepCount) {
      els.stepCount.textContent = 'OK';
    }
    if (els.stepLabel) {
      els.stepLabel.textContent = 'Ihre Einschätzung';
    }
    if (els.progressFill) {
      els.progressFill.style.width = '100%';
    }

    if (els.resultTitle) {
      els.resultTitle.textContent = service ? service.title : 'Ihre Projekteinschätzung';
    }
    if (els.resultLead) {
      els.resultLead.textContent =
        'Für „' + (objectLabel || 'Ihr Projekt') + '“ ergibt sich eine erste Einordnung in die Kategorie ' +
        estimate.label + '.';
    }
    if (els.resultEstimate) {
      els.resultEstimate.textContent = estimate.description;
    }

    fillList(els.resultRecommended, estimate.recommended, '');
    fillList(els.resultNext, estimate.nextSteps, '');
    updateResultLinks();

    if (els.resultDraft) {
      els.resultDraft.textContent = config.buildBrief(state);
    }

    updateSheet();

    if (options.focusHeading) {
      var heading = els.resultTitle;
      if (heading) {
        heading.focus({ preventScroll: true });
        var rect = els.app.getBoundingClientRect();
        if (rect.top < 90 || rect.top > window.innerHeight * 0.55) {
          els.app.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }
      }
    }

    if (options.announce) {
      announce(options.announce);
    }
  }

  function render(options) {
    var opts = options || {};
    var stepIndex = getStepIndex();
    state.step = stepIndex;

    if (state.completed) {
      renderResult(opts);
    } else {
      renderStep(stepIndex, { focusHeading: opts.focusHeading, force: opts.force });
      if (opts.announce) {
        announce(opts.announce);
      }
    }
  }

  function getShareUrl() {
    try {
      var url = new URL(window.location.href);
      url.hash = 'konfigurator';
      if (state.service) {
        url.searchParams.set('service', state.service);
      } else {
        url.searchParams.delete('service');
      }
      return url.toString();
    } catch (error) {
      return window.location.href;
    }
  }

  function shareProject() {
    var url = getShareUrl();
    var shareData = {
      title: 'Geiger-Fischer · Projektkonfigurator',
      text: 'Meine Projekteinschätzung bei Geiger-Fischer',
      url: url
    };

    if (navigator.share) {
      navigator.share(shareData).catch(function () {
        /* Abbruch durch Nutzer ist in Ordnung. */
      });
      return;
    }

    copyText(url).then(function (ok) {
      showToast(ok ? 'Link kopiert.' : 'Link konnte nicht kopiert werden.');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupNavigation();
    setupReveal();
    if (config) {
      initConfigurator();
    }
  });
})();
