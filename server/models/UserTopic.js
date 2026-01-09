const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Topic = require('./Topic');

const UserTopic = sequelize.define('UserTopic', {
  userId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: User,
      key: 'id'
    }
  },
  topicId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: Topic,
      key: 'id'
    }
  },
  isShared: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'user_topics',
  timestamps: true
});

// Define associations
UserTopic.belongsTo(User, { foreignKey: 'userId' });
UserTopic.belongsTo(Topic, { foreignKey: 'topicId' });

module.exports = UserTopic;