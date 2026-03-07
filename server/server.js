require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const path = require('path');
const { errorHandler } = require('./utils/errorHandler');

// Initialize Prisma Client
const prisma = new PrismaClient();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const passageRoutes = require('./routes/passages');
const topicRoutes = require('./routes/topics');
const searchRoutes = require('./routes/search');
const uploadRoutes = require('./routes/uploads');
const userTopicRoutes = require('./routes/userTopics');
const exportRoutes = require('./routes/exportRoutes');
const bibleApiRoutes = require('./routes/bibleApi');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the React app build directory if available, else serve public files
const buildPath = path.join(__dirname, '../client/build');
const publicPath = path.join(__dirname, '../client/public');
const fs = require('fs');
if (fs.existsSync(buildPath)) {
  app.use(express.static(buildPath));
} else if (fs.existsSync(publicPath)) {
  app.use(express.static(publicPath));
}

// Redirect test-login.html to /login
app.get('/test-login.html', (req, res) => {
  res.redirect('/login');
});

// Database connection test
const testConnection = async () => {
  try {
    await prisma.$connect();
    console.log('Connected to PostgreSQL via Prisma');
  } catch (err) {
    console.error('PostgreSQL connection error:', err.message);
    console.log('Running in degraded mode without database');
  }
};

testConnection();

// Make prisma available globally for controllers
global.prisma = prisma;

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/passages', passageRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/user-topics', userTopicRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/bible', bibleApiRoutes);

// Error handling middleware
app.use(errorHandler);

// Handle React routing, return all requests to React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
