// 1. PASTE YOUR FIREBASE CONFIG HERE
const firebaseConfig = {
  apiKey: "AIzaSyBO_vBSXmplwDPqhK0bGERsiCnVYkVxPDM",
  databaseURL: "https://scav-5e589-default-rtdb.firebaseio.com/",
  authDomain: "scav-5e589.firebaseapp.com",
  projectId: "scav-5e589",
  storageBucket: "scav-5e589.appspot.com",
  messagingSenderId: "287139366648",
  appId: "1:287139366648:web:21e07b17347343167cdd0d"
};

let db, teamRef;
let firebaseStatus = "Connecting to Firebase...";

try {
  firebase.initializeApp(firebaseConfig);
  db = firebase.database();
  teamRef = db.ref('hunt/qrTest');
} catch (e) {
  firebaseStatus = "Firebase Config Error: " + e.message;
}

// Shared Game State
let currentStage = 0;
let teamScore = 0;

// QR Scanner Variables
let html5QrCode;
let scannerRunning = false;
let scanFeedback = "Tap button below to activate camera";
const EXPECTED_QR_TEXT = "SECRET_CLUE_1";

// Button bounds
let btnX, btnY, btnW = 220, btnH = 54;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
  btnX = width / 2;
  btnY = height * 0.36;

  // Verify html5-qrcode library loaded properly
  if (typeof Html5Qrcode !== "undefined") {
    html5QrCode = new Html5Qrcode("qr-reader");
  } else {
    scanFeedback = "Error: html5-qrcode.min.js did not load.";
  }

  // Listen to Firebase for real-time team updates
  if (teamRef) {
    teamRef.on('value', (snapshot) => {
      firebaseStatus = "Firebase Connected";
      const data = snapshot.val();
      if (data) {
        currentStage = data.stage || 0;
        teamScore = data.score || 0;
        if (currentStage !== 0 && scannerRunning) {
          stopScanner();
        }
      } else {
        teamRef.set({ stage: 0, score: 0 });
      }
    }, (error) => {
      firebaseStatus = "DB Error: " + error.message;
    });
  }
}

function draw() {
  background(20, 20, 26);

  // Top HUD
  fill(255, 102, 0);
  noStroke();
  textSize(18);
  text(`STAGE ${currentStage + 1}  |  TEAM SCORE: ${teamScore}`, width / 2, 40);

  // Small connection status indicator at bottom
  fill(130);
  textSize(12);
  text(firebaseStatus, width / 2, height - 25);

  if (currentStage === 0) {
    drawQrStage();
  } else {
    drawUnlockedStage();
  }
}

// --- STAGE 0: QR CODE SCANNER ---
function drawQrStage() {
  fill(255);
  textSize(22);
  text("SCAN THE HIDDEN QR CODE", width / 2, height * 0.16);

  fill(200);
  textSize(15);
  text(scanFeedback, width / 2, height * 0.24, width - 40);

  // Draw "START CAMERA" button if camera isn't active yet
  if (!scannerRunning) {
    rectMode(CENTER);
    fill(255, 102, 0);
    noStroke();
    rect(btnX, btnY, btnW, btnH, 12);

    fill(255);
    textSize(17);
    text("START CAMERA", btnX, btnY);
  }
}

// --- STAGE 1: UNLOCKED SCREEN ---
function drawUnlockedStage() {
  fill(100, 255, 150);
  textSize(26);
  text("QR CODE VERIFIED!", width / 2, height * 0.42);

  fill(255);
  textSize(16);
  text("All teammates synced to next stage.", width / 2, height * 0.50);

  fill(150);
  textSize(14);
  text("(Tap screen to reset QR test)", width / 2, height * 0.65);
}

// --- USER-TRIGGERED CAMERA START ---
function startScanner() {
  if (!html5QrCode || scannerRunning) return;

  const readerDiv = document.getElementById("qr-reader");
  readerDiv.style.display = "block";
  scanFeedback = "Requesting camera access...";
  scannerRunning = true;

  html5QrCode.start(
    { facingMode: "environment" },
    { fps: 10, qrbox: { width: 200, height: 200 } },
    onScanSuccess
  ).then(() => {
    scanFeedback = "Point camera at QR code";
  }).catch((err) => {
    scannerRunning = false;
    readerDiv.style.display = "none";
    scanFeedback = "Camera error: " + err;
  });
}

function onScanSuccess(decodedText) {
  if (decodedText.trim() === EXPECTED_QR_TEXT) {
    stopScanner();

    // 1. Advance locally right away so the player sees the success screen immediately
    currentStage = 1;
    teamScore += 100;

    // 2. Sync to Firebase for the rest of the team
    if (teamRef) {
      teamRef.update({
        stage: currentStage,
        score: teamScore
      }).catch((err) => {
        firebaseStatus = "Sync Error: " + err.message;
      });
    }
  } else {
    scanFeedback = `Scanned "${decodedText}" (Need: ${EXPECTED_QR_TEXT})`;
  }
}


function stopScanner() {
  if (scannerRunning && html5QrCode) {
    scannerRunning = false;
    html5QrCode.stop().then(() => {
      document.getElementById("qr-reader").style.display = "none";
    }).catch(() => {
      document.getElementById("qr-reader").style.display = "none";
    });
  }
}

// Handle both mobile taps and desktop clicks
function mousePressed() {
  if (currentStage === 0 && !scannerRunning) {
    if (abs(mouseX - btnX) < btnW / 2 && abs(mouseY - btnY) < btnH / 2) {
      startScanner();
    }
  } else if (currentStage === 1) {
    if (teamRef) {
      teamRef.set({ stage: 0, score: 0 });
    } else {
      currentStage = 0;
    }
  }
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  btnX = width / 2;
  btnY = height * 0.36;
}
