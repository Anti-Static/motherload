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
  cnv.elt.addEventListener('touchstart', (e) => e.preventDefault(), {
    passive: false
  });
  cnv.elt.addEventListener('touchmove', (e) => e.preventDefault(), {
    passive: false
  });

  // Calculate responsive scaling to fit 390 x 844 inside windowWidth x windowHeight
  updateScale();

  // Load fallback avatar (p5.js v2.4.0 async/await)
  try {
    let rawDefault = await loadImage('elements/Avatar2.svg');
    defaultAvatar = makeCircularAvatar(rawDefault);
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

  setupAdminLogin();


  console.log("setup done");
}

function setupAdminLogin() {
  const overlay = document.getElementById('admin-login-overlay');
  const form = document.getElementById('admin-login-form');
  const errorMsg = document.getElementById('admin-login-error');

  // 1. Handle form submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorMsg.style.display = 'none';

    const email = document.getElementById('admin-email').value.trim();
    const password = document.getElementById('admin-password').value;

    try {
      await firebase.auth().signInWithEmailAndPassword(email, password);
      // onAuthStateChanged below will automatically hide the overlay and load data
    } catch (err) {
      errorMsg.textContent = err.message;
      errorMsg.style.display = 'block';
    }
  });

  // 2. Listen for auth state (auto-hides overlay if you are already signed in on refresh)
  firebase.auth().onAuthStateChanged((user) => {
    if (user && !user.isAnonymous) {
      console.log("Admin authenticated:", user.email);
      overlay.style.display = 'none';
      fetchPlayersFromFirebase('0510');
    } else {
      overlay.style.display = 'flex';
    }
  });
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

    let avatarSize = 50;
    let avatarY = 735;

    imageMode(CENTER);
    if (avatarToDraw) {
      image(avatarToDraw, centerX, avatarY, avatarSize, avatarSize);
    }

    // Crisp colored ring border around the avatar
    noFill();
    stroke(playerColors.at(index));
    strokeWeight(2.5);
    circle(centerX, avatarY, avatarSize);
    noStroke();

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

async function fetchPlayersFromFirebase() {
  try {
    const user = firebase.auth().currentUser;
    console.log("1. Current user:", user ? {
      uid: user.uid,
      email: user.email,
      isAnon: user.isAnonymous
    } : "NONE");
    if (!user) return;

    // Force a fresh ID token (true) so stale tokens don't cause Permission denied
    const token = await user.getIdToken(true);
    const dbUrl = firebase.app().options.databaseURL.replace(/\/+$/, "");
    const url = `${dbUrl}/hunt/players.json?auth=${token}`;

    console.log("2. Requesting URL:", `${dbUrl}/hunt/players.json?auth=TOKEN_PRESENT_${!!token}`);

    const response = await fetch(url);
    const data = await response.json();

    console.log("3. Raw Firebase data:", data);

    if (!data || data.error) {
      console.error("Database returned error or empty data:", data);
      return;
    }

    const entries = Object.entries(data);
    players = await Promise.all(
      entries.map(async ([uid, playerData], index) => {
        let img = null;
        const avatarSource = playerData.avatar || playerData.photoURL || playerData.selfie;

        if (avatarSource) {
          try {
            let rawImg = await loadImage(avatarSource);
            img = makeCircularAvatar(rawImg);
            console.log(`4. Loaded circular avatar for ${playerData.username || playerData.name}`);
          } catch (err) {
            console.error("Avatar failed to load:", err);
          }
        }

        return {
          uid: uid,
          username: playerData.username || playerData.name || `Player ${index + 1}`,
          score: playerData.score || 0,
          img: img
        };
      })
    );

    console.log("5. All players ready!", players);
  } catch (err) {
    console.error("Fetch failed:", err);
  }
}


function makeCircularAvatar(sourceImg) {
  // Use the smaller dimension so rectangular selfies crop cleanly to a square first
  let size = min(sourceImg.width, sourceImg.height);
  let sx = (sourceImg.width - size) / 2;
  let sy = (sourceImg.height - size) / 2;

  // Copy a centered square from the source image
  let squareImg = sourceImg.get(sx, sy, size, size);

  // Create a circular alpha mask
  let maskGfx = createGraphics(size, size);
  maskGfx.pixelDensity(1);
  maskGfx.background(0, 0); // Transparent background
  maskGfx.fill(255);
  maskGfx.noStroke();
  maskGfx.circle(size / 2, size / 2, size);

  // Apply the circular mask
  squareImg.mask(maskGfx);
  maskGfx.remove(); // Free memory

  return squareImg;
}
