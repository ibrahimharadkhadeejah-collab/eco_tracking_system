function canSendSms() {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_NUMBER
  );
}

async function sendSms({ to, body }) {
  if (!canSendSms()) {
    return {
      status: "skipped",
      provider: "twilio",
      reason: "Twilio configuration is incomplete.",
    };
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      To: to,
      From: process.env.TWILIO_FROM_NUMBER,
      Body: body,
    }),
  });

  const payload = await response.json();

  if (!response.ok) {
    const error = new Error(payload.message || "Twilio SMS send failed.");
    error.statusCode = 502;
    throw error;
  }

  return {
    status: "sent",
    provider: "twilio",
    externalId: payload.sid,
  };
}

module.exports = {
  sendSms,
};
