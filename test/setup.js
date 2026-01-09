// Jest setup file
const { sequelize } = require('../server/models');

// Set up test database connection
beforeAll(async () => {
  // Use a test database or ensure we're using the right connection
  process.env.NODE_ENV = 'test';
  
  // Sync database for testing
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  // Close database connection
  await sequelize.close();
});

// Add any global test utilities here
global.expect = expect;