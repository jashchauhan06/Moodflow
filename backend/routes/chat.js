const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');

// Get all chat messages for a specific user
router.get('/history/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const chats = await Chat.find({ userId }).sort({ timestamp: 1 });
    res.json(chats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a new chat message
router.post('/message', async (req, res) => {
  const chat = new Chat({
    userId: req.body.userId,
    role: req.body.role,
    text: req.body.text,
    emotion: req.body.emotion
  });

  try {
    const newChat = await chat.save();
    res.status(201).json(newChat);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Clear chat history for a specific user
router.delete('/clear/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    await Chat.deleteMany({ userId });
    res.json({ message: 'Chat history cleared' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 