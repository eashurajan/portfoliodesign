/**
 * Bouncy Elongating Arrow Hover Animation for `.btn` Icons
 *
 * Upgrades `img.btn__icon[src*="arrow-up-right.svg"]` into a two-path inline SVG
 * (shaft + arrowhead) so the shaft elongates diagonally without distorting
 * the arrowhead, using a bouncy GSAP elastic ease on hover.
 */
(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SHAFT_REST = 'M3.75 16.25L16.25 3.75';
  const SHAFT_EXTENDED = 'M1.75 18.25L18.25 1.75';
  const HEAD_REST = 'M16.25 13.125V3.75H6.875';

  function createArrowSvg(img) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', img.className);
    svg.setAttribute('width', img.getAttribute('width') || '20');
    svg.setAttribute('height', img.getAttribute('height') || '20');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('overflow', 'visible');
    svg.setAttribute('aria-hidden', 'true');

    const shaft = document.createElementNS(SVG_NS, 'path');
    shaft.setAttribute('d', SHAFT_REST);
    shaft.setAttribute('stroke', 'currentColor');
    shaft.setAttribute('stroke-width', '2');
    shaft.setAttribute('stroke-linecap', 'round');
    shaft.setAttribute('stroke-linejoin', 'round');

    const head = document.createElementNS(SVG_NS, 'path');
    head.setAttribute('d', HEAD_REST);
    head.setAttribute('stroke', 'currentColor');
    head.setAttribute('stroke-width', '2');
    head.setAttribute('stroke-linecap', 'round');
    head.setAttribute('stroke-linejoin', 'round');

    svg.appendChild(shaft);
    svg.appendChild(head);
    return { svg, shaft, head };
  }

  window.initButtonArrowHover = function initButtonArrowHover() {
    if (typeof gsap === 'undefined') return { destroy: () => {} };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return { destroy: () => {} };
    }

    const abortController = new AbortController();
    const { signal } = abortController;
    const activeTargets = [];

    document.querySelectorAll('.btn').forEach((btn) => {
      const img = btn.querySelector('img.btn__icon[src*="arrow-up-right.svg"]');
      if (!img || btn.dataset.arrowHoverInit === 'true') return;

      const { svg, shaft, head } = createArrowSvg(img);
      img.replaceWith(svg);
      btn.dataset.arrowHoverInit = 'true';
      activeTargets.push({ btn, img, svg, shaft, head });

      const playForward = () => {
        gsap.killTweensOf([shaft, head]);
        gsap.to(shaft, {
          attr: { d: SHAFT_EXTENDED },
          duration: 0.65,
          ease: 'elastic.out(1.15, 0.42)'
        });
        gsap.to(head, {
          x: 2,
          y: -2,
          duration: 0.65,
          ease: 'elastic.out(1.15, 0.42)'
        });
      };

      const playReverse = () => {
        gsap.killTweensOf([shaft, head]);
        gsap.to(shaft, {
          attr: { d: SHAFT_REST },
          duration: 0.35,
          ease: 'power3.out'
        });
        gsap.to(head, {
          x: 0,
          y: 0,
          duration: 0.35,
          ease: 'power3.out'
        });
      };

      btn.addEventListener('mouseenter', playForward, { signal });
      btn.addEventListener('mouseleave', playReverse, { signal });
      btn.addEventListener('focusin', playForward, { signal });
      btn.addEventListener('focusout', playReverse, { signal });
    });

    return {
      destroy() {
        abortController.abort();
        activeTargets.forEach(({ btn, img, svg, shaft, head }) => {
          gsap.killTweensOf([shaft, head]);
          svg.replaceWith(img);
          delete btn.dataset.arrowHoverInit;
        });
      }
    };
  };
})();
