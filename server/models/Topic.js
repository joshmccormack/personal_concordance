const mongoose = require('mongoose');

const TopicSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a topic name'],
    trim: true,
    maxlength: [100, 'Topic name cannot be more than 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  parentTopic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic'
  },
  color: {
    type: String,
    default: '#4285F4'
  },
  icon: {
    type: String,
    default: 'tag'
  },
  passages: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Passage'
  }],
  sharedWith: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  attribution: {
    originalUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    copiedFrom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    attributionNotes: String,
    copiedAt: Date
  }
});

// Update updatedAt before saving
TopicSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for better search performance
TopicSchema.index({ name: 1 });
TopicSchema.index({ name: 'text', description: 'text' });
TopicSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Topic', TopicSchema);