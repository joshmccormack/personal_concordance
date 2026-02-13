const mongoose = require('mongoose');

const UserTopicSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  topic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    required: true
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  isShared: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for better query performance
UserTopicSchema.index({ user: 1, topic: 1 }, { unique: true });
UserTopicSchema.index({ topic: 1 });
UserTopicSchema.index({ user: 1 });

// Update the updatedAt field before saving
UserTopicSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('UserTopic', UserTopicSchema);