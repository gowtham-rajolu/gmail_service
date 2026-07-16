require("dotenv").config();

const express = require("express");
const nodemailer = require("nodemailer");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();

app.use(express.json());
app.use(helmet());

app.use(cors({
    origin: "*"
}));

app.use(rateLimit({
    windowMs: 60 * 1000,
    max: 20
}));

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
    }
});

app.post("/send-email", async (req, res) => {

    try {

        const { to, subject, text, html } = req.body;

        if (!to || !subject || (!text && !html)) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields"
            });
        }

        await transporter.sendMail({
            from: process.env.MAIL_USER,
            to,
            subject,
            text,
            html
        });

        res.json({
            success: true,
            message: "Email sent successfully"
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            message: "Failed to send email"
        });

    }

});

app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});