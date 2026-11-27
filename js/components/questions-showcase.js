window.initQuestionsShowcase = function initQuestionsShowcase() {
  const showcase = document.querySelector('.questions-showcase');
  if (!showcase) return null;

  const list = showcase.querySelector('.questions-list');
  const items = Array.from(showcase.querySelectorAll('.questions-list__item'));
  const images = Array.from(showcase.querySelectorAll('.questions-showcase__img'));

  if (!list || !items.length || !images.length) return null;

  const AUTOPLAY_INTERVAL_MS = 1500;

  let activeIndex = 0;
  let timerId = null;
  let isHovered = false;

  function setActive(index) {
    const nextIndex = ((index % items.length) + items.length) % items.length;
    activeIndex = nextIndex;

    items.forEach((item, i) => {
      const isActive = i === nextIndex;
      item.classList.toggle('is-active', isActive);
      item.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    images.forEach((img, i) => {
      img.classList.toggle('is-active', i === nextIndex);
    });
  }

  function stopAutoplay() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startAutoplay() {
    if (isHovered) return;
    stopAutoplay();
    timerId = setInterval(() => {
      setActive(activeIndex + 1);
    }, AUTOPLAY_INTERVAL_MS);
  }

  items.forEach((item, index) => {
    item.addEventListener('mouseenter', () => {
      isHovered = true;
      stopAutoplay();
      setActive(index);
    });

    item.addEventListener('click', () => {
      setActive(index);
      if (!isHovered) {
        startAutoplay();
      }
    });

    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setActive(index);
        startAutoplay();
      }
    });
  });

  list.addEventListener('mouseleave', () => {
    isHovered = false;
    startAutoplay();
  });

  setActive(0);
  startAutoplay();

  return () => {
    stopAutoplay();
  };
};
