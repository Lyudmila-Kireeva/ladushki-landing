/**
 * Ладушки — основной скрипт лендинга.
 * Подключает ссылки из js/config.js к разметке и заполняет
 * служебные элементы (год в подвале, пометки о демо-ссылках).
 * Работает без зависимостей; страница остаётся функциональной
 * при отключённом JavaScript (в разметке заданы значения по умолчанию).
 */
(function () {
  'use strict';

  var config = window.LADUSHKI_CONFIG || {};
  var links = config.links || {};

  /** Внешняя ссылка или внутренний якорь? */
  function isExternal(url) {
    return /^https?:\/\//i.test(url);
  }

  /** Разрешает ссылку вида "product:forest" через конфигурацию. */
  function resolveLink(key) {
    if (key.indexOf('product:') === 0) {
      var model = key.slice('product:'.length);
      return (links.products && links.products[model]) || links.marketplace || null;
    }
    return links[key] || null;
  }

  /** Применяет адреса из конфигурации ко всем элементам с data-link. */
  function applyLinks() {
    var nodes = document.querySelectorAll('[data-link]');

    Array.prototype.forEach.call(nodes, function (node) {
      var url = resolveLink(node.getAttribute('data-link'));
      if (!url) { return; }

      node.setAttribute('href', url);

      if (isExternal(url)) {
        node.setAttribute('target', '_blank');
        node.setAttribute('rel', 'noopener noreferrer');
        if (config.demoMode) {
          node.setAttribute('data-demo-link', 'true');
        }
      } else {
        node.removeAttribute('target');
        node.removeAttribute('rel');
      }
    });
  }

  /** Заполняет текстовые пометки о демонстрационном характере ссылок. */
  function applyDemoNotes() {
    var note = config.demoNote;
    if (!note) { return; }

    var nodes = document.querySelectorAll('[data-demo-note]');
    Array.prototype.forEach.call(nodes, function (node) {
      node.textContent = note;
      node.hidden = !config.demoMode;
    });
  }

  /** Текущий год в подвале. */
  function setYear() {
    var nodes = document.querySelectorAll('[data-year]');
    Array.prototype.forEach.call(nodes, function (node) {
      node.textContent = String(new Date().getFullYear());
    });
  }

  /**
   * Раскрывающиеся карточки «Подробнее» в блоке каталога.
   * Открытой может быть только одна карточка; состояние
   * хранится в классе is-open и атрибуте aria-expanded.
   */
  function initMatCards() {
    var cards = document.querySelectorAll('.mat-card');

    /** Закрывает карточку и возвращает кнопку в состояние «Подробнее». */
    function closeCard(card) {
      var button = card.querySelector('.mat-card__more');
      if (!button) { return; }

      card.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');

      var label = button.querySelector('.mat-card__more-label');
      if (label) {
        label.textContent = button.getAttribute('data-label-open') || 'Подробнее';
      }
    }

    Array.prototype.forEach.call(cards, function (card) {
      var button = card.querySelector('.mat-card__more');
      if (!button) { return; }

      button.addEventListener('click', function () {
        var willOpen = !card.classList.contains('is-open');

        Array.prototype.forEach.call(document.querySelectorAll('.mat-card.is-open'), function (other) {
          if (other !== card) { closeCard(other); }
        });

        card.classList.toggle('is-open', willOpen);
        button.setAttribute('aria-expanded', willOpen ? 'true' : 'false');

        var label = button.querySelector('.mat-card__more-label');
        if (label) {
          label.textContent = willOpen
            ? (button.getAttribute('data-label-close') || 'Свернуть')
            : (button.getAttribute('data-label-open') || 'Подробнее');
        }
      });
    });
  }

  function init() {
    applyLinks();
    applyDemoNotes();
    setYear();
    initMatCards();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
