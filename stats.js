const VIRTUAL_W = 390;
const VIRTUAL_H = 844;
let scaleFactor = 1;
let offsetX = 0;
let offsetY = 0;
let playWindowWidth = 360;
let playWindowHeight = 660;
let playWindowPadding = 10;

let playerScores = new Array();
let playerColors = new Array();
let players = new Array();
let defaultAvatar;

async function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);

  // Prevent scrolling and dragging when touching the canvas
  cnv.elt.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  cnv.elt.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  // Calculate responsive scaling to fit 390 x 844 inside windowWidth x windowHeight
  updateScale();

  // Load fallback avatar (p5.js v2.4.0 async/await)
  try {
    defaultAvatar = await loadImage('elements/Avatar2.svg');
  } catch (err) {
    console.warn('Could not load defaultAvatar:', err);
  }

  playerScores.push(30, 10, 120, 80, 40);
  playerColors.push(
    color(255, 0, 0),
    color(0, 255, 0),
    color(0, 0, 255),
    color(255, 150, 0),
    color(0, 150, 255)
  );

  fetchPlayersFromFirebase('0510');
  console.log("setup done");
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateScale();
}

function updateScale() {
  scaleFactor = min(windowWidth / VIRTUAL_W, windowHeight / VIRTUAL_H);
  offsetX = (windowWidth - VIRTUAL_W * scaleFactor) / 2;
  offsetY = (windowHeight - VIRTUAL_H * scaleFactor) / 2;
}

function draw() {
  background(20, 20, 26);

  // Apply responsive scaling so all coordinates use 390 x 844
  push();
  translate(offsetX, offsetY);
  scale(scaleFactor);

  // Center the 360px playWindowWidth inside the 390px virtual width
  let startX = (VIRTUAL_W - playWindowWidth) / 2;
  let count = playerScores.length;
  let w = playWindowWidth / count;

  for (let [index, s] of playerScores.entries()) {
    let barX = startX + w * index;
    let centerX = barX + w / 2;

    // 1. Draw the score bar
    fill(playerColors.at(index));
    noStroke();
    rectBottomLeft(barX, 700, w, 5 * s);

    // 2. Get the matching player data (with safe fallbacks)
    let player = players.at(index);
    let avatarToDraw = (player && player.img) ? player.img : defaultAvatar;
    let displayName = (player && player.username) ? player.username : `Player ${index + 1}`;

    // 3. Draw the player's avatar below the bar
    let avatarSize = 50;
    imageMode(CENTER);
    if (avatarToDraw) {
      image(avatarToDraw, centerX, 735, avatarSize, avatarSize);
    }

    // 4. Write the username below the avatar
    fill(255);
    textAlign(CENTER, TOP);
    textSize(12);
    text(displayName, barX + 2, 768, w - 4);
  }

  pop();
}

function rectBottomLeft(x, y, w, h) {
  rectMode(CORNER);
  rect(x, y - h, w, h);
}

function fetchPlayersFromFirebase(roomCode) {
  console.log("fetchPlayersFromFirebase");
  const playersRef = firebase.database().ref(`rooms/${roomCode}/players`);

  // Use async here so we can await loadImage() in p5.js v2.4.0
  playersRef.on('value', async (snapshot) => {
    const data = snapshot.val();
    if (!data) return;

    const entries = Object.values(data);

    players = await Promise.all(
      entries.map(async (playerData, index) => {
        // Preserve already-loaded image if Firebase updates mid-game
        let existingPlayer = players.at(index);
        let img = existingPlayer?.img || null;
        const avatarSource = playerData.avatar || playerData.photoURL;

        if (avatarSource && !img) {
          try {
            img = await loadImage(avatarSource);
          } catch (err) {
            console.warn('Avatar failed to load, using default:', err);
          }
        }

        return {
          username: playerData.username || `Player ${index + 1}`,
          score: playerData.score || 0,
          img: img
        };
      })
    );
  });
}
