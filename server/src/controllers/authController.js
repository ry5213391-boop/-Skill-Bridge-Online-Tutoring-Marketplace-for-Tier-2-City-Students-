const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const Tutor = require('../models/Tutor');
const { sendOTPEmail } = require('../utils/email');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_jwt_key_skill_bridge_2026', {
    expiresIn: '30d'
  });
};

const generateRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET || 'super_secret_jwt_refresh_key_skill_bridge_2026', {
    expiresIn: '90d'
  });
};

// Register Student
exports.registerStudent = async (req, res) => {
  const { name, email, password, phone, city } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    const user = await User.create({
      name,
      email,
      password,
      role: 'student',
      phone,
      city,
      isVerified: true
    });

    await Student.create({
      userId: user._id,
      savedTutors: [],
      wishlist: []
    });

    res.status(201).json({
      message: 'Student registered successfully. You can now log in!',
      email: user.email
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Register Tutor
exports.registerTutor = async (req, res) => {
  const { name, email, password, phone, city, hourlyRate, subjects } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    const user = await User.create({
      name,
      email,
      password,
      role: 'tutor',
      phone,
      city,
      isVerified: true
    });

    // Setup a default availability calendar for the tutor
    const defaultAvailability = [
      { day: 'Monday', slots: [{ start: '09:00', end: '10:00' }, { start: '11:00', end: '12:00' }, { start: '15:00', end: '16:00' }] },
      { day: 'Wednesday', slots: [{ start: '09:00', end: '10:00' }, { start: '14:00', end: '15:00' }] },
      { day: 'Friday', slots: [{ start: '10:00', end: '11:00' }, { start: '16:00', end: '17:00' }] }
    ];

    await Tutor.create({
      userId: user._id,
      hourlyRate: hourlyRate || 350,
      subjects: subjects || ['Mathematics', 'Science'],
      availability: defaultAvailability,
      verificationStatus: 'pending' // Ready for admin review
    });

    res.status(201).json({
      message: 'Tutor registered successfully. You can now log in!',
      email: user.email
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Verify OTP
exports.verifyOTP = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'Email already verified' });
    }

    if (user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.status(200).json({
      message: 'Email verified successfully!',
      token: generateToken(user._id),
      refreshToken: generateRefreshToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Resend OTP
exports.resendOTP = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOTPEmail(user.email, user.name, otp);

    res.status(200).json({
      message: 'OTP sent successfully!',
      otp
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Verification bypass - always verified

    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Your account has been suspended by the administrator.' });
    }

    res.status(200).json({
      token: generateToken(user._id),
      refreshToken: generateRefreshToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
        city: user.city
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get current profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    let profileDetails = {};
    if (user.role === 'student') {
      profileDetails = await Student.findOne({ userId: user._id }).populate({
        path: 'savedTutors',
        populate: { path: 'userId', select: 'name email avatar city' }
      });
    } else if (user.role === 'tutor') {
      profileDetails = await Tutor.findOne({ userId: user._id });
    }

    res.status(200).json({ user, profileDetails });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update profile details
exports.updateProfile = async (req, res) => {
  const { name, phone, city, bio, teachingStyle, avatar, hourlyRate, skills, subjects, languages, education, experience } = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (city) user.city = city;
    if (avatar) user.avatar = avatar;
    await user.save();

    let details = null;
    if (user.role === 'student') {
      details = await Student.findOne({ userId: user._id });
      // update student specific details if any
    } else if (user.role === 'tutor') {
      details = await Tutor.findOne({ userId: user._id });
      if (details) {
        if (bio !== undefined) details.bio = bio;
        if (teachingStyle !== undefined) details.teachingStyle = teachingStyle;
        if (hourlyRate !== undefined) details.hourlyRate = hourlyRate;
        if (skills !== undefined) details.skills = skills;
        if (subjects !== undefined) details.subjects = subjects;
        if (languages !== undefined) details.languages = languages;
        if (education !== undefined) details.education = education;
        if (experience !== undefined) details.experience = experience;
        await details.save();
      }
    }

    res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        city: user.city,
        phone: user.phone
      },
      profileDetails: details
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
