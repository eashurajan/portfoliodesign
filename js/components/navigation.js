window.initNavigation = function initNavigation() {
  const header = document.querySelector('.header');
  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');

  // Mobile/Tablet drawer toggle
  const toggleDrawer = (forceClose = false) => {
    if (!menuBtn || !drawer) return;
    const isOpen = forceClose ? false : !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  };

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => toggleDrawer());
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(true));
    });
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
      toggleDrawer(true);
    }
  };
  document.addEventListener('keydown', onKeyDown);

  // Smart Navigation: hide on scroll down, show on scroll up
  if (!header) return null;

  const SCROLL_THRESHOLD = 10;
  const TOP_BUFFER = 80;
  let lastScrollY = window.scrollY;
  let scrollRafId = null;

  const updateHeaderVisibility = () => {
    scrollRafId = null;
    const currentScrollY = Math.max(0, window.scrollY);
    const isDrawerOpen = drawer && drawer.classList.contains('is-open');

    if (currentScrollY <= TOP_BUFFER || isDrawerOpen) {
      header.classList.remove('header--hidden');
      lastScrollY = currentScrollY;
      return;
    }

    const delta = currentScrollY - lastScrollY;
    if (Math.abs(delta) < SCROLL_THRESHOLD) {
      return;
    }

    if (delta > 0) {
      header.classList.add('header--hidden');
    } else {
      header.classList.remove('header--hidden');
    }

    lastScrollY = currentScrollY;
  };

  const onScroll = () => {
    if (scrollRafId === null) {
      scrollRafId = requestAnimationFrame(updateHeaderVisibility);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });

  return () => {
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('keydown', onKeyDown);
    if (scrollRafId !== null) {
      cancelAnimationFrame(scrollRafId);
    }
  };
};
