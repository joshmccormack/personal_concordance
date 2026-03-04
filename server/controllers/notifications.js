const { PrismaClient } = require('@prisma/client');
const errorHandler = require('../utils/errorHandler');

const prisma = new PrismaClient();

// Create a new notification
const createNotification = async (req, res) => {
  try {
    const { userId, type, message, referenceId, referenceType, title, senderId, link } = req.body;
    
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        message,
        title: title || 'New Notification',
        relatedEntityId: referenceId,
        relatedEntityType: referenceType,
        senderId,
        link
      }
    });
    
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
    
    const where = { userId };
    if (unreadOnly === 'true') {
      where.isRead = false;
    }
    
    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
      include: {
        sender: {
          select: { id: true, username: true, email: true }
        }
      }
    });
    
    const total = await prisma.notification.count({ where });
    
    res.json({
      notifications,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    errorHandler.handleError(res, error);
  }
};

// Mark notification as read
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notification = await prisma.notification.findUnique({
      where: { id }
    });
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    
    // Check if user is authorized to mark this notification as read
    if (req.user.id !== notification.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const updatedNotification = await prisma.notification.update({
      where: { id },
      data: { isRead: true }
    });
    
    res.json(updatedNotification);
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
    
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true }
    });
    
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    errorHandler.handleError(res, error);
  }
};

// Delete a notification
const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notification = await prisma.notification.findUnique({
      where: { id }
    });
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    
    // Check if user is authorized to delete this notification
    if (req.user.id !== notification.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    await prisma.notification.delete({
      where: { id }
    });
    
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
    
    const count = await prisma.notification.count({
      where: { userId, isRead: false }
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