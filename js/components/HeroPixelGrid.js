const MAX_TRAIL_LENGTH = 16;

const colorPalettes = [
  // Black / Slate
  [
    '#F8FAFC', '#EAECEF', '#DCDEE1', '#CED0D4',
    '#C0C2C6', '#B1B4B9', '#A3A6AB', '#95989E',
    '#878A90', '#787B83', '#6A6D75', '#5B5E68',
    '#4D505A', '#3E414C', '#303237', '#222222'
  ],
  // Red
  [
    '#FEF2F2', '#FEE2E2', '#FECACA', '#FCA5A5',
    '#F87171', '#F05252', '#EF4444', '#E02424',
    '#DC2626', '#C81E1E', '#B91C1C', '#AD1919',
    '#991B1B', '#881818', '#7F1D1D', '#691212'
  ],
  // Blue
  [
    '#EFF6FF', '#DBEAFE', '#CFE5FE', '#BFDBFE',
    '#A9D0FE', '#93C5FD', '#7AB5FC', '#60A5FA',
    '#4E94F8', '#3B82F6', '#3073F1', '#2563EB',
    '#2159E1', '#1D4ED8', '#1D47C4', '#1E40AF'
  ],
  // Yellow / Amber
  [
    '#FEFCE8', '#FEF9C3', '#FEF08A', '#FDE047',
    '#FACC15', '#F59E0B', '#EAB308', '#D97706',
    '#CA8A04', '#B45309', '#A16207', '#92400E',
    '#854D0E', '#78350F', '#713F12', '#5C2D0C'
  ],
  // Green
  [
    '#F0FDF4', '#DCFCE7', '#BBF7D0', '#86EFAC',
    '#4ADE80', '#34D399', '#22C55E', '#10B981',
    '#16A34A', '#059669', '#15803D', '#047857',
    '#166534', '#065F46', '#14532D', '#064E3B'
  ],
  // Violet / Purple
  [
    '#FAF5FF', '#F3E8FF', '#E9D5FF', '#D8B4FE',
    '#C084FC', '#B06CF9', '#A855F7', '#9333EA',
    '#8B5CF6', '#7E22CE', '#7C3AED', '#6B21A8',
    '#6D28D9', '#581C87', '#5B21B6', '#4C1D95'
  ],
  // Orange
  [
    '#FFF7ED', '#FFEDD5', '#FED7AA', '#FDBA74',
    '#FB923C', '#F97316', '#EA580C', '#DD4E0A',
    '#C2410C', '#B43C0D', '#9A3412', '#8C2F10',
    '#7C2D12', '#6C260F', '#5C1E0B', '#4A1708'
  ]
];

