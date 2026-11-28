export class TouchControls {
  constructor({ container, joystickBase, joystickKnob, onEat, onChase, onDive }) {
    this.container = container;
    this.joystickBase = joystickBase;
    this.joystickKnob = joystickKnob;
    this.onEat = onEat;
    this.onChase = onChase;
    this.onDive = onDive;

    this.enabled = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    this.joyTouchId = null;
    this.joyOrigin = { x: 0, y: 0 };
    this.maxRadius = 56;
    this.vector = { dx: 0, dy: 0, sprinting: false };

    this._bindEvents();
    this.syncVisibility();
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
    if (!this.enabled) {
      this._resetJoystick();
    }
    this.syncVisibility();
  }

  syncVisibility() {
    if (!this.container) return;
    this.container.classList.toggle('hidden', !this.enabled);
  }

  _resetJoystick() {
    this.joyTouchId = null;
    this.vector = { dx: 0, dy: 0, sprinting: false };
    if (this.joystickBase) this.joystickBase.classList.add('hidden');
    if (this.joystickKnob) this.joystickKnob.style.transform = 'translate(-50%, -50%)';
  }

  _bindEvents() {
    const stage = document.getElementById('game-container');
    if (!stage) return;

    stage.addEventListener(
      'touchstart',
      (e) => {
        if (!this.enabled) return;
        for (const t of e.changedTouches) {
          if (t.target.closest('.touch-btn') || t.target.closest('button') || t.target.closest('select')) {
            continue;
          }
          const rect = stage.getBoundingClientRect();
          const relX = t.clientX - rect.left;
          if (relX <= rect.width * 0.55 && this.joyTouchId === null) {
            this.joyTouchId = t.identifier;
            this.joyOrigin = { x: t.clientX, y: t.clientY };
            if (this.joystickBase) {
              this.joystickBase.style.left = `${relX}px`;
              this.joystickBase.style.top = `${t.clientY - rect.top}px`;
              this.joystickBase.classList.remove('hidden');
            }
          }
        }
      },
      { passive: true }
    );

    stage.addEventListener(
      'touchmove',
      (e) => {
        if (!this.enabled || this.joyTouchId === null) return;
        for (const t of e.changedTouches) {
          if (t.identifier === this.joyTouchId) {
            const rawDx = t.clientX - this.joyOrigin.x;
            const rawDy = t.clientY - this.joyOrigin.y;
            const dist = Math.hypot(rawDx, rawDy);
            const clamped = Math.min(this.maxRadius, dist);
            const angle = Math.atan2(rawDy, rawDx);

            const norm = dist > 6 ? clamped / this.maxRadius : 0;
            this.vector = {
              dx: norm > 0 ? Math.cos(angle) * norm : 0,
              dy: norm > 0 ? Math.sin(angle) * norm : 0,
              sprinting: dist > this.maxRadius * 0.92
            };

            if (this.joystickKnob) {
              const kx = Math.cos(angle) * clamped;
              const ky = Math.sin(angle) * clamped;
              this.joystickKnob.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;
            }
          }
        }
      },
      { passive: true }
    );

    const endTouch = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joyTouchId) {
          this._resetJoystick();
        }
      }
    };
    stage.addEventListener('touchend', endTouch, { passive: true });
    stage.addEventListener('touchcancel', endTouch, { passive: true });

    this.container?.querySelectorAll('.touch-btn').forEach((btn) => {
      btn.addEventListener(
        'touchstart',
        (e) => {
          e.preventDefault();
          const act = btn.dataset.touchAction;
          if (act === 'eat') this.onEat?.();
          else if (act === 'chase') this.onChase?.();
          else if (act === 'dive') this.onDive?.();
        },
        { passive: false }
      );
    });
  }
}
