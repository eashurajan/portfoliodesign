window.initServicesHover = function initServicesHover(gsapEnabled) {
  const list = document.querySelector('.services__list');
  const items = document.querySelectorAll('.services__item');
  if (!list || !items.length) return;

  const defaultItem = document.querySelector('.services__item--featured') || items[0];
  let activeItem = defaultItem;

  const openItem = (item) => {
    const desc = item.querySelector('.services__item-desc');
    const line = item.querySelector('.services__item-line');
    if (!desc || !line) return;

    if (gsapEnabled) {
      gsap.killTweensOf([desc, line]);
      gsap.to(desc, {
        height: 'auto',
        opacity: 1,
        marginTop: 16,
        duration: 0.4,
        ease: 'power2.out'
      });
      gsap.fromTo(
        line,
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 0.45, ease: 'power2.out' }
      );
    } else {
      desc.style.height = 'auto';
      desc.style.opacity = '1';
      desc.style.marginTop = '16px';
      line.style.transformOrigin = 'left center';
      line.style.transform = 'scaleX(1)';
    }
  };

  const closeItem = (item) => {
    const desc = item.querySelector('.services__item-desc');
    const line = item.querySelector('.services__item-line');
    if (!desc || !line) return;

    if (gsapEnabled) {
      gsap.killTweensOf([desc, line]);
      gsap.to(desc, {
        height: 0,
        opacity: 0,
        marginTop: 0,
        duration: 0.3,
        ease: 'power2.inOut'
      });
      gsap.set(line, { transformOrigin: 'right center' });
      gsap.to(line, {
        scaleX: 0,
        duration: 0.35,
        ease: 'power2.inOut'
      });
    } else {
      desc.style.height = '0';
      desc.style.opacity = '0';
      desc.style.marginTop = '0';
      line.style.transformOrigin = 'right center';
      line.style.transform = 'scaleX(0)';
    }
  };

  const setActiveItem = (nextItem) => {
    if (nextItem === activeItem) return;
    if (activeItem) closeItem(activeItem);
    activeItem = nextItem;
    if (activeItem) openItem(activeItem);
  };

  items.forEach((item) => {
    item.addEventListener('mouseenter', () => {
      setActiveItem(item);
    });
  });

  list.addEventListener('mouseleave', () => {
    setActiveItem(defaultItem);
  });
};
