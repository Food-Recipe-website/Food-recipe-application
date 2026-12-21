const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const admin = require("../config/firebaseAdmin");
const { getAuth } = require("firebase-admin/auth");
const { createHash, randomBytes } = require("crypto");
const { createEmailTransporter } = require("../config/email");

const firebaseAuth = getAuth(admin.getApp());

const passwordResetMessage =
    "If an account exists for that email, a password reset link has been sent.";


// Generate a JWT token for the authenticated user.
const generateToken = (user) => {
    if (!process.env.SECRET_KEY) {
        throw new Error("SECRET_KEY is missing");
    }

    return jwt.sign(
        { email: user.email, id: user._id },
        process.env.SECRET_KEY
    );
};


// Format user details before sending them to the frontend.
const formatUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email
});


// Handle user registration by validating details, creating accounts in Firebase and MongoDB, and generating a JWT.
const userSignUp = async (req, res) => {
    let firebaseUser;
    let newUser;

    try {
        const { name, email, password } = req.body;

        if (!name?.trim() || !email?.trim() || !password) {
            return res.status(400).json({
                message: "Full name, email and password are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                error: "Email is already registered"
            });
        }

        firebaseUser = await firebaseAuth.createUser({
            email: normalizedEmail,
            password,
            displayName: name.trim()
        });

        const hashPwd = await bcrypt.hash(password, 10);

        newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashPwd,
            firebaseUid: firebaseUser.uid
        });

        const token = generateToken(newUser);

        return res.status(200).json({
            token,
            user: formatUser(newUser)
        });

    } catch (error) {
        if (newUser) {
            try {
                await User.deleteOne({ _id: newUser._id });
            } catch (cleanupError) {
                console.error("Signup MongoDB rollback error:", cleanupError);
            }
        }

        if (firebaseUser) {
            try {
                await firebaseAuth.deleteUser(firebaseUser.uid);
            } catch (cleanupError) {
                console.error("Signup Firebase rollback error:", cleanupError);
            }
        }

        if (
            error.code === "auth/email-already-exists" ||
            error.code === 11000
        ) {
            return res.status(409).json({
                error: "Email is already registered"
            });
        }

        console.error("Signup error:", error);

        return res.status(500).json({
            message: "Signup failed"
        });
    }
};


// Authenticate users using their email and password.
const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (
            user &&
            user.password &&
            await bcrypt.compare(password, user.password)
        ) {
            const token = generateToken(user);

            return res.status(200).json({
                token,
                user: formatUser(user)
            });
        }

        return res.status(400).json({
            error: "Invalid credentials"
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Login failed"
        });
    }
};


// Authenticate users through Firebase email/password or Google login and synchronize their account with MongoDB.
const firebaseLogin = async (req, res) => {
    try {
        const { idToken, name } = req.body;

        if (!idToken) {
            return res.status(400).json({
                message: "Firebase ID token is required"
            });
        }

        const decodedToken = await firebaseAuth.verifyIdToken(idToken);

        if (!decodedToken.email) {
            return res.status(401).json({
                message: "Firebase account email is missing"
            });
        }

        const email = decodedToken.email.trim().toLowerCase();

        let user = await User.findOne({ email });

        if (!user) {
            user = await User.create({
                name: name?.trim() ||
                    decodedToken.name ||
                    email.split("@")[0],
                email,
                firebaseUid: decodedToken.uid
            });
        } else {
            let shouldSave = false;

            if (user.firebaseUid !== decodedToken.uid) {
                user.firebaseUid = decodedToken.uid;
                shouldSave = true;
            }

            if (!user.name && (name || decodedToken.name)) {
                user.name = name?.trim() || decodedToken.name;
                shouldSave = true;
            }

            if (shouldSave) {
                await user.save();
            }
        }

        const token = generateToken(user);

        return res.status(200).json({
            message: "Firebase authentication successful",
            token,
            user: formatUser(user)
        });

    } catch (error) {
        console.error("Firebase login error:", error);

        return res.status(401).json({
            message: "Firebase authentication failed"
        });
    }
};


// Use the Firebase login function for Google authentication.
const googleLogin = firebaseLogin;


