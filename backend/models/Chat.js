const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true,
    enum: ['user', 'model']
  },
  text: {
    type: String,
    required: true
  },
  emotion: {
    type: String,
    enum: ['happy', 'sad', 'angry', 'neutral'],
    default: 'neutral'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Chat', chatSchema); 