/**
 * Pré-configuração do Google Analytics 4 (GA4) + Rastreamento de Eventos.
 *
 * Como ativar em produção:
 * 1. Crie uma propriedade GA4 e copie o ID de medição (formato G-XXXXXXXXXX).
 * 2. Substitua 'G-XXXXXXXXXX' em window.SITE_CONFIG.gaMeasurementId no index.html.
 */
(function () {
  var config = window.SITE_CONFIG || {};
  var measurementId = (config.gaMeasurementId || '').trim();
  var isPlaceholder = !measurementId || measurementId === 'G-XXXXXXXXXX';
  var isValidId = /^G-[A-Z0-9]+$/i.test(measurementId);
  var debugMode = window.location.search.indexOf('debug_ga=1') !== -1;

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;

  if (!isPlaceholder && isValidId) {
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(script);

    gtag('js', new Date());
    gtag('config', measurementId, {
      anonymize_ip: true
    });
  } else if (debugMode) {
    console.info('[GA4 Preview] Placeholder ativo (' + measurementId + '). Eventos serão apenas registrados no console.');
  }

  /**
   * Dispara um evento para o GA4 (ou loga em modo debug durante o preview).
   */
  function trackEvent(eventName, params) {
    var payload = params || {};
    if (!isPlaceholder && isValidId && typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    } else if (debugMode) {
      console.debug('[GA4 Event]', eventName, payload);
    }
  }

  window.trackSiteEvent = trackEvent;

  document.addEventListener('DOMContentLoaded', function () {
    // Rastreamento automático de cliques em WhatsApp, Produtos, E-mail e Instagram
    var trackedLinks = document.querySelectorAll('[data-ga-event]');
    trackedLinks.forEach(function (el) {
      el.addEventListener('click', function () {
        var eventName = el.getAttribute('data-ga-event');
        var params = {
          link_url: el.getAttribute('href') || '',
          link_text: (el.textContent || '').trim().slice(0, 80)
        };

        var location = el.getAttribute('data-ga-location');
        var product = el.getAttribute('data-ga-product');
        if (location) params.cta_location = location;
        if (product) params.product_name = product;

        trackEvent(eventName, params);
      });
    });

    // Rastreamento de abertura das perguntas do FAQ
    var faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (item.open) {
          var summary = item.querySelector('summary');
          trackEvent('faq_open', {
            question: summary ? summary.textContent.trim() : ''
          });
        }
      });
    });

    // Rastreamento de profundidade de rolagem (50% e 90%)
    var milestones = { 50: false, 90: false };
    window.addEventListener(
      'scroll',
      function () {
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight <= 0) return;
        var percent = Math.round((window.scrollY / docHeight) * 100);

        [50, 90].forEach(function (mark) {
          if (!milestones[mark] && percent >= mark) {
            milestones[mark] = true;
            trackEvent('scroll_depth', { percent_scrolled: mark });
          }
        });
      },
      { passive: true }
    );
  });
})();
