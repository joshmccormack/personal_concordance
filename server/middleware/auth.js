const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Protect routes - require authentication
const protect = async (req, res, next) => {
  let token;
  
  // Check for token in headers
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];
      
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from the token using Prisma
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
          bio: true,
          profilePicture: true,
          createdAt: true,
          updatedAt: true,
          lastLogin: true,
          isActive: true,
          sharePassages: true,
          shareTopics: true,
          shareProfile: true,
          emailNotifications: true,
          passageSharedNotify: true,
          topicCopiedNotify: true
        }
      });
      
      if (!user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }
      
      // Update last login time
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() }
      });
      
      req.user = user;
      next();
    } catch (error) {
      console.error('Token verification error:', error);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }
  
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Check if user is admin (for future use)
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as an admin' });
  }
};

// Optional authentication - sets req.user if token is valid, but doesn't require it
const optionalAuth = async (req, res, next) => {
  // Check for token in headers
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      const token = req.headers.authorization.split(' ')[1];
      
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from the token using Prisma
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
          bio: true,
          profilePicture: true,
          createdAt: true,
          updatedAt: true,
          lastLogin: true,
          isActive: true,
          sharePassages: true,
          shareTopics: true,
          shareProfile: true,
          emailNotifications: true,
          passageSharedNotify: true,
          topicCopiedNotify: true
        }
      });
      
      if (user) {
        req.user = user;
      }
      
      next();
    } catch (error) {
      // Token invalid, but we don't fail - just continue without user
      next();
    }
  } else {
    // No token, continue without user
    next();
  }
};

// Check if user owns the resource
const authorize = (resourceType) => {
  return async (req, res, next) => {
    try {
      let resource;
      
      switch (resourceType) {
        case 'passage':
          resource = await prisma.passage.findUnique({
            where: { id: req.params.id }
          });
          break;
        case 'topic':
          resource = await prisma.topic.findUnique({
            where: { id: req.params.id }
          });
          break;
        default:
          return res.status(400).json({ message: 'Invalid resource type' });
      }
      
      if (!resource) {
        return res.status(404).json({ message: 'Resource not found' });
      }
      
      // Check if user is the owner
      if (String(resource.createdBy) !== String(req.user.id)) {
        return res.status(403).json({ message: 'Not authorized to access this resource' });
      }
      
      next();
    } catch (error) {
      console.error('Authorization error:', error);
      res.status(500).json({ message: 'Server error during authorization' });
    }
  };
};

module.exports = {
  protect,
  admin,
  authorize,
  optionalAuth
};