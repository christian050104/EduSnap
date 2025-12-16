const { Notification } = require('../models');

exports.sendNotification = async ({
  senderId = null,
  receiverRole,
  receiverId = null,
  title,
  message,
  link = null,
}) => {
  try {
    const notif = await Notification.create({
      senderId,
      receiverRole,
      receiverId,
      title,
      message,
      link,
    });

    // TODO: nanti diintegrasikan ke socket.io (real-time push)
    console.log(`🔔 Notification sent: ${title} -> ${receiverRole}${receiverId ? ' #' + receiverId : ''}`);
    return notif;
  } catch (err) {
    console.error('❌ sendNotification error:', err);
  }
};