// Handle forgot-password requests by generating a secure reset token and sending a password-reset email.
const requestPasswordReset = async (req, res) => {
    const email = typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            message: "Please enter a valid email address."
        });
    }

    try {
        const user = await User.findOne({
            email,
            password: { $exists: true, $nin: [null, ""] }
        });

        if (user) {
            const transporter = createEmailTransporter();

            const token = randomBytes(32).toString("hex");

            const tokenHash = createHash("sha256")
                .update(token)
                .digest("hex");

            const resetUrl = new URL(
                "/reset-password",
                process.env.FRONTEND_URL || "http://localhost:5173"
            );

            resetUrl.searchParams.set("token", token);

            user.resetPasswordToken = tokenHash;
            user.resetPasswordExpires =
                new Date(Date.now() + 30 * 60 * 1000);

            await user.save();

            await transporter.sendMail({
                from: process.env.SMTP_FROM || process.env.SMTP_USER,
                to: user.email,
                subject: "Reset your Food Recipe Application password",

                text: `
                    Use this link within 30 minutes to reset your password:
                    ${resetUrl.toString()}
                `,

                html: `
                    <div style="font-family:Arial,sans-serif;padding:20px;">
                        <h2>Password Reset Request</h2>

                        <p>Hello ${user.name || "User"},</p>

                        <p>
                            We received a request to reset your
                            Food Recipe Application password.
                        </p>

                        <p>Click below to create a new password:</p>

                        <a href="${resetUrl.toString()}"
                           style="
                                background-color:#198754;
                                color:white;
                                padding:12px 20px;
                                text-decoration:none;
                                border-radius:5px;
                                display:inline-block;
                           ">
                            Reset Password
                        </a>

                        <p>This link expires in 30 minutes.</p>

                        <p>
                            If you did not request this,
                            please ignore this email.
                        </p>

                        <p>Food Recipe Application Team</p>
                    </div>
                `
            });
        }

        return res.status(200).json({
            message: passwordResetMessage
        });

    } catch (error) {
        console.error("Password reset email error:", error);

        if (error.code === "EMAIL_NOT_CONFIGURED") {
            return res.status(503).json({
                message: "Password reset email is not configured on the server."
            });
        }

        return res.status(500).json({
            message: "We could not send a reset email. Please try again later."
        });
    }
};


// Reset the user's password in MongoDB and Firebase after verifying the secure reset token.
const resetPassword = async (req, res) => {
    const { token, password } = req.body ?? {};

    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
        return res.status(400).json({
            message: "This password reset link is invalid or expired."
        });
    }

    if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({
            message: "Use a password with at least 8 characters."
        });
    }

    try {
        const tokenHash = createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            resetPasswordToken: tokenHash,
            resetPasswordExpires: { $gt: new Date() }
        }).select("+resetPasswordToken +resetPasswordExpires");

        if (!user) {
            return res.status(400).json({
                message: "This password reset link is invalid or expired."
            });
        }

        // Update MongoDB password hash
        const passwordHash = await bcrypt.hash(password, 10);

        // Find or create corresponding Firebase account
        let firebaseUser;

        if (user.firebaseUid) {
            try {
                firebaseUser = await firebaseAuth.getUser(user.firebaseUid);
            } catch (error) {
                if (error.code !== "auth/user-not-found") {
                    throw error;
                }
            }
        }

        if (!firebaseUser) {
            try {
                firebaseUser = await firebaseAuth.getUserByEmail(user.email);
            } catch (error) {
                if (error.code !== "auth/user-not-found") {
                    throw error;
                }
            }
        }

        if (firebaseUser) {
            await firebaseAuth.updateUser(firebaseUser.uid, {
                password,
                displayName: user.name || undefined
            });

            user.firebaseUid = firebaseUser.uid;

        } else {
            firebaseUser = await firebaseAuth.createUser({
                email: user.email,
                password,
                displayName: user.name || undefined
            });

            user.firebaseUid = firebaseUser.uid;
        }

        // Save MongoDB password and clear reset token
        user.password = passwordHash;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        return res.status(200).json({
            message: "Password updated successfully."
        });

    } catch (error) {
        console.error("Password reset error:", error);

        if (error.code === "auth/email-already-exists") {
            return res.status(409).json({
                message: "An account with this email already exists in Firebase. Please try logging in."
            });
        }

        return res.status(500).json({
            message: "We could not reset your password. Please try again."
        });
    }
};


// Retrieve a user's email address using their user ID.
const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            email: user.email
        });

    } catch (error) {
        console.error("Get user error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// Export all authentication controller functions for use in backend routes.
module.exports = {
    userLogin,
    userSignUp,
    firebaseLogin,
    googleLogin,
    requestPasswordReset,
    resetPassword,
    getUser
};
