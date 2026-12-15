/* ==========================================================================
   Edkallenn Silva de Lima — Progressive Vanilla JS
   Theme persistence, accessible mobile navigation, active section highlight
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'edkallenn-theme';
  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var themeLabel = document.getElementById('theme-toggle-label');
  var menuToggle = document.getElementById('menu-toggle');
  var primaryNav = document.getElementById('primary-nav');

  function getPreferredTheme() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch (e) {
      /* Ignore storage access errors in restricted browsers */
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      var isDark = theme === 'dark';
      themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro'
      );
      if (themeLabel) {
        themeLabel.textContent = isDark ? 'Claro' : 'Escuro';
      }
    }
  }

  applyTheme(getPreferredTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {
        /* Ignore storage errors */
      }
    });
  }

  function closeMenu() {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        closeMenu();
      } else {
        primaryNav.classList.add('is-open');
        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.setAttribute('aria-label', 'Fechar menu de navegação');
      }
    });

    var navLinks = primaryNav.querySelectorAll('a[href^="#"]');
    navLinks.forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  /* Highlight active navigation link while scrolling */
  if ('IntersectionObserver' in window && primaryNav) {
    var sections = document.querySelectorAll('main section[id]');
    var linksById = {};
    primaryNav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      linksById[id] = link;
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            Object.keys(linksById).forEach(function (id) {
              linksById[id].removeAttribute('aria-current');
            });
            var active = linksById[entry.target.id];
            if (active) {
              active.setAttribute('aria-current', 'true');
            }
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* Filter academic supervisions (Orientações) by year */
  var filterButtons = document.querySelectorAll('#orientacoes .filter-btn[data-filter]');
  var yearGroups = document.querySelectorAll('#orientacoes .year-group[data-year]');
  if (filterButtons.length && yearGroups.length) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var selected = btn.getAttribute('data-filter');
        filterButtons.forEach(function (other) {
          other.setAttribute('aria-pressed', other === btn ? 'true' : 'false');
        });
        yearGroups.forEach(function (group) {
          var year = group.getAttribute('data-year');
          var show = selected === 'all' || year === selected;
          group.classList.toggle('is-hidden', !show);
        });
      });
    });
  }
})();
