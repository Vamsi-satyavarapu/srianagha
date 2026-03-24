// ==========================================
// FIREBASE CONFIGURATION
// ==========================================
// TODO: Replace these placeholder values with your actual Firebase project settings!
// 1. Go to console.firebase.google.com
// 2. Create a Project and Add a "Web App"
// 3. Copy the firebaseConfig object they give you and paste it here:

const firebaseConfig = {
    apiKey: "AIzaSyAbC3fXPkQUlZ8G_ob4O6TPOr7-8gXNNRU",
    authDomain: "sri-anagha-f8e75.firebaseapp.com",
    projectId: "sri-anagha-f8e75",
    storageBucket: "sri-anagha-f8e75.firebasestorage.app",
    messagingSenderId: "872921118688",
    appId: "1:872921118688:web:6f03984ae1c9e0bbb95d85",
    measurementId: "G-Q6SB7L8VTT"
};

// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// Initialize Firestore (Database)
const db = firebase.firestore();
