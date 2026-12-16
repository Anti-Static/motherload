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

let players = [];
let defaultAvatar;

function setup() {
  console.log("setup ran");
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

  fetchPlayersFromFirebase('0510');
  console.log("room code sent");
}



function draw() {
  background(20, 20, 26);

  // Apply responsive scaling so all coordinates use 390 x 844
  push();
  translate(offsetX, offsetY);
  scale(scaleFactor);

  let count = playerScores.length;
  let w = playWindowWidth / count;

  for (let [index, s] of playerScores.entries()) {
    let barX = w * index;
    let centerX = barX + w / 2;
    // 1. Draw the score bar
    fill(playerColors[index]);
    noStroke();
    rectBottomLeft(barX, 700, w, 5 * s);

    // 2. Get the matching player data (with safe fallbacks)
    let player = players[index];
    //console.log(player);
    let avatarToDraw = (player && player.img) ? player.img : defaultAvatar;
    let displayName = (player && player.username) ? player.username : `Player ${index + 1}`;

    // 3. Draw the player's avatar below the bar (y = 710 to 760)
    let avatarSize = 50; // Fits nicely inside a 5-player column on a 390px wide screen
    imageMode(CENTER);
    if (avatarToDraw) {
      image(avatarToDraw, centerX, 735, avatarSize, avatarSize);
    }

    // 4. Write the username below the avatar (y = 775)
    fill(255);
    textAlign(CENTER, TOP);
    textSize(12);
    // Optional: constrain text width to 'w - 4' so long usernames wrap instead of overlapping
    text(displayName, barX + 2, 768, w - 4);
  }

  pop();
}

function rectBottomLeft(x, y, w, h) {
  rectMode(CORNER);
  rect(x, y - h, w, h);
}


window.setup = async function() {
  console.log("loading images");
  createCanvas(390, 844);
  defaultAvatar = await loadImage('../elements/Avatar2.svg');
  fetchPlayersFromFirebase('YOUR_ROOM_CODE');
};

function fetchPlayersFromFirebase(roomCode) {
  console.log("fetchPlayersFromFirebase");
  // Adjust this path to match your exact Firebase Realtime Database structure
  const playersRef = firebase.database().ref(`rooms/${roomCode}/players`);

  playersRef.on('value', (snapshot) => {
    const data = snapshot.val();
    if (!data) return;

    // Convert the Firebase object into an array matching your bar order
    const entries = Object.values(data);

    players = entries.map((playerData, index) => {
      // Preserve an already-loaded image if Firebase updates scores mid-game
      const existingImg = players[index]?.img || null;
      const avatarSource = playerData.avatar || playerData.photoURL;

      const playerObj = {
        username: playerData.username || `Player ${index + 1}`,
        score: playerData.score || 0,
        img: existingImg
      };

      // Load the avatar image once if we haven't loaded it yet
      if (avatarSource && !playerObj.img) {
        loadImage(
          avatarSource,
          (loadedImg) => {
            playerObj.img = loadedImg;
          },
          (err) => {
            console.warn('Avatar failed to load, using default:', err);
          }
        );
      }

      return playerObj;
    });
  });
}
