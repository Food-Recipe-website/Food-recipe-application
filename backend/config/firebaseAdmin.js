const admin = require("firebase-admin");

// Read Firebase service account credentials from environment variables.
const serviceAccountBase64 =
    process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;

if (!serviceAccountBase64) {
    throw new Error("Firebase credentials missing");
}

// Decode the Base64 credentials into a service account object.
const serviceAccount = JSON.parse(
    Buffer.from(serviceAccountBase64, "base64").toString("utf8")
);

// Initialize Firebase Admin SDK only if it has not already been initialized.
if (!admin.getApps().length) {
    admin.initializeApp({
        credential: admin.cert(serviceAccount)
    });
}

// Export Firebase Admin for use throughout the backend application.
module.exports = admin;
