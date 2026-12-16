// firebase-init.js
const firebaseConfig = {
  apiKey: "AIzaSyBO_vBSXmplwDPqhK0bGERsiCnVYkVxPDM",
  databaseURL: "https://scav-5e589-default-rtdb.firebaseio.com/",
  authDomain: "scav-5e589.firebaseapp.com",
  projectId: "scav-5e589",
  storageBucket: "scav-5e589.appspot.com",
  messagingSenderId: "287139366648",
  appId: "1:287139366648:web:21e07b17347343167cdd0d"
};

// Initialize Firebase once
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Optional: create shorthand globals for your other scripts
const db = firebase.database();
const auth = firebase.auth();
