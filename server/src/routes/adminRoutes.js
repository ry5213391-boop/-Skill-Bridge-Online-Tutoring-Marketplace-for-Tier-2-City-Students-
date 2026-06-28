const express = require('express');
const router = express.Router();
const { getAdminStats, getPendingTutors, approveTutor, rejectTutor, getAllUsers, toggleUserStatus, getAllBookings } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.get('/stats', protect, authorize('admin'), getAdminStats);
router.get('/tutors/pending', protect, authorize('admin'), getPendingTutors);
router.put('/tutors/approve/:id', protect, authorize('admin'), approveTutor);
router.put('/tutors/reject/:id', protect, authorize('admin'), rejectTutor);
router.get('/users', protect, authorize('admin'), getAllUsers);
router.put('/users/status/:id', protect, authorize('admin'), toggleUserStatus);
router.get('/bookings', protect, authorize('admin'), getAllBookings);

module.exports = router;
