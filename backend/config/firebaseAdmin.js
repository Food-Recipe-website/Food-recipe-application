
const admin = require("firebase-admin");

const serviceAccountBase64 =
    process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;

if (!serviceAccountBase64) {
    throw new Error("Firebase credentials missing");
}

const serviceAccount = JSON.parse(
    Buffer.from(serviceAccountBase64, "base64").toString("utf8")
);

if (!admin.getApps().length) {
    admin.initializeApp({
        credential: admin.cert(serviceAccount)
    });
}

module.exports = admin;
