/* ==========================================================================
   Geiger-Fischer · Projektarchiv
   Filter, Suche und Darstellung aller Projekte mit Bildern und PDF-Links.
   ========================================================================== */

(function () {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[character];
    });
  }

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/ß/g, 'ss')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function documentIcon() {
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/>' +
      '<path d="M14 3v5h5M9 13h6M9 17h4"/>' +
      '</svg>'
    );
  }

  function externalIcon() {
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M14 4h6v6M20 4l-9 9"/>' +
      '<path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>' +
      '</svg>'
    );
  }

  function projectCard(project) {
    var safeTitle = escapeHtml(project.name);
    var imageAlt = 'Projekt ' + project.name + (project.ort ? ', ' + project.ort : '') +
      (project.architekt ? ' – Architektur: ' + project.architekt : '');
    var safeAlt = escapeHtml(imageAlt);
    var meta = [];

    if (project.ort) {
      meta.push('<span><strong>Ort:</strong> ' + escapeHtml(project.ort) + '</span>');
    }
    if (project.bauherr) {
      meta.push('<span><strong>Bauherr:</strong> ' + escapeHtml(project.bauherr) + '</span>');
    }
    if (project.architekt) {
      meta.push('<span><strong>Architektur:</strong> ' + escapeHtml(project.architekt) + '</span>');
    }

    var links = [];
    if (project.pdf) {
      links.push(
        '<a class="project-link project-link--pdf" href="' + escapeHtml(project.pdf) + '" ' +
        'target="_blank" rel="noopener" aria-label="Projekt-PDF zu ' + safeTitle + ' öffnen">' +
        documentIcon() + '<span>Projekt-PDF</span></a>'
      );
    }
    if (project.detail) {
      links.push(
        '<a class="project-link" href="' + escapeHtml(project.detail) + '" ' +
        'target="_blank" rel="noopener" aria-label="Projektseite zu ' + safeTitle + ' öffnen">' +
        externalIcon() + '<span>Projektseite</span></a>'
      );
    }

    var mediaClass = 'project-media' + (project.fit === 'contain' ? ' project-media--contain' : '');

    return (
      '<article class="project-card" data-archive="' + escapeHtml(project.archive) + '">' +
        '<a class="' + mediaClass + '" href="' + escapeHtml(project.image) + '" target="_blank" ' +
        'rel="noopener" aria-label="Bild vergrößern: ' + safeAlt + '">' +
          '<img src="' + escapeHtml(project.image) + '" alt="' + safeAlt + '" ' +
          'width="' + Number(project.imageWidth || 800) + '" height="' + Number(project.imageHeight || 600) + '" ' +
          'loading="lazy" decoding="async">' +
          '<span class="project-type">' + escapeHtml(project.archiveLabel) + '</span>' +
          '<span class="project-zoom" aria-hidden="true">Bild öffnen ↗</span>' +
        '</a>' +
        '<div class="project-body">' +
          '<h3>' + safeTitle + '</h3>' +
          (meta.length ? '<div class="project-meta">' + meta.join('') + '</div>' : '') +
          (links.length ? '<div class="project-links">' + links.join('') + '</div>' : '') +
        '</div>' +
      '</article>'
    );
  }

  function initProjectArchive() {
    var grid = document.getElementById('projectsGrid');
    var search = document.getElementById('projectSearch');
    var status = document.getElementById('projectsStatus');
    var empty = document.getElementById('projectsEmpty');
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll('[data-project-filter]'));
    var projects = window.GF_PROJECTS;

    if (!grid || !projects || !projects.length) {
      return;
    }

    grid.innerHTML = projects.map(projectCard).join('');

    var cards = Array.prototype.slice.call(grid.querySelectorAll('.project-card'));
    cards.forEach(function (card, index) {
      var project = projects[index];
      card.dataset.search = normalizeText([
        project.name,
        project.ort,
        project.bauherr,
        project.architekt,
        project.archiveLabel,
        project.pdf ? 'pdf' : '',
        project.detail ? 'projektseite' : ''
      ].join(' '));
    });

    var counts = { all: projects.length, projekte: 0, sanierungen: 0, einfamilienhauser: 0 };
    projects.forEach(function (project) {
      if (Object.prototype.hasOwnProperty.call(counts, project.archive)) {
        counts[project.archive] += 1;
      }
    });

    filterButtons.forEach(function (button) {
      var filter = button.getAttribute('data-project-filter') || 'all';
      var count = button.querySelector('.project-filter__count');
      if (count) {
        count.textContent = String(counts[filter] || 0);
      }
    });

    var activeFilter = 'all';

    function applyFilters() {
      var query = normalizeText(search ? search.value : '').trim();
      var terms = query ? query.split(/\s+/).filter(Boolean) : [];
      var visible = 0;

      cards.forEach(function (card) {
        var archiveMatches = activeFilter === 'all' || card.dataset.archive === activeFilter;
        var searchMatches = !terms.length || terms.every(function (term) {
          return card.dataset.search.indexOf(term) !== -1;
        });
        var show = archiveMatches && searchMatches;
        card.hidden = !show;
        if (show) {
          visible += 1;
        }
      });

      if (status) {
        if (activeFilter === 'all' && !terms.length) {
          status.textContent = projects.length + ' Projekte im Archiv';
        } else {
          status.textContent = visible + ' von ' + projects.length + ' Projekten';
        }
      }

      if (empty) {
        empty.hidden = visible !== 0;
      }
    }

    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        activeFilter = button.getAttribute('data-project-filter') || 'all';
        filterButtons.forEach(function (other) {
          var selected = other === button;
          other.classList.toggle('is-active', selected);
          other.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
        applyFilters();
      });
    });

    if (search) {
      search.addEventListener('input', applyFilters);
    }

    applyFilters();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProjectArchive);
  } else {
    initProjectArchive();
  }
})();
