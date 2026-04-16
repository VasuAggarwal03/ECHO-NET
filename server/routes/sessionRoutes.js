const express = require('express');
const { createSession, getAllSessions, deleteSession } = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');
const { isAlumni } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/create', protect, isAlumni, createSession);
router.get('/', protect, getAllSessions);
router.delete('/:id', protect, deleteSession);

module.exports = router;
