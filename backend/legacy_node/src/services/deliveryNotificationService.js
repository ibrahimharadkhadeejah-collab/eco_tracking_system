const notificationRepository = require("../repositories/notificationRepository");
const { sendEmail } = require("./emailService");
const { sendSms } = require("./smsService");

async function safelySend(sendOperation) {
  try {
    return await sendOperation();
  } catch (error) {
    return {
      status: "failed",
      provider: "unknown",
      reason: error.message,
    };
  }
}

async function createAndDispatchNotification({ user, title, message, type }) {
  const notification = await notificationRepository.createNotification({
    userId: user.id,
    title,
    message,
    type,
  });

  const deliveries = [];

  if (user.email) {
    deliveries.push({
      channel: "email",
      recipient: user.email,
      result: await safelySend(() =>
        sendEmail({
          to: user.email,
          subject: title,
          text: message,
        })
      ),
    });
  }

  if (user.phone) {
    deliveries.push({
      channel: "sms",
      recipient: user.phone,
      result: await safelySend(() =>
        sendSms({
          to: user.phone,
          body: `${title}\n${message}`,
        })
      ),
    });
  }

  await Promise.all(
    deliveries.map((delivery) =>
      notificationRepository.logDelivery({
        notificationId: notification.id,
        channel: delivery.channel,
        provider: delivery.result.provider,
        recipient: delivery.recipient,
        status: delivery.result.status,
        externalId: delivery.result.externalId || null,
        errorMessage: delivery.result.reason || null,
      })
    )
  );

  return notification;
}

module.exports = {
  createAndDispatchNotification,
};
