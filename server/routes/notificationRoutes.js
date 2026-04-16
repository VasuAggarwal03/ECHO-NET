const express = require('express');
const { getMyNotifications, markAsRead, markAllAsRead, deleteNotification } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getMyNotifications);
router.put('/read-all', protect, markAllAsRead);
router.put('/read/:id', protect, markAsRead);
router.delete('/:id', protect, deleteNotification);

module.exports = router;
