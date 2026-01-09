const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const asyncHandler = require('express-async-handler');

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { username, email, password, name } = req.body;

  // Check if user already exists
  const userExists = await User.findOne({ $or: [{ email }, { username }] });
  
  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email or username');
  }

  // Create user
  const user = await User.create({
    username,
    email,
    password,
    name
  });

  if (user) {
    // Generate token
    const token = generateToken(user._id);
    
    // Send response with token
    res.status(201).json({
      _id: user._id,
      username: user.username,
      email: user.email,
      name: user.name,
      token
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { emailOrUsername, password } = req.body;

  // Check for user by email or username
  const user = await User.findOne({
    $or: [{ email: emailOrUsername }, { username: emailOrUsername }]
  }).select('+password');

  if (user && (await user.comparePassword(password))) {
    // Generate token
    const token = generateToken(user._id);
    
    // Send response with token
    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      name: user.name,
      token
    });
  } else {
    res.status(401);
    throw new Error('Invalid credentials');
  }
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  // In JWT, logout is typically handled client-side by removing the token
  res.json({ message: 'Logged out successfully' });
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getCurrentUser = asyncHandler(async (req, res) => {
  res.json(req.user);
});

module.exports = {
  register,
  login,
  logout,
  getCurrentUser
};