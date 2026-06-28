const express = require('express');
const router = express.Router();
const { sendMessage, getMessages, getChatConversations } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.post('/', protect, sendMessage);
router.get('/conversations', protect, getChatConversations);
router.get('/:contactId', protect, getMessages);

module.exports = router;
