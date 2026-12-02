window.initCalModal = function initCalModal() {
  const triggers = document.querySelectorAll('[data-cal-trigger]');
  if (triggers.length === 0) return null;

  let calInitialized = false;

  const ensureCalInit = () => {
    if (calInitialized) return;
    calInitialized = true;

    (function (C, A, L) {
      let p = function (a, ar) {
        a.q.push(ar);
      };
      let d = C.document;
      C.Cal =
        C.Cal ||
        function () {
          let cal = C.Cal;
          let ar = arguments;
          if (!cal.loaded) {
            cal.ns = {};
            cal.q = cal.q || [];
            d.head.appendChild(d.createElement('script')).src = A;
            cal.loaded = true;
          }
          if (ar[0] === L) {
            const api = function () {
              p(api, arguments);
            };
            const namespace = ar[1];
            api.q = api.q || [];
            if (typeof namespace === 'string') {
              cal.ns[namespace] = cal.ns[namespace] || api;
              p(cal.ns[namespace], ar);
              p(cal, ['initNamespace', namespace]);
            } else {
              p(cal, ar);
            }
            return;
          }
          p(cal, ar);
        };
    })(window, 'https://app.cal.com/embed/embed.js', 'init');

    window.Cal('init', '15min', { origin: 'https://app.cal.com' });
    window.Cal.config = window.Cal.config || {};
    window.Cal.config.forwardQueryParams = true;

    window.Cal.ns['15min']('ui', {
      hideEventTypeDetails: false,
      layout: 'month_view'
    });
  };

  const onTriggerClick = (e) => {
    e.preventDefault();
    ensureCalInit();
    window.Cal.ns['15min']('modal', {
      calLink: 'easu-2ygwrv/15min',
      config: { layout: 'month_view', useSlotsViewOnSmallScreen: 'true' }
    });
  };

  triggers.forEach((trigger) => trigger.addEventListener('click', onTriggerClick));

  return () => {
    triggers.forEach((trigger) => trigger.removeEventListener('click', onTriggerClick));
  };
};
