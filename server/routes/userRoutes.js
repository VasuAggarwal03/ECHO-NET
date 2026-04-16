const express = require('express');
const { getAllUsers, getUserById, updateProfile, getAlumni, getStudents } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getAllUsers);
router.get('/role/alumni', protect, getAlumni);
router.get('/role/students', protect, getStudents);
router.get('/:id', protect, getUserById);
router.put('/:id', protect, updateProfile);

module.exports = router;
