const express = require('express');
const { createMeet, getAllMeets, registerForMeet, unregisterForMeet, deleteMeet } = require('../controllers/meetController');
const { protect } = require('../middleware/authMiddleware');
const { isAlumni } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/create', protect, isAlumni, createMeet);
router.get('/', protect, getAllMeets);
router.post('/register/:id', protect, registerForMeet);
router.delete('/unregister/:id', protect, unregisterForMeet);
router.delete('/:id', protect, deleteMeet);

module.exports = router;
