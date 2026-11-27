window.initImageSequences = function initImageSequences() {
  const sequences = document.querySelectorAll('.case-fullbleed-media--sequence');
  if (!sequences.length) return null;

  const cleanups = [];

  sequences.forEach((container) => {
    const frames = Array.from(container.querySelectorAll('.case-fullbleed-media__frame'));
    if (frames.length < 2) return;

    const fps = Number(container.dataset.fps) || 8;
    const frameInterval = 2000 / fps;

    let currentIndex = 0;
    let lastTimestamp = 0;
    let rafId = null;

    function showFrame(index) {
      frames.forEach((frame, i) => {
        frame.classList.toggle('is-active', i === index);
      });
    }

    function tick(timestamp) {
      if (!lastTimestamp) {
        lastTimestamp = timestamp;
      }

      if (timestamp - lastTimestamp >= frameInterval) {
        const steps = Math.floor((timestamp - lastTimestamp) / frameInterval);
        lastTimestamp += steps * frameInterval;
        currentIndex = (currentIndex + steps) % frames.length;
        showFrame(currentIndex);
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (rafId !== null) return;
      lastTimestamp = 0;
      rafId = window.requestAnimationFrame(tick);
    }

    function stop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    showFrame(0);
    start();

    cleanups.push(() => {
      stop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    });
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
};
