const Notification = require('../models/Notification');
const User = require('../models/User');

let io = null;
const onlineUsers = new Map(); // maps userId -> socketId

const initSockets = (socketIoInstance) => {
  io = socketIoInstance;
  
  io.on('connection', (socket) => {
    // Register user socket mapping
    socket.on('register', (userId) => {
      if (userId) {
        onlineUsers.set(userId.toString(), socket.id);
      }
    });

    socket.on('disconnect', () => {
      // Find and remove socket mapping
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId);
          break;
        }
      }
    });
  });
};

/**
 * Send real-time notification to a specific user and save to database
 */
const sendNotification = async (userId, title, message, type = 'system') => {
  try {
    // 1. Save to Database
    const newNotif = new Notification({
      recipient: userId,
      title,
      message,
      type
    });
    await newNotif.save();

    // 2. Emit via socket if user is online
    if (io) {
      const socketId = onlineUsers.get(userId.toString());
      if (socketId) {
        io.to(socketId).emit('notification', {
          _id: newNotif._id,
          title,
          message,
          type,
          read: false,
          createdAt: newNotif.createdAt
        });
      }
    }
    return newNotif;
  } catch (err) {
    console.error('Error sending notification:', err);
  }
};

/**
 * Broadcast new food listings to nearby NGOs/Receivers
 */
const notifyNearbyReceivers = async (donation) => {
  try {
    const coordinates = donation.location.coordinates; // [lng, lat]
    
    // Find NGOs within 15km
    // Earth's radius in meters is ~6,371,000 meters. 15km is 15000 meters.
    const nearbyNGOs = await User.find({
      role: 'receiver',
      location: {
        $nearSphere: {
          $geometry: {
            type: 'Point',
            coordinates: coordinates
          },
          $maxDistance: 15000 // 15 km in meters
        }
      }
    });

    const title = 'New Food Donation Available!';
    const message = `"${donation.foodName}" (${donation.quantity}) is available nearby. Priority score: ${donation.aiAnalysis.priorityScore}/100.`;

    for (const ngo of nearbyNGOs) {
      await sendNotification(ngo._id, title, message, 'donation_available');
    }
  } catch (err) {
    console.error('Error notifying nearby NGOs:', err);
  }
};

module.exports = {
  initSockets,
  sendNotification,
  notifyNearbyReceivers
};
