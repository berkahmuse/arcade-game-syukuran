// Keyboard + mouse + touch input for Genteng Panas. The world only ever
// sees the returned state: a horizontal axis (-1..1), a mouse x (or null),
// and edge-triggered action flags the main loop clears each frame.
export function createInput(canvas) {
  const keys = new Set();
  let mouseX = null;
  let launch = false;
  let restart = false;
  let mute = false;

  function keyDown(e) {
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space') launch = true;
    if (e.code === 'KeyR') restart = true;
    if (e.code === 'KeyM') mute = true;
  }
  function keyUp(e) {
    keys.delete(e.code);
  }
  function pointer(e) {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * 960;
  }
  function pointerDown(e) {
    pointer(e);
    launch = true;
  }

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('pointermove', pointer);
  canvas.addEventListener('pointerdown', pointerDown);

  return {
    // -1 (left) .. 1 (right); mouse overrides keys when it moved recently.
    axis() {
      let a = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) a -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) a += 1;
      return a;
    },
    mouseX: () => mouseX,
    clearMouse() {
      mouseX = null;
    },
    takeLaunch() {
      const v = launch;
      launch = false;
      return v;
    },
    takeRestart() {
      const v = restart;
      restart = false;
      return v;
    },
    takeMute() {
      const v = mute;
      mute = false;
      return v;
    },
  };
}
