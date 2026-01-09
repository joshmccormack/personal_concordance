const Notification = require('../models/Notification');
const User = require('../models/User');
const errorHandler = require('../utils/errorHandler');

// Create a new notification
const createNotification = async (req, res) => {
  try {
    const { userId, type, message, referenceId, referenceType } = req.body;
    
    const notification = new Notification({
      userId,
      type,
      message,
      referenceId,
      referenceType,
      createdBy: req.user.id
    });
    
    await notification.save();
    res.status(201).json(notification);
  } catch (error) {
    errorHandler.handleError(res, error);
  }
};

// Get user notifications
const getUserNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10, unreadOnly = false } = req.query;
    
    // Check if user is authorized to view these notifications
    if (req.user.id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const query = { userId };
    if (unreadOnly) {
      query.isRead = false;
    }
    
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('createdBy', 'username email');
    
    const total = await Notification.countDocuments(query);
    
    res.json({
      notifications,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    errorHandler.handleError(res, error);
  }
};

// Mark notification as read
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    
    // Check if user is authorized to mark this notification as read
    if (req.user.id !== notification.userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    notification.isRead = true;
    await notification.save();
    
    res.json(notification);
  } catch (error) {
    errorHandler.handleError(res, error);
  }
};

// Mark all notifications as read
const markAllAsRead = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Check if user is authorized to mark these notifications as read
    if (req.user.id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    await Notification.updateMany(
      { userId, isRead: false },
      { $set: { isRead: true } }
    );
    
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    errorHandler.handleError(res, error);
  }
};

// Delete a notification
const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    
    // Check if user is authorized to delete this notification
    if (req.user.id !== notification.userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    await notification.remove();
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    errorHandler.handleError(res, error);
  }
};

// Get unread notification count
const getNotificationCount = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Check if user is authorized to view this count
    if (req.user.id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const count = await Notification.countDocuments({
      userId,
      isRead: false
    });
    
    res.json({ count });
  } catch (error) {
    errorHandler.handleError(res, error);
  }
};

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getNotificationCount
};