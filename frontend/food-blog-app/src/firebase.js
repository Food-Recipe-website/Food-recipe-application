
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAa24VeyQdm-48Sv5TQtsDUbSlCCvRIE1k",
  authDomain: "food-recipe-application-8376a.firebaseapp.com",
  projectId: "food-recipe-application-8376a",
  storageBucket: "food-recipe-application-8376a.firebasestorage.app",
  messagingSenderId: "26112218427",
  appId: "1:26112218427:web:ecf0feb4dca357a7ff531e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);

// Google Authentication Provider
export const googleProvider = new GoogleAuthProvider();
