// Firebase configuration with additional services
const firebaseConfig = {
  apiKey: "AIzaSyBoxXsgNWUKfPclY1tl4rldxQQ8pPSNInQ",
  authDomain: "campuspulse-buildwithg.firebaseapp.com",
  projectId: "campuspulse-buildwithg",
  storageBucket: "campuspulse-buildwithg.appspot.com",
  messagingSenderId: "485747994388",
  appId: "1:485747994388:web:ea68d0a28c73d74da05c01"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize services
const db = firebase.firestore();
const auth = firebase.auth();
const storage = firebase.storage();

// Authentication state observer
auth.onAuthStateChanged((user) => {
  if (user) {
    console.log('User signed in:', user.email);
    updateUIForUser(user);
  } else {
    console.log('No user signed in');
    // Optional: Redirect to login if needed
  }
});

// User management functions
function signUp(email, password) {
  return auth.createUserWithEmailAndPassword(email, password);
}

function signIn(email, password) {
  return auth.signInWithEmailAndPassword(email, password);
}

function signOut() {
  return auth.signOut();
}

function updateUIForUser(user) {
  const userElements = document.querySelectorAll('.user-profile span');
  userElements.forEach(el => {
    el.textContent = user.displayName || user.email || 'Student User';
  });
}
