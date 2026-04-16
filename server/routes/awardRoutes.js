const express = require('express');
const { assignAward, getAllAwards, getAwardsByUser } = require('../controllers/awardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/assign', protect, assignAward);
router.get('/', protect, getAllAwards);
router.get('/user/:id', protect, getAwardsByUser);

module.exports = router;
