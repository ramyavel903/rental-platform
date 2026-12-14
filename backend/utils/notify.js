// Lightweight in-app notification stub. In production this would push to
// email/SMS/FCM; here it logs and can be extended without touching callers.
const notify = (userId, message) => {
  console.log(`[NOTIFY -> user:${userId}] ${message}`);
};

module.exports = notify;
