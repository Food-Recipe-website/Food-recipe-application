
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// Stores the Firebase project configuration details.
// These credentials connect the application to the Firebase project.
const firebaseConfig = {
  apiKey: "AIzaSyAa24VeyQdm-48Sv5TQtsDUbSlCCvRIE1k",
  authDomain: "food-recipe-application-8376a.firebaseapp.com",
  projectId: "food-recipe-application-8376a",
  storageBucket: "food-recipe-application-8376a.firebasestorage.app",
  messagingSenderId: "26112218427",
  appId: "1:26112218427:web:ecf0feb4dca357a7ff531e"
};

// Initializes the Firebase application using the project configuration.
const app = initializeApp(firebaseConfig);

// Initializes Firebase Authentication for managing user authentication.
export const auth = getAuth(app);

// Creates the Google Authentication Provider.
// Allows users to sign in using their Google accounts.
export const googleProvider = new GoogleAuthProvider();
