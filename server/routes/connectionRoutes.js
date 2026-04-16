const express = require('express');
const { sendRequest, respondRequest, getMyConnections, getPendingRequests, getSentRequests } = require('../controllers/connectionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/request', protect, sendRequest);
router.put('/respond/:id', protect, respondRequest);
router.get('/my-connections', protect, getMyConnections);
router.get('/pending', protect, getPendingRequests);
router.get('/sent', protect, getSentRequests);

module.exports = router;
