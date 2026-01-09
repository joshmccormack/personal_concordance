const jwt = require('jsonwebtoken');
const User = require('../models/User');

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
      
      // Get user from the token
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }
      
      // Update last login time
      req.user.lastLogin = Date.now();
      await req.user.save();
      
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

// Check if user owns the resource
const authorize = (resourceType) => {
  return async (req, res, next) => {
    try {
      let resource;
      
      switch (resourceType) {
        case 'passage':
          resource = await require('../models/Passage').findById(req.params.id);
          break;
        case 'topic':
          resource = await require('../models/Topic').findById(req.params.id);
          break;
        default:
          return res.status(400).json({ message: 'Invalid resource type' });
      }
      
      if (!resource) {
        return res.status(404).json({ message: 'Resource not found' });
      }
      
      // Check if user is the owner
      if (resource.createdBy.toString() !== req.user._id.toString()) {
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
  authorize
};