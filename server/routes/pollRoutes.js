const express = require('express');
const { createPoll, getAllPolls, votePoll, deletePoll } = require('../controllers/pollController');
const { protect } = require('../middleware/authMiddleware');
const { isStudent, isAlumni } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/create', protect, isStudent, createPoll);
router.get('/', protect, getAllPolls);
router.post('/vote/:id', protect, isAlumni, votePoll);
router.delete('/:id', protect, deletePoll);

module.exports = router;
