document.addEventListener('DOMContentLoaded', () => {
  const gsapEnabled = typeof window.initGSAP === 'function' ? window.initGSAP() : false;
  if (typeof window.initNavigation === 'function') window.initNavigation();
  if (typeof window.initCalModal === 'function') window.initCalModal();
  if (typeof window.initServicesHover === 'function') window.initServicesHover(gsapEnabled);
  if (typeof window.initExperienceDial === 'function') window.initExperienceDial();
  if (typeof window.initBeforeAfterSliders === 'function') window.initBeforeAfterSliders();
  if (typeof window.initQuestionsShowcase === 'function') window.initQuestionsShowcase();
  if (typeof window.initImageSequences === 'function') window.initImageSequences();
  if (typeof window.initFinalShowcase === 'function') window.initFinalShowcase();
  if (typeof window.initScrollAnimations === 'function') window.initScrollAnimations(gsapEnabled);
  if (gsapEnabled && typeof window.initLetterStagger === 'function') window.initLetterStagger();
  if (gsapEnabled && typeof window.initButtonArrowHover === 'function') window.initButtonArrowHover();

  const heroPattern = document.querySelector('.hero__pattern');
  if (heroPattern && typeof window.HeroPixelGrid === 'function') {
    new window.HeroPixelGrid({ container: heroPattern, cellSize: 10, gap: 0, maxTrailLength: 16, inactivityDelay: 400 });
  }

  const footerPattern = document.querySelector('.footer-cta__pattern');
  if (footerPattern && typeof window.HeroPixelGrid === 'function') {
    new window.HeroPixelGrid({
      container: footerPattern,
      cellSize: 10,
      gap: 0,
      maxTrailLength: 16,
      inactivityDelay: 400,
      excludeSelector: '.footer-cta__content'
    });
  }
});
