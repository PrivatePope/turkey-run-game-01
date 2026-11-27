// input.js — keyboard and mouse state, nothing else.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let mouseClicked = false;
  let mouseX = 0;
  let mouseY = 0;

  function keyName(e) {
    return e.code === 'Space' ? 'Jump' : e.code;
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(keyName(e));
    keys.add(keyName(e));
  });
  window.addEventListener('keyup', (e) => keys.delete(keyName(e)));
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouseY = ((e.clientY - rect.top) / rect.height) * canvas.height;
    mouseClicked = true;
  });

  return {
    isDown(name) { return keys.has(name); },
    wasPressed(name) { return pressed.has(name); },
    get mouseClicked() { return mouseClicked; },
    get mouseX() { return mouseX; },
    get mouseY() { return mouseY; },
    get left() { return keys.has('ArrowLeft') || keys.has('KeyA'); },
    get right() { return keys.has('ArrowRight') || keys.has('KeyD'); },
    get up() { return keys.has('ArrowUp') || keys.has('KeyW'); },
    get down() { return keys.has('ArrowDown') || keys.has('KeyS'); },
    get jump() { return keys.has('Jump') || keys.has('ArrowUp') || keys.has('KeyW'); },
    get sprint() { return keys.has('ShiftLeft') || keys.has('ShiftRight'); },
    get hide() { return keys.has('KeyH'); },
    endFrame() { pressed.clear(); mouseClicked = false; },
  };
}
