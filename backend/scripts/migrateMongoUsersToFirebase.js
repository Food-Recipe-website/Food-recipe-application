require("dotenv").config({
    path: require("path").join(__dirname, "..", ".env")
});

const mongoose = require("mongoose");
const User = require("../models/user");
const admin = require("../config/firebaseAdmin");
const { getAuth } = require("firebase-admin/auth");

const BATCH_SIZE = 1000;
const shouldApply = process.argv.includes("--apply");
const hasBcryptHash = (password) =>
    typeof password === "string" && /^\$2[aby]\$\d\d\$/.test(password);

const listFirebaseUsers = async (auth) => {
    const usersByEmail = new Map();
    let pageToken;

    do {
        const page = await auth.listUsers(BATCH_SIZE, pageToken);

        for (const firebaseUser of page.users) {
            if (firebaseUser.email) {
                usersByEmail.set(firebaseUser.email.toLowerCase(), firebaseUser);
            }
        }

        pageToken = page.pageToken;
    } while (pageToken);

    return usersByEmail;
};

const saveFirebaseUids = async (users) => {
    if (!users.length) return;

    await User.bulkWrite(users.map(({ mongoUser, firebaseUid }) => ({
        updateOne: {
            filter: { _id: mongoUser._id },
            update: { $set: { firebaseUid } }
        }
    })));
};

const main = async () => {
    if (!process.env.CONNECTION_STRING) {
        throw new Error("CONNECTION_STRING is missing");
    }

    await mongoose.connect(process.env.CONNECTION_STRING);
    const auth = getAuth(admin.getApp());
    const mongoUsers = await User.find({});
    const firebaseUsers = await listFirebaseUsers(auth);
    const toImport = [];
    const toLink = [];
    let alreadyLinked = 0;
    let missingPassword = 0;
    let invalidPasswordHash = 0;
    let conflicts = 0;

    for (const mongoUser of mongoUsers) {
        const email = mongoUser.email?.trim().toLowerCase();
        if (!email) {
            conflicts += 1;
            continue;
        }

        const existingFirebaseUser = firebaseUsers.get(email);

        if (existingFirebaseUser) {
            if (mongoUser.firebaseUid === existingFirebaseUser.uid) {
                alreadyLinked += 1;
            } else if (
                !mongoUser.firebaseUid &&
                existingFirebaseUser.emailVerified
            ) {
                toLink.push({
                    mongoUser,
                    firebaseUid: existingFirebaseUser.uid
                });
            } else {
                conflicts += 1;
            }

            continue;
        }

        if (!mongoUser.password) {
            missingPassword += 1;
            continue;
        }

        if (!hasBcryptHash(mongoUser.password)) {
            invalidPasswordHash += 1;
            continue;
        }

        toImport.push({
            mongoUser,
            firebaseUid: mongoUser.firebaseUid || mongoUser._id.toString()
        });
    }

    console.log(JSON.stringify({
        mode: shouldApply ? "apply" : "dry-run",
        mongoUsers: mongoUsers.length,
        importCandidates: toImport.length,
        verifiedFirebaseAccountsToLink: toLink.length,
        alreadyLinked,
        missingPassword,
        invalidPasswordHash,
        conflicts
    }, null, 2));

    if (!shouldApply) {
        console.log("No changes made. Rerun with -- --apply to import and link accounts.");
        return;
    }

    await saveFirebaseUids(toLink);
    let imported = 0;
    let importFailures = 0;

    for (let offset = 0; offset < toImport.length; offset += BATCH_SIZE) {
        const batch = toImport.slice(offset, offset + BATCH_SIZE);
        const records = batch.map(({ mongoUser, firebaseUid }) => ({
            uid: firebaseUid,
            email: mongoUser.email.trim().toLowerCase(),
            displayName: mongoUser.name || undefined,
            emailVerified: false,
            passwordHash: Buffer.from(mongoUser.password, "utf8")
        }));
        const result = await auth.importUsers(records, {
            hash: { algorithm: "BCRYPT" }
        });
        const failedIndexes = new Set(
            result.errors.map((item) => item.index)
        );
        const successfulUsers = batch.filter(
            (_, index) => !failedIndexes.has(index)
        );

        await saveFirebaseUids(successfulUsers);
        imported += successfulUsers.length;
        importFailures += failedIndexes.size;

        for (const item of result.errors) {
            console.error(
                `Firebase import failed for batch item ${offset + item.index}: ${item.error.code}`
            );
        }
    }

    console.log(JSON.stringify({
        imported,
        linked: toLink.length,
        importFailures
    }, null, 2));

    if (importFailures || conflicts || invalidPasswordHash) {
        process.exitCode = 1;
    }
};

main()
    .catch((error) => {
        console.error(
            "MongoDB to Firebase migration failed:",
            error.code || error.message
        );
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
