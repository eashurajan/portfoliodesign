window.initScrollAnimations = function initScrollAnimations(gsapEnabled) {
  // Sync footer reveal spacer height with fixed footer height
  const footer = document.getElementById('contact');
  const footerSpacer = document.getElementById('footer-spacer');
  if (footer && footerSpacer) {
    const syncFooterHeight = () => {
      footerSpacer.style.height = `${footer.offsetHeight}px`;
      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
      }
    };
    syncFooterHeight();

    const footerResizeObserver = new ResizeObserver(() => {
      footerSpacer.style.height = `${footer.offsetHeight}px`;
    });
    footerResizeObserver.observe(footer);
  }

  // Smooth scroll for anchor links (handles fixed footer #contact by scrolling to page bottom)
  document.querySelectorAll('a[href^="#"]:not([data-cal-trigger])').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const isContactTarget = targetId === '#contact';
      const targetEl = document.querySelector(targetId);
      if (!targetEl && !isContactTarget) return;

      e.preventDefault();
      const scrollTarget = isContactTarget
        ? Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        : targetEl;

      if (gsapEnabled && typeof ScrollToPlugin !== 'undefined') {
        gsap.to(window, {
          duration: 0.9,
          scrollTo: { y: scrollTarget, offsetY: 0 },
          ease: 'power3.out'
        });
      } else if (isContactTarget) {
        window.scrollTo({ top: scrollTarget, behavior: 'smooth' });
      } else {
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  if (!gsapEnabled) return;

  // Subtle hero entrance
  if (document.querySelector('.hero__body > *')) {
    gsap.from('.hero__body > *', {
      y: 24,
      opacity: 0,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power2.out',
      clearProps: 'transform,opacity'
    });
  }

  // Scroll-triggered section reveals
  gsap.utils.toArray('.animate-section').forEach((section) => {
    gsap.fromTo(
      section,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 95%',
          invalidateOnRefresh: true,
          once: true
        }
      }
    );
  });

  // Staggered card reveals
  gsap.utils.toArray('.animate-card').forEach((card) => {
    gsap.fromTo(
      card,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: card,
          start: 'top 95%',
          invalidateOnRefresh: true,
          once: true
        }
      }
    );
  });

  // Keep ScrollTrigger positions accurate after assets load or viewport width changes
  if (typeof ScrollTrigger !== 'undefined') {
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });

    let lastWidth = window.innerWidth;
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
    });
  }
};