window.HeroPixelGrid = class HeroPixelGrid {
  /**
   * @param {Object} options
   * @param {HTMLElement} options.container - Target grid container element
   * @param {number} [options.cellSize=10] - Square cell dimension in px
   * @param {number} [options.gap=0] - Gap between cells in px
   * @param {number} [options.maxTrailLength=MAX_TRAIL_LENGTH] - Maximum number of cells in active trail
   * @param {number} [options.inactivityDelay=1000] - Inactivity delay in ms before fading the trail
   */
  constructor({
    container,
    cellSize = 10,
    gap = 0,
    maxTrailLength = MAX_TRAIL_LENGTH,
    inactivityDelay = 400,
    excludeSelector = null
  }) {
    this.container = container;
    this.interactionTarget = container.parentElement || container;
    this.cellSize = cellSize;
    this.gap = gap;
    this.maxTrailLength = maxTrailLength;
    this.inactivityDelay = inactivityDelay;
    this.excludeSelector = excludeSelector;

    this.cols = 0;
    this.rows = 0;
    this.cells = [];
    this.trail = [];
    this.paletteIndex = -1;
    this.isInsideGrid = false;
    this.fadeTimeoutId = null;
    this.prevCoord = null;
    this.pendingMoveEvent = null;
    this.moveRafId = null;
    this.resizeRafId = null;
    this.isTouchOnly = this.#detectTouchOnly();

    this._onPointerMove = this.#handlePointerMove.bind(this);
    this._onPointerLeave = this.#handlePointerLeave.bind(this);

    this.#init();
  }

  #detectTouchOnly() {
    return (
      window.matchMedia('(hover: none)').matches &&
      window.matchMedia('(pointer: coarse)').matches
    );
  }

  #init() {
    this.container.classList.add('hero-pixel-grid');
    this.container.classList.remove('dot-grid-pattern');
    this.buildGrid();

    this.resizeObserver = new ResizeObserver(() => {
      if (this.resizeRafId !== null) {
        cancelAnimationFrame(this.resizeRafId);
      }
      this.resizeRafId = requestAnimationFrame(() => {
        this.resizeRafId = null;
        this.buildGrid();
      });
    });
    this.resizeObserver.observe(this.container);

    if (!this.isTouchOnly) {
      this.interactionTarget.addEventListener('pointermove', this._onPointerMove, { passive: true });
      this.interactionTarget.addEventListener('pointerleave', this._onPointerLeave, { passive: true });
    }
  }

  buildGrid() {
    const rect = this.container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const step = this.cellSize + this.gap;
    const cols = Math.max(1, Math.floor((rect.width + this.gap) / step));
    const rows = Math.max(1, Math.floor((rect.height + this.gap) / step));

    const exactCellSize = (rect.width - this.gap * (cols - 1)) / cols;

    if (cols === this.cols && rows === this.rows) {
      this.container.style.gridTemplateRows = `repeat(${rows}, ${exactCellSize.toFixed(2)}px)`;
      return;
    }

    this.#clearFadeTimer();
    this.trail = [];
    this.cols = cols;
    this.rows = rows;
    this.prevCoord = null;

    this.container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    this.container.style.gridTemplateRows = `repeat(${rows}, ${exactCellSize.toFixed(2)}px)`;
    this.container.style.gap = `${this.gap}px`;

    const total = cols * rows;
    const fragment = document.createDocumentFragment();
    this.cells = new Array(total);

    for (let i = 0; i < total; i++) {
      const cell = document.createElement('div');
      cell.className = 'hero-pixel-grid__cell';
      fragment.appendChild(cell);
      this.cells[i] = cell;
    }

    this.container.replaceChildren(fragment);
  }

  #getCoordFromClient(clientX, clientY) {
    const rect = this.container.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) {
      return null;
    }

    const exactCellSize = (rect.width - this.gap * (this.cols - 1)) / this.cols;
    const step = exactCellSize + this.gap;
    const col = Math.min(this.cols - 1, Math.max(0, Math.floor(x / step)));
    const row = Math.floor(y / step);

    if (row < 0 || row >= this.rows) {
      return null;
    }

    return { row, col };
  }

  #pushToTrail(row, col) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return;
    const index = row * this.cols + col;
    if (!this.cells[index]) return;

    const existingIdx = this.trail.findIndex((item) => item.index === index);
    if (existingIdx !== -1) {
      this.trail.splice(existingIdx, 1);
    }

    this.trail.unshift({
      index,
      row,
      col,
      timestamp: performance.now()
    });

    while (this.trail.length > this.maxTrailLength) {
      const removed = this.trail.pop();
      const removedCell = this.cells[removed.index];
      if (removedCell) {
        removedCell.classList.remove('is-active');
        removedCell.style.backgroundColor = '';
        delete removedCell.dataset.trailColor;
      }
    }
  }

  #renderTrail() {
    const activePalette = colorPalettes[Math.max(0, this.paletteIndex)];
    const maxScaleIdx = activePalette.length - 1;
    for (let pos = 0; pos < this.trail.length; pos++) {
      const { index } = this.trail[pos];
      const cell = this.cells[index];
      if (!cell) continue;

      const scaleIdx = Math.max(0, maxScaleIdx - pos);
      const color = activePalette[scaleIdx];

      if (cell.dataset.trailColor !== color) {
        cell.dataset.trailColor = color;
        cell.classList.add('is-active');
        cell.style.backgroundColor = color;
      }
    }
  }

  #fadeTrail() {
    this.fadeTimeoutId = null;
    for (let i = 0; i < this.trail.length; i++) {
      const { index } = this.trail[i];
      const cell = this.cells[index];
      if (cell) {
        cell.classList.remove('is-active');
        cell.style.backgroundColor = '';
        delete cell.dataset.trailColor;
      }
    }
    this.trail = [];
    this.prevCoord = null;
  }

  #scheduleTrailFade() {
    this.#clearFadeTimer();
    this.fadeTimeoutId = window.setTimeout(() => {
      this.#fadeTrail();
    }, this.inactivityDelay);
  }

  #clearFadeTimer() {
    if (this.fadeTimeoutId !== null) {
      clearTimeout(this.fadeTimeoutId);
      this.fadeTimeoutId = null;
    }
  }

  #processMovement(clientX, clientY) {
    const current = this.#getCoordFromClient(clientX, clientY);
    if (!current) {
      this.prevCoord = null;
      this.isInsideGrid = false;
      return;
    }

    if (!this.isInsideGrid) {
      this.isInsideGrid = true;
      this.paletteIndex = (this.paletteIndex + 1) % colorPalettes.length;
    }

    this.#clearFadeTimer();

    const previous = this.prevCoord || current;
    const dx = current.col - previous.col;
    const dy = current.row - previous.row;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));

    const visitedInStep = new Set();
    let trailUpdated = false;

    for (let i = 0; i <= steps; i++) {
      const row = steps === 0 ? current.row : Math.round(previous.row + (dy * i) / steps);
      const col = steps === 0 ? current.col : Math.round(previous.col + (dx * i) / steps);
      const index = row * this.cols + col;

      if (!visitedInStep.has(index)) {
        visitedInStep.add(index);
        this.#pushToTrail(row, col);
        trailUpdated = true;
      }
    }

    if (trailUpdated) {
      this.#renderTrail();
    }

    this.prevCoord = current;
    this.#scheduleTrailFade();
  }

  #handlePointerMove(event) {
    if (event.pointerType === 'touch') return;

    if (this.excludeSelector && event.target instanceof Element && event.target.closest(this.excludeSelector)) {
      this.pendingMoveEvent = null;
      this.prevCoord = null;
      this.isInsideGrid = false;
      if (this.trail.length > 0 && this.fadeTimeoutId === null) {
        this.#scheduleTrailFade();
      }
      return;
    }

    this.pendingMoveEvent = { clientX: event.clientX, clientY: event.clientY };
    if (this.moveRafId === null) {
      this.moveRafId = requestAnimationFrame(() => {
        this.moveRafId = null;
        if (this.pendingMoveEvent) {
          const { clientX, clientY } = this.pendingMoveEvent;
          this.pendingMoveEvent = null;
          this.#processMovement(clientX, clientY);
        }
      });
    }
  }

  #handlePointerLeave() {
    this.pendingMoveEvent = null;
    this.prevCoord = null;
    this.isInsideGrid = false;
    if (this.trail.length > 0 && this.fadeTimeoutId === null) {
      this.#scheduleTrailFade();
    }
  }

  destroy() {
    this.#clearFadeTimer();
    if (this.moveRafId !== null) {
      cancelAnimationFrame(this.moveRafId);
      this.moveRafId = null;
    }
    if (this.resizeRafId !== null) {
      cancelAnimationFrame(this.resizeRafId);
      this.resizeRafId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (!this.isTouchOnly) {
      this.interactionTarget.removeEventListener('pointermove', this._onPointerMove);
      this.interactionTarget.removeEventListener('pointerleave', this._onPointerLeave);
    }
    this.container.replaceChildren();
    this.cells = [];
    this.trail = [];
  }
};
