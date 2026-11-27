window.initBeforeAfterSliders = function initBeforeAfterSliders() {
  const sliders = document.querySelectorAll('[data-comparison-slider]');
  if (!sliders.length) return;

  sliders.forEach((slider) => {
    const handle = slider.querySelector('.comparison-slider__handle');
    if (!handle) return;

    let isDragging = false;

    const setSplitPercent = (percent) => {
      const clamped = Math.max(5, Math.min(95, percent));
      slider.style.setProperty('--split', `${clamped}%`);
      handle.setAttribute('aria-valuenow', String(Math.round(clamped)));
    };

    const updateFromClientX = (clientX) => {
      const rect = slider.getBoundingClientRect();
      if (!rect.width) return;
      const percent = ((clientX - rect.left) / rect.width) * 100;
      setSplitPercent(percent);
    };

    const onPointerDown = (e) => {
      isDragging = true;
      if (handle.setPointerCapture && e.pointerId !== undefined) {
        try {
          handle.setPointerCapture(e.pointerId);
        } catch (_) {
          // Ignore capture errors on synthetic events
        }
      }
      updateFromClientX(e.clientX);
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      updateFromClientX(e.clientX);
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    handle.addEventListener('pointerdown', onPointerDown);
    slider.addEventListener('pointerdown', (e) => {
      if (e.target !== handle) {
        updateFromClientX(e.clientX);
        isDragging = true;
      }
    });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    handle.addEventListener('keydown', (e) => {
      const current = Number(handle.getAttribute('aria-valuenow') || 50);
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSplitPercent(current - 5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSplitPercent(current + 5);
      }
    });
  });
};
