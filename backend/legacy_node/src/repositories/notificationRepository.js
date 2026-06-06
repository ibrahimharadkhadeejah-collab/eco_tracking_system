const { query } = require("../config/db");

async function createNotification({ userId, title, message, type }) {
  const result = await query(
    `
      INSERT INTO notifications (user_id, title, message, type)
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `,
    [userId, title, message, type]
  );

  return result.rows[0];
}

async function logDelivery({
  notificationId,
  channel,
  provider,
  recipient,
  status,
  externalId = null,
  errorMessage = null,
}) {
  await query(
    `
      INSERT INTO notification_delivery_logs (
        notification_id,
        channel,
        provider,
        recipient,
        status,
        external_id,
        error_message
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `,
    [
      notificationId,
      channel,
      provider,
      recipient,
      status,
      externalId,
      errorMessage,
    ]
  );
}

module.exports = {
  createNotification,
  logDelivery,
};
