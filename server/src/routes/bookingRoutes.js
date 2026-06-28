const express = require('express');
const router = express.Router();
const { createBooking, rescheduleBooking, cancelBooking, completeBooking, getStudentBookings } = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createBooking);
router.put('/reschedule/:id', protect, rescheduleBooking);
router.put('/cancel/:id', protect, cancelBooking);
router.put('/complete/:id', protect, completeBooking);
router.get('/student', protect, getStudentBookings);

module.exports = router;
