const nodemailer = require("nodemailer");

function canSendEmail() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_FROM
  );
}

async function sendEmail({ to, subject, text }) {
  if (!canSendEmail()) {
    return {
      status: "skipped",
      provider: "smtp",
      reason: "SMTP configuration is incomplete.",
    };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const result = await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject,
    text,
  });

  return {
    status: "sent",
    provider: "smtp",
    externalId: result.messageId,
  };
}

module.exports = {
  sendEmail,
};
