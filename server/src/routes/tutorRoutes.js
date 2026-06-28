const express = require('express');
const router = express.Router();
const { getTutors, getTutorById, updateAvailability, uploadDocs, submitReview, getTutorAnalytics } = require('../controllers/tutorController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getTutors);
router.get('/profile/:id', getTutorById);

router.put('/availability', protect, authorize('tutor'), updateAvailability);
router.post('/upload-docs', protect, authorize('tutor'), uploadDocs);
router.get('/analytics', protect, authorize('tutor'), getTutorAnalytics);
router.post('/review', protect, authorize('student'), submitReview);

module.exports = router;
