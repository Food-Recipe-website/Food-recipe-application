const express = require("express");
const router = express.Router();

const {
    userLogin,
    userSignUp,
    getUser,
    firebaseLogin,
    googleLogin,
    requestPasswordReset,
    resetPassword
} = require("../controller/user");

// Define API routes for user registration and different login methods.
router.post("/signUp", userSignUp);
router.post("/login", userLogin);
router.post("/firebase-login", firebaseLogin);
router.post("/google-login", googleLogin);

// Define routes for requesting a password reset email and updating the password.
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);

// Fetch user details using the user's unique ID.
router.get("/user/:id", getUser);

module.exports = router;
