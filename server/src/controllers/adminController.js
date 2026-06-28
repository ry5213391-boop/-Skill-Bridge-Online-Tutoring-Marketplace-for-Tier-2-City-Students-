const User = require('../models/User');
const Student = require('../models/Student');
const Tutor = require('../models/Tutor');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');

// Admin Analytics Stats
exports.getAdminStats = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTutors = await User.countDocuments({ role: 'tutor' });
    const totalBookings = await Booking.countDocuments();
    const payments = await Payment.find({ status: 'completed' });
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    // Dynamic charts: earnings by method or month
    const walletRevenue = payments.filter(p => p.paymentMethod === 'wallet').reduce((sum, p) => sum + p.amount, 0);
    const onlineRevenue = totalRevenue - walletRevenue;

    const pendingTutorsCount = await Tutor.countDocuments({ verificationStatus: 'pending' });

    res.status(200).json({
      stats: {
        totalStudents,
        totalTutors,
        totalBookings,
        totalRevenue,
        pendingTutorsCount
      },
      chartData: {
        labels: ['Wallet Checkout', 'Online Gateway (Razorpay/Stripe)'],
        data: [walletRevenue, onlineRevenue]
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Pending Tutor Approvals
exports.getPendingTutors = async (req, res) => {
  try {
    const pendingTutors = await Tutor.find({ verificationStatus: 'pending' })
      .populate('userId', 'name email avatar city phone');
    res.status(200).json(pendingTutors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Approve Tutor
exports.approveTutor = async (req, res) => {
  try {
    const tutor = await Tutor.findOneAndUpdate(
      { userId: req.params.id },
      { verificationStatus: 'approved' },
      { new: true }
    );
    if (!tutor) return res.status(404).json({ message: 'Tutor not found' });

    await Notification.create({
      recipient: req.params.id,
      type: 'system',
      title: 'Profile Approved!',
      message: 'Congratulations! Your tutoring profile has been verified and approved.'
    });

    res.status(200).json({ message: 'Tutor profile approved successfully', tutor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reject Tutor
exports.rejectTutor = async (req, res) => {
  try {
    const tutor = await Tutor.findOneAndUpdate(
      { userId: req.params.id },
      { verificationStatus: 'rejected' },
      { new: true }
    );
    if (!tutor) return res.status(404).json({ message: 'Tutor not found' });

    await Notification.create({
      recipient: req.params.id,
      type: 'system',
      title: 'Verification Update',
      message: 'Your profile verification has been rejected. Please review your credentials and re-upload.'
    });

    res.status(200).json({ message: 'Tutor profile verification rejected', tutor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Manage Users (Get all)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).select('-password');
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Suspend or Activate User
exports.toggleUserStatus = async (req, res) => {
  const { status } = req.body; // 'active' or 'suspended'
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.status = status;
    await user.save();

    res.status(200).json({ message: `User status updated to ${status}`, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Manage all bookings
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('studentId', 'name email')
      .populate('tutorId', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
