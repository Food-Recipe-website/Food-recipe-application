const express = require("express");
const app = express();
const fs = require("fs");
const path = require("path");

require("dotenv").config();

// JWT Secret Diagnostic
console.log(
    "SECRET_KEY loaded:",
    Boolean(process.env.SECRET_KEY)
);

const connectDb = require("./config/connectionDb");
const cors = require("cors");

const PORT = process.env.PORT || 3000;

// Detect the image file format by checking its file signature.
const getImageContentType = (filePath) => {
    const file = fs.openSync(filePath, "r");
    const header = Buffer.alloc(12);

    try {
        fs.readSync(file, header, 0, header.length, 0);
    } finally {
        fs.closeSync(file);
    }

    if (
        header.subarray(0, 3).equals(
            Buffer.from([0xff, 0xd8, 0xff])
        )
    ) return "image/jpeg";

    if (
        header.subarray(0, 8).equals(
            Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        )
    ) return "image/png";

    if (
        header.toString("ascii", 0, 4) === "RIFF" &&
        header.toString("ascii", 8, 12) === "WEBP"
    ) return "image/webp";

    if (
        header.toString("ascii", 0, 3) === "GIF"
    ) return "image/gif";

    return null;
};

// Configure CORS to allow requests from the frontend application and specified origins.
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://food-recipe-application-1.onrender.com",
        "https://food-recipe-application-j2zt.onrender.com"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

// Enable middleware to parse incoming JSON request data.
app.use(express.json());

// Serve uploaded recipe images from the public/images directory with the correct content type.
app.use(
    "/images",
    express.static(
        path.join(__dirname, "public", "images"),
        {
            setHeaders: (res, filePath) => {
                const contentType = getImageContentType(filePath);

                if (contentType) {
                    res.setHeader("Content-Type", contentType);
                }
            }
        }
    )
);

app.use(express.static(path.join(__dirname, "public")));

// Display a welcome message when the backend home route is accessed.
app.get("/", (req, res) => {
    res.send("Food Recipe Backend is Running Successfully!");
});

// Check the backend status and verify whether the JWT secret is loaded.
app.get("/health", (req, res) => {
    res.status(200).json({
        message: "Backend is running",
        jwtSecretLoaded: Boolean(process.env.SECRET_KEY)
    });
});

// Register user authentication and recipe API routes.
app.use("/", require("./routes/user"));
app.use("/recipe", require("./routes/recipe"));

// Establish a connection with the MongoDB database.
connectDb();

// Start the Express server and listen for incoming requests.
app.listen(PORT, "0.0.0.0", () => {
    console.log(`App is listening on port ${PORT}`);
});
