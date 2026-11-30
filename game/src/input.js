// Saltwind Ledger — input: keyboard and mouse, nothing else.
// One clear job: remember which keys are down, which buttons were clicked,
// and translate clicks on the game's own buttons into actions.

const Input = {
  keys: {},
  pressed: {},
  mouseX: 0,
  mouseY: 0,
  clicked: false,
  clickedX: 0,
  clickedY: 0,
};

function initInput(canvas) {
  window.addEventListener('keydown', (e) => {
    if (!Input.keys[e.code]) Input.pressed[e.code] = true;
    Input.keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => { Input.keys[e.code] = false; });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    Input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    Input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    Input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    Input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
    Input.clicked = true;
    Input.clickedX = Input.mouseX;
    Input.clickedY = Input.mouseY;
  });
}

function keyDown(code) { return !!Input.keys[code]; }

// True once, on the frame the key went down.
function keyPressed(code) { return !!Input.pressed[code]; }

function endInputFrame() {
  Input.pressed = {};
  Input.clicked = false;
}

// True when the last click landed inside this rectangle.
function clickedIn(x, y, w, h) {
  return Input.clicked
    && Input.clickedX >= x && Input.clickedX <= x + w
    && Input.clickedY >= y && Input.clickedY <= y + h;
}

function hoverIn(x, y, w, h) {
  return Input.mouseX >= x && Input.mouseX <= x + w
    && Input.mouseY >= y && Input.mouseY <= y + h;
}
