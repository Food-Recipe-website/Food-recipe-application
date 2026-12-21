const nodemailer = require("nodemailer");

// Configure Nodemailer to send emails through Gmail using environment credentials.
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Export the configured transporter for sending emails from other backend files.
module.exports = transporter;
