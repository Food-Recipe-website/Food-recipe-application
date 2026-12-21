const nodemailer = require("nodemailer");

const createEmailTransporter = () => {
    const {
        SMTP_USER,
        SMTP_PASS
    } = process.env;
    const host = process.env.SMTP_HOST || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT || 587);

    if (
        !Number.isInteger(port) ||
        port < 1 ||
        port > 65535 ||
        !SMTP_USER ||
        !SMTP_PASS
    ) {
        const error = new Error("SMTP_USER and SMTP_PASS must be configured");
        error.code = "EMAIL_NOT_CONFIGURED";
        throw error;
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS
        }
    });
};

module.exports = { createEmailTransporter };
