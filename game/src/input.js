// Keyboard + mouse input for The Great Gobble Escape.
// Keys are read every frame; clicks set a move target (top-down phases) or
// jump/duck (sprint phase) and confirm on menus. No input is ever sent anywhere.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_DECOY = 4;
export const ACTION_JUMP = 8;
export const ACTION_DUCK = 16;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let moveTarget = null;
  let pointerDown = false;
  let pointerX = 0;
  let pointerY = 0;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  function onKeyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(event.key.toLowerCase());
    if (event.key === ' ' || event.key === 'Enter') actions |= ACTION_CONFIRM;
    if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') actions |= ACTION_PAUSE;
    if (event.key === 'c' || event.key === 'C') actions |= ACTION_DECOY;
    if (event.key === ' ' || event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
      actions |= ACTION_JUMP;
    }
  }

  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  function onPointerDown(event) {
    const point = canvasPoint(event);
    pointerDown = true;
    pointerX = point.x;
    pointerY = point.y;
    moveTarget = point;
    actions |= ACTION_CONFIRM | ACTION_JUMP;
  }

  function onPointerMove(event) {
    if (!pointerDown) return;
    const point = canvasPoint(event);
    pointerX = point.x;
    pointerY = point.y;
    moveTarget = point;
  }

  function onPointerUp() {
    pointerDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  function direction() {
    let x = 0;
    let y = 0;
    if (keys.has('a') || keys.has('arrowleft')) x -= 1;
    if (keys.has('d') || keys.has('arrowright')) x += 1;
    if (keys.has('w') || keys.has('arrowup')) y -= 1;
    if (keys.has('s') || keys.has('arrowdown')) y += 1;
    if (x === 0 && y === 0 && moveTarget) {
      // Click-to-move: steer toward the last clicked point until close.
      return { x: 0, y: 0, target: moveTarget };
    }
    if (x !== 0 || y !== 0) moveTarget = null;
    const length = Math.hypot(x, y) || 1;
    return { x: x / length, y: y / length, target: null };
  }

  return {
    direction,
    sprinting() {
      return keys.has('shift');
    },
    ducking() {
      return keys.has('s') || keys.has('arrowdown');
    },
    takeActions(mask) {
      // Take only the masked bits, leaving the rest for the next reader:
      // the menu handler takes confirm/pause while the world takes jump/decoy.
      const wanted = mask === undefined ? 0xffffffff : mask;
      const taken = actions & wanted;
      actions &= ~wanted;
      return taken;
    },
    clearTarget() {
      moveTarget = null;
    },
    pointer() {
      return { down: pointerDown, x: pointerX, y: pointerY };
    },
  };
}
