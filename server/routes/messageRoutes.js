const express = require('express');
const { sendMessage, getConversation, markAsRead, getConversationsList } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/send', protect, sendMessage);
router.get('/conversations', protect, getConversationsList);
router.get('/:userId', protect, getConversation);
router.put('/read/:userId', protect, markAsRead);

module.exports = router;
