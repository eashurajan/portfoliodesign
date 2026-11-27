window.initFinalShowcase = function initFinalShowcase() {
  const showcases = document.querySelectorAll('.final-showcase');
  if (!showcases.length) return null;

  const cleanups = [];

  showcases.forEach((showcase) => {
    const cta = showcase.querySelector('.final-showcase__cta');
    if (!cta) return;

    let targetX = showcase.clientWidth / 2;
    let targetY = showcase.clientHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let isHovered = false;
    let rafId = null;

    const updateCenter = () => {
      if (!isHovered) {
        targetX = showcase.clientWidth / 2;
        targetY = showcase.clientHeight / 2;
      }
    };

    const render = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      currentX += dx * 0.2;
      currentY += dy * 0.2;

      cta.style.left = `${currentX}px`;
      cta.style.top = `${currentY}px`;

      if (isHovered || Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = null;
        cta.style.left = '';
        cta.style.top = '';
      }
    };

    const startLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const handleMouseEnter = (e) => {
      const rect = showcase.getBoundingClientRect();
      if (!isHovered) {
        currentX = rect.width / 2;
        currentY = rect.height / 2;
      }
      isHovered = true;
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      startLoop();
    };

    const handleMouseMove = (e) => {
      const rect = showcase.getBoundingClientRect();
      const padX = Math.min(cta.offsetWidth / 2 + 12, rect.width / 2);
      const padY = Math.min(cta.offsetHeight / 2 + 12, rect.height / 2);

      isHovered = true;
      targetX = Math.max(padX, Math.min(rect.width - padX, e.clientX - rect.left));
      targetY = Math.max(padY, Math.min(rect.height - padY, e.clientY - rect.top));
      startLoop();
    };

    const handleMouseLeave = () => {
      isHovered = false;
      updateCenter();
      startLoop();
    };

    showcase.addEventListener('mouseenter', handleMouseEnter);
    showcase.addEventListener('mousemove', handleMouseMove);
    showcase.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', updateCenter);

    cleanups.push(() => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      showcase.removeEventListener('mouseenter', handleMouseEnter);
      showcase.removeEventListener('mousemove', handleMouseMove);
      showcase.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', updateCenter);
    });
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
};
