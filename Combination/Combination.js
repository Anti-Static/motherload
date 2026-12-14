const VIRTUAL_W = 390;
const VIRTUAL_H = 844;
let scaleFactor = 1;
let offsetX = 0;
let offsetY = 0;
let digitCount = 4;
let digits = [];
let digitUpButtons = [];
let digitDownButtons = [];

let playWindowWidth = 360;
let playWindowHeight = 660;
let playWindowPadding = 10;
let buttonWindowWidth = 0;
let buttonCornerRad = 10;

let digitBoxHeight = 170;
let bw = 82;
let bh = 70;
let buttonGap = 5;
let buttonWindowPadding = 10;

let minDigit=0;
let maxDigit=20;


let cols = 40;
let rows = 50;
let cellSize;




let press = false;

function setup() {
  cellSize = 10; // Calculate size based on canvas width

  buttonWindowWidth = playWindowWidth-(buttonWindowPadding*2);
  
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
  bw = (buttonWindowWidth-(buttonGap*(digitCount-1)))/digitCount;
  //bw=90-((buttonGap/2)*5);
  for (let i=0; i<digitCount; i++) {
    digits[i] = minDigit;
    let bx = buttonWindowPadding+playWindowPadding+(bw*i)+((buttonGap)*(i));
    let by = 100;
    digitUpButtons.push(new pointButton(i, bx, by, bw, bh, 0));
    digitDownButtons.push(new pointButton(i, bx, bh+by+digitBoxHeight, bw, bh, 1));
  }
}


function draw() {
  background(20, 20, 26);

  // Apply responsive scaling so all coordinates use 390 x 844
  push();
  translate(offsetX, offsetY);
  scale(scaleFactor);
  
  //fill(0,255,0,30);
  //rect(playWindowPadding+buttonWindowPadding, 100, buttonWindowWidth, 400);

  //drawGrid();

  // --- DRAW YOUR MINI-GAME USING 390 x 844 COORDINATES ---
  noFill();
  stroke(255, 102, 0);
  rect(playWindowPadding, 90, playWindowWidth, playWindowHeight, 16); // Safe playable zone outline

  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(20);
  //text("Center of Virtual Stage", VIRTUAL_W / 2, VIRTUAL_H / 2);


  for (let b of digitUpButtons) {
    b.display();
    fill(100, 100);
    rect(b.x, b.y+bh, bw, digitBoxHeight, buttonCornerRad);
    fill(255);
    text(digits[b.id], b.x+(b.w/2), b.y+b.h+digitBoxHeight/2);
  }
  for (let b of digitDownButtons) {
    b.display();
    fill(255);
  }



  pop();
}

function drawGrid() {
  strokeWeight(.3);
  stroke(100);
  noFill();

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let x = i * cellSize;
      let y = j * cellSize;
      square(x, y, cellSize);
    }
  }
}

// Convert real screen taps leto 390 x 844 virtual coordinates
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
  for (let b of digitUpButtons) {
    if (b.isClicked()) {
      if (digits[b.id]<maxDigit) {
        digits[b.id]++;
      } else {
        digits[b.id] = minDigit;
      }
    }
  }
  for (let b of digitDownButtons) {
    if (b.isClicked()) {
      if (digits[b.id]>minDigit) {
        digits[b.id]--;
      } else {
        digits[b.id]=maxDigit;
      }
    }
  }
}

function mouseReleased() {
}


class pointButton {
  constructor(id, x, y, w, h, dir) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.dir = dir;
  }

  display() {
    // Check hover
    this.hovered = (mouseX > this.x && mouseX < this.x + this.w && mouseY > this.y && mouseY < this.y + this.h);

    fill(200, 100);
    rect(this.x, this.y, this.w, bh, buttonCornerRad);
  }

  isClicked() {
    return this.hovered && mousePressed;
  }
}
