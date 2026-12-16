const VIRTUAL_W = 390;
const VIRTUAL_H = 844;
let scaleFactor = 1;
let offsetX = 0;
let offsetY = 0;
let playWindowWidth = 360;
let playWindowHeight = 660;
let playWindowPadding = 10;

let playerScores = [];
let playerColors = [];

function setup() {
  playerScores[0] = 30;
  playerScores[1] = 10;
  playerScores[2] = 120;
  playerScores[3] = 80;
  playerScores[4] = 40;

  playerColors[0] = color(255, 0, 0);
  playerColors[1] = color(0, 255, 0);
  playerColors[2] = color(0, 0, 255);
  playerColors[3] = color(255, 150, 0);
  playerColors[4] = color(0, 150, 255);

  let cnv = createCanvas(windowWidth, windowHeight);
  // Prevent scrolling and dragging when touching the canvas
  cnv.elt.addEventListener('touchstart', (e) => e.preventDefault(), {
  passive:
    false
  }
  );
  cnv.elt.addEventListener('touchmove', (e) => e.preventDefault(), {
  passive:
    false
  }
  );
}



function draw() {
  background(20, 20, 26);

  // Apply responsive scaling so all coordinates use 390 x 844
  push();
  translate(offsetX, offsetY);
  scale(scaleFactor);

  for (let [index, s] of playerScores.entries()) {
    fill(playerColors[index]);
    let w  = playWindowWidth/playerScores.length;
    rect(w*index, 20, w, 5*playerScores[index]);
  }

  pop();
}
