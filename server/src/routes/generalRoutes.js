const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Notification = require('../models/Notification');
const Student = require('../models/Student');
const User = require('../models/User');

// Get user notifications
router.get('/notifications', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user.id }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Mark all as read
router.put('/notifications/read', protect, async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user.id, read: false }, { read: true });
    res.json({ message: 'Notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add balance to wallet
router.post('/wallet/add', protect, async (req, res) => {
  const { amount } = req.body;
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) return res.status(404).json({ message: 'Student profile not found' });

    student.walletBalance += Number(amount);
    await student.save();

    await Notification.create({
      recipient: req.user.id,
      type: 'payment',
      title: 'Wallet Funded',
      message: `Successfully added ₹${amount} to your wallet. Current Balance: ₹${student.walletBalance}`
    });

    res.json({ message: 'Wallet balance added successfully', walletBalance: student.walletBalance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
