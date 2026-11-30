/**
 * Reusable GSAP Letter-by-Letter Stagger Hover Animation
 *
 * Splits target text into word-grouped, overflow-clipped character wrappers
 * using CSS text-shadow for the secondary rolling glyph (no full-text duplication).
 *
 * Usage:
 *   - Automatic: targets `.btn` (excluding `.final-showcase__cta` / `[data-no-stagger]`)
 *     and any element with `[data-letter-stagger]`.
 *   - Programmatic:
 *       const ctrl = window.initLetterStagger('.my-heading', { stagger: 0.015 });
 *       ctrl.destroy(); // cleans up GSAP timelines, listeners, and DOM
 */
(function () {
  const DEFAULTS = {
    duration: 0.38,
    stagger: 0.018,
    ease: 'power3.out',
    yOffset: '-1.35em'
  };

  const instances = new Set();

  function splitIntoGraphemes(text) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
      return Array.from(segmenter.segment(text), (s) => s.segment);
    }
    return Array.from(text);
  }

  function buildSplitFragment(sourceNodes, charsOut) {
    const fragment = document.createDocumentFragment();

    sourceNodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'BR') {
        fragment.appendChild(document.createElement('br'));
        return;
      }

      const text = node.textContent || '';
      if (!text) return;

      // Preserve spaces between words so multi-line wrapping stays natural
      const tokens = text.split(/(\s+)/);
      tokens.forEach((token) => {
        if (!token) return;

        if (/^\s+$/.test(token)) {
          fragment.appendChild(document.createTextNode(token));
          return;
        }

        const wordSpan = document.createElement('span');
        wordSpan.className = 'letter-stagger__word';

        splitIntoGraphemes(token).forEach((char) => {
          const charWrap = document.createElement('span');
          charWrap.className = 'letter-stagger__char-wrap';

          const charSpan = document.createElement('span');
          charSpan.className = 'letter-stagger__char';
          charSpan.textContent = char;

          charWrap.appendChild(charSpan);
          wordSpan.appendChild(charWrap);
          charsOut.push(charSpan);
        });

        fragment.appendChild(wordSpan);
      });
    });

    return fragment;
  }

  class LetterStagger {
    constructor(textEl, options = {}) {
      this.textEl = textEl;
      this.triggerEl = options.triggerEl || textEl;
      this.options = { ...DEFAULTS, ...options };
      this.timeline = null;
      this.abortController = null;
      this.originalNodes = null;
      this.destroyed = false;

      this.init();
    }

    init() {
      if (!this.textEl || this.textEl.dataset.letterStaggerInit === 'true') return;
      if (typeof gsap === 'undefined') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const rawText = (this.textEl.textContent || '').trim();
      if (!rawText) return;

      // Snapshot original child nodes for clean unmount restoration
      this.originalNodes = Array.from(this.textEl.childNodes).map((n) => n.cloneNode(true));

      const chars = [];
      const srSpan = document.createElement('span');
      srSpan.className = 'letter-stagger__sr';
      srSpan.textContent = this.textEl.textContent;

      const visualSpan = document.createElement('span');
      visualSpan.className = 'letter-stagger__visual';
      visualSpan.setAttribute('aria-hidden', 'true');
      visualSpan.appendChild(buildSplitFragment(this.originalNodes, chars));

      if (!chars.length) return;

      this.textEl.textContent = '';
      this.textEl.classList.add('letter-stagger');
      this.textEl.dataset.letterStaggerInit = 'true';
      this.textEl.appendChild(srSpan);
      this.textEl.appendChild(visualSpan);

      this.timeline = gsap.timeline({ paused: true });
      this.timeline.to(chars, {
        y: this.options.yOffset,
        duration: this.options.duration,
        ease: this.options.ease,
        stagger: { each: this.options.stagger, from: 'start' }
      });

      this.abortController = new AbortController();
      const { signal } = this.abortController;

      this.triggerEl.addEventListener('mouseenter', () => {
        if (!this.destroyed && this.timeline) this.timeline.play();
      }, { signal });

      this.triggerEl.addEventListener('mouseleave', () => {
        if (!this.destroyed && this.timeline) this.timeline.reverse();
      }, { signal });

      this.triggerEl.addEventListener('focusin', () => {
        if (!this.destroyed && this.timeline) this.timeline.play();
      }, { signal });

      this.triggerEl.addEventListener('focusout', () => {
        if (!this.destroyed && this.timeline) this.timeline.reverse();
      }, { signal });

      instances.add(this);
    }

    destroy() {
      if (this.destroyed) return;
      this.destroyed = true;

      if (this.abortController) {
        this.abortController.abort();
        this.abortController = null;
      }

      if (this.timeline) {
        this.timeline.kill();
        this.timeline = null;
      }

      if (this.textEl && this.originalNodes) {
        this.textEl.textContent = '';
        this.originalNodes.forEach((node) => this.textEl.appendChild(node));
        this.textEl.classList.remove('letter-stagger');
        delete this.textEl.dataset.letterStaggerInit;
      }

      instances.delete(this);
    }
  }

  /**
   * Resolves the text-bearing element inside a button (e.g. a child <span>
   * alongside an icon <img>, or a newly wrapped span around direct text nodes)
   * so icons remain untouched while the button text animates.
   */
  function resolveButtonTextTarget(btn) {
    const directSpan = Array.from(btn.children).find(
      (child) => child.tagName === 'SPAN' && !child.classList.contains('btn__icon') && (child.textContent || '').trim()
    );
    if (directSpan) return directSpan;

    const textNodes = Array.from(btn.childNodes).filter(
      (node) => node.nodeType === Node.TEXT_NODE && (node.textContent || '').trim()
    );
    if (!textNodes.length) return null;

    // Wrap direct text nodes in a span only once at init time
    const wrapper = document.createElement('span');
    btn.insertBefore(wrapper, textNodes[0]);
    textNodes.forEach((tn) => wrapper.appendChild(tn));
    return wrapper;
  }

  window.LetterStagger = LetterStagger;

  window.initLetterStagger = function initLetterStagger(targets, options = {}) {
    if (typeof gsap === 'undefined') return { instances: [], destroy: () => {} };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return { instances: [], destroy: () => {} };
    }

    const created = [];

    if (!targets) {
      // Default: all buttons (excluding decorative floating CTA) + [data-letter-stagger] elements
      document.querySelectorAll('.btn:not(.final-showcase__cta):not([data-no-stagger])').forEach((btn) => {
        const textTarget = resolveButtonTextTarget(btn);
        if (textTarget) {
          created.push(new LetterStagger(textTarget, { ...options, triggerEl: btn }));
        }
      });

      document.querySelectorAll('[data-letter-stagger]:not(.btn)').forEach((el) => {
        created.push(new LetterStagger(el, options));
      });
    } else {
      const elements = typeof targets === 'string'
        ? document.querySelectorAll(targets)
        : targets instanceof Element
          ? [targets]
          : Array.from(targets);

      elements.forEach((el) => {
        if (el.classList.contains('btn')) {
          const textTarget = resolveButtonTextTarget(el);
          if (textTarget) {
            created.push(new LetterStagger(textTarget, { ...options, triggerEl: el }));
          }
        } else {
          created.push(new LetterStagger(el, options));
        }
      });
    }

    return {
      instances: created,
      destroy() {
        created.forEach((inst) => inst.destroy());
      }
    };
  };

  window.destroyAllLetterStaggers = function destroyAllLetterStaggers() {
    Array.from(instances).forEach((inst) => inst.destroy());
  };
})();
