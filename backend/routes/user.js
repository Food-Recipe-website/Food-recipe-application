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

// Specific routes first
router.post("/signUp", userSignUp);
router.post("/login", userLogin);
router.post("/firebase-login", firebaseLogin);
router.post("/google-login", googleLogin);

router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);

// Dynamic route last
router.get("/user/:id", getUser);

module.exports = router;