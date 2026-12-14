const VIRTUAL_W = 390;
const VIRTUAL_H = 844;
let scaleFactor = 1;
let offsetX = 0;
let offsetY = 0;

let press = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  calculateScale();
}

function draw() {
  background(20, 20, 26);

  // Apply responsive scaling so all coordinates use 390 x 844
  push();
  translate(offsetX, offsetY);
  scale(scaleFactor);

  // --- DRAW YOUR MINI-GAME USING 390 x 844 COORDINATES ---
  noFill();
  stroke(255, 102, 0);
  rect(15, 90, 360, 660, 16); // Safe playable zone outline

  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(20);
  text("Center of Virtual Stage", VIRTUAL_W / 2, VIRTUAL_H / 2);
  if (press) {
    fill(255);
    circle(getVirtualTouch().x, getVirtualTouch().y, 100);
  }

  pop();
}

// Convert real screen taps into 390 x 844 virtual coordinates
function getVirtualTouch() {
  return {
  x:
    (mouseX - offsetX) / scaleFactor,
    y:
    (mouseY - offsetY) / scaleFactor
  };
}

function calculateScale() {
  scaleFactor = min(width / VIRTUAL_W, height / VIRTUAL_H);
  offsetX = (width - VIRTUAL_W * scaleFactor) / 2;
  offsetY = (height - VIRTUAL_H * scaleFactor) / 2;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  calculateScale();
}

function mousePressed() {
  press=true;
}
function mouseReleased() {
  press=false;
}
