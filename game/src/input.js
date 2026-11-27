// Keyboard, mouse and touch input. The game reads it once per frame: the
// held direction for sliding, and one-shot actions (jump, confirm, pause,
// mute) taken and cleared by the loop.

export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;

export function createInput(canvas) {
  let actions = 0;
  let sliding = false;

  function pressJump() {
    actions |= ACTION_JUMP | ACTION_CONFIRM;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') {
      event.preventDefault();
      pressJump();
    } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
      event.preventDefault();
      sliding = true;
    } else if (key === 'Enter') {
      actions |= ACTION_CONFIRM;
    } else if (key === 'p' || key === 'P' || key === 'Escape') {
      actions |= ACTION_PAUSE;
    } else if (key === 'm' || key === 'M') {
      actions |= ACTION_MUTE;
    }
  }

  function onKeyUp(event) {
    const key = event.key;
    if (key === 'ArrowDown' || key === 's' || key === 'S') sliding = false;
  }

  function onPointerDown(event) {
    event.preventDefault();
    pressJump();
  }

  function onPointerUp() {
    sliding = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  // A long press on touch slides: pointerdown jumps, holding the pointer
  // after 250 ms without release switches to a slide until release.
  let holdTimer = 0;
  canvas.addEventListener('pointerdown', () => {
    holdTimer = window.setTimeout(() => {
      sliding = true;
    }, 250);
  });
  window.addEventListener('pointerup', () => window.clearTimeout(holdTimer));

  return {
    isSliding() {
      return sliding;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
