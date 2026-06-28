const Booking = require('../models/Booking');
const Tutor = require('../models/Tutor');
const Student = require('../models/Student');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');

// Book a Session
exports.createBooking = async (req, res) => {
  const { tutorId, subject, dateTime, duration, price, paymentMethod } = req.body;
  const studentId = req.user.id;

  try {
    // 1. Verify student exists and check wallet balance
    const student = await Student.findOne({ userId: studentId });
    if (!student) return res.status(404).json({ message: 'Student profile not found' });

    if (paymentMethod === 'wallet' && student.walletBalance < price) {
      return res.status(400).json({ message: 'Insufficient wallet balance. Please add funds.' });
    }

    // 2. Create Booking
    const booking = await Booking.create({
      studentId,
      tutorId,
      subject,
      dateTime: new Date(dateTime),
      duration: duration || 60,
      price,
      status: 'confirmed', // confirmed directly since we simulate immediate payment approval
      meetingLink: `https://meet.jit.si/skillbridge-${studentId.substring(18)}-${tutorId.substring(18)}`,
      paymentStatus: 'paid'
    });

    // 3. Process Wallet Deductions/Credit
    if (paymentMethod === 'wallet') {
      student.walletBalance -= price;
      await student.save();
    }

    // Credit Tutor Wallet
    const tutor = await Tutor.findOne({ userId: tutorId });
    if (tutor) {
      tutor.walletBalance += price;
      await tutor.save();
    }

    // 4. Create Payment Receipt
    const txId = 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    const invNo = 'INV-' + Math.floor(100000 + Math.random() * 900000);

    const payment = await Payment.create({
      bookingId: booking._id,
      studentId,
      tutorId,
      amount: price,
      paymentMethod: paymentMethod || 'wallet',
      status: 'completed',
      transactionId: txId,
      invoiceNumber: invNo
    });

    // 5. Send In-App Notifications
    await Notification.create({
      recipient: tutorId,
      type: 'booking',
      title: 'New Class Booked!',
      message: `A student has booked a class for ${subject} on ${new Date(dateTime).toLocaleString()}`
    });

    await Notification.create({
      recipient: studentId,
      type: 'payment',
      title: 'Class Booking Confirmed',
      message: `Successfully booked a lesson for ${subject} with payment ID: ${txId}`
    });

    res.status(201).json({
      message: 'Booking completed successfully',
      booking,
      payment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reschedule Booking
exports.rescheduleBooking = async (req, res) => {
  const { newDateTime } = req.body;

  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    booking.dateTime = new Date(newDateTime);
    booking.status = 'rescheduled';
    await booking.save();

    // Alert tutor and student
    await Notification.create({
      recipient: booking.tutorId,
      type: 'booking',
      title: 'Class Rescheduled',
      message: `The class for ${booking.subject} has been rescheduled to ${new Date(newDateTime).toLocaleString()}`
    });

    res.status(200).json({ message: 'Booking rescheduled successfully', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cancel Booking
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    booking.status = 'cancelled';
    booking.paymentStatus = 'refunded';
    await booking.save();

    // Process refund to Student Wallet
    const student = await Student.findOne({ userId: booking.studentId });
    if (student) {
      student.walletBalance += booking.price;
      await student.save();
    }

    // Deduct from Tutor Wallet
    const tutor = await Tutor.findOne({ userId: booking.tutorId });
    if (tutor) {
      tutor.walletBalance -= booking.price;
      await tutor.save();
    }

    // Update payment record
    await Payment.findOneAndUpdate({ bookingId: booking._id }, { status: 'refunded' });

    await Notification.create({
      recipient: booking.tutorId,
      type: 'booking',
      title: 'Class Cancelled',
      message: `The class for ${booking.subject} has been cancelled. Funds have been refunded to the student.`
    });

    res.status(200).json({ message: 'Booking cancelled and refunded successfully', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Complete booking
exports.completeBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    booking.status = 'completed';
    await booking.save();

    // Add progress to student
    const student = await Student.findOne({ userId: booking.studentId });
    if (student) {
      const currentProgress = student.progress.get(booking.subject) || 0;
      student.progress.set(booking.subject, Math.min(currentProgress + 10, 100));

      // Unlock achievements if progress is 100%
      if (student.progress.get(booking.subject) === 100) {
        student.achievements.push({ title: `Master of ${booking.subject}` });
      }
      await student.save();
    }

    res.status(200).json({ message: 'Booking completed successfully', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Student Bookings
exports.getStudentBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ studentId: req.user.id })
      .populate('tutorId', 'name email avatar city')
      .sort({ dateTime: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
