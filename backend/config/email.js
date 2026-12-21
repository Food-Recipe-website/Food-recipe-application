// Import Nodemailer to send emails from the backend application.
const nodemailer = require("nodemailer");

// Create a function to configure and return an email transporter.
const createEmailTransporter = () => {

    // Read the SMTP username and password from environment variables.
    const {
        SMTP_USER,
        SMTP_PASS
    } = process.env;

    // Get the SMTP host and port, using Gmail and port 587 as default values.
    const host = process.env.SMTP_HOST || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT || 587);

    // Validate the SMTP port and check whether email credentials are available.
    // If any required configuration is missing or invalid, throw an error.
    if (
        !Number.isInteger(port) ||
        port < 1 ||
        port > 65535 ||
        !SMTP_USER ||
        !SMTP_PASS
    ) {
        // Create a configuration error with a specific error code.
        const error = new Error("SMTP_USER and SMTP_PASS must be configured");
        error.code = "EMAIL_NOT_CONFIGURED";
        throw error;
    }

    // Create and return the Nodemailer transporter using the SMTP settings.
    return nodemailer.createTransport({
        host,
        port,

        // Enable secure connection when using SMTP port 465.
        secure: port === 465,

        // Provide SMTP authentication credentials.
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS
        }
    });
};

// Export the transporter creation function for use in other backend files.
module.exports = { createEmailTransporter };
