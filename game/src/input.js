// input.js — keyboard + mouse for Turkey's Great Escape.
// One job: turn keys and clicks into one plain input object per frame.
// One key = one action (locked in desain-aturan.md): Left/Right or A/D dodge,
// Up/W/Space jump, Down/S slide (hold), H hide, Shift sprint, click buttons.
// Down NEVER dodges; there is no dodge-down. No game logic lives here.

export function createInput(canvas) {
  const keys = new Set();
  const input = {
    left: false,
    right: false,
    jump: false,
    jumpPressed: false,
    slide: false,
    hide: false,
    hidePressed: false,
    sprint: false,
    click: null,
    anyKey: false,
  };

  function readKeys() {
    input.left = keys.has('ArrowLeft') || keys.has('KeyA');
    input.right = keys.has('ArrowRight') || keys.has('KeyD');
    input.slide = keys.has('ArrowDown') || keys.has('KeyS');
    input.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
    input.jump = keys.has('ArrowUp') || keys.has('KeyW') || keys.has('Space');
    input.hide = keys.has('KeyH');
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!keys.has(event.code)) {
      if (event.code === 'ArrowUp' || event.code === 'KeyW' || event.code === 'Space') input.jumpPressed = true;
      if (event.code === 'KeyH') input.hidePressed = true;
    }
    keys.add(event.code);
    input.anyKey = true;
    readKeys();
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    readKeys();
  });
  window.addEventListener('blur', () => {
    keys.clear();
    readKeys();
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    input.click = {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  });
  return input;
}

/** Edge-triggered presses are consumed once per frame by main.js. */
export function consumePresses(input) {
  const pressed = { jump: input.jumpPressed, hide: input.hidePressed, click: input.click };
  input.jumpPressed = false;
  input.hidePressed = false;
  input.click = null;
  return pressed;
}
