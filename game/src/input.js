// Keyboard and mouse input. The game reads a plain snapshot each frame:
// a move direction (-1, 0, 1), whether dash is held, and one-shot presses.

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let mouseX = null;
  let mouseDown = false;

  window.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(event.code)) {
      event.preventDefault();
    }
    if (!held.has(event.code)) pressed.add(event.code);
    held.add(event.code);
  });
  window.addEventListener("keyup", (event) => held.delete(event.code));
  window.addEventListener("blur", () => held.clear());

  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
  });
  canvas.addEventListener("mousedown", () => {
    mouseDown = true;
    pressed.add("Mouse");
  });
  window.addEventListener("mouseup", () => {
    mouseDown = false;
  });
  canvas.addEventListener("mouseleave", () => {
    mouseX = null;
  });

  return {
    snapshot() {
      let move = 0;
      if (held.has("ArrowLeft") || held.has("KeyA")) move -= 1;
      if (held.has("ArrowRight") || held.has("KeyD")) move += 1;
      const dash = held.has("ShiftLeft") || held.has("ShiftRight") || held.has("Space");
      return { move, dash, mouseX, mouseDown };
    },
    wasPressed(code) {
      return pressed.has(code);
    },
    endFrame() {
      pressed.clear();
    },
  };
}
