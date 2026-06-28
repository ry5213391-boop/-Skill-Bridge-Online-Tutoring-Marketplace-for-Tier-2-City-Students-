const Tutor = require('../models/Tutor');
const User = require('../models/User');
const Review = require('../models/Review');
const Booking = require('../models/Booking');

// Advanced Search & Filter Tutors
exports.getTutors = async (req, res) => {
  const { search, subject, city, language, minPrice, maxPrice, rating, minExperience, sort, page = 1, limit = 10 } = req.query;

  try {
    const query = {};

    // First filter by verified status
    query.verificationStatus = 'approved';

    if (subject) {
      query.subjects = { $in: [new RegExp(subject, 'i')] };
    }

    if (language) {
      query.languages = { $in: [new RegExp(language, 'i')] };
    }

    if (minPrice || maxPrice) {
      query.hourlyRate = {};
      if (minPrice) query.hourlyRate.$gte = Number(minPrice);
      if (maxPrice) query.hourlyRate.$lte = Number(maxPrice);
    }

    if (rating) {
      query['ratings.average'] = { $gte: Number(rating) };
    }

    // Since experience is nested inside Tutor, we can query length or look for specific matching fields.
    // For simplicity, we can filter or search by matching users.
    let userQuery = { role: 'tutor' };
    if (search) {
      userQuery.$or = [
        { name: new RegExp(search, 'i') },
        { city: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ];
    }
    if (city) {
      userQuery.city = new RegExp(city, 'i');
    }

    const matchedUsers = await User.find(userQuery).select('_id');
    const matchedUserIds = matchedUsers.map(u => u._id);
    query.userId = { $in: matchedUserIds };

    // Set sorting option
    let sortOption = {};
    if (sort === 'price_asc') {
      sortOption.hourlyRate = 1;
    } else if (sort === 'price_desc') {
      sortOption.hourlyRate = -1;
    } else if (sort === 'rating') {
      sortOption['ratings.average'] = -1;
    } else {
      sortOption.createdAt = -1; // Default
    }

    const total = await Tutor.countDocuments(query);
    const tutors = await Tutor.find(query)
      .populate('userId', 'name email avatar city phone')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      tutors,
      page: Number(page),
      pages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single tutor profile details
exports.getTutorById = async (req, res) => {
  try {
    const tutor = await Tutor.findOne({ userId: req.params.id }).populate('userId', 'name email avatar city phone');
    if (!tutor) return res.status(404).json({ message: 'Tutor not found' });

    const reviews = await Review.find({ tutorId: req.params.id }).populate('studentId', 'name avatar');

    res.status(200).json({ tutor, reviews });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update availability
exports.updateAvailability = async (req, res) => {
  const { availability } = req.body; // Array of { day: 'Monday', slots: [{ start: '09:00', end: '10:00', isBooked: false }] }

  try {
    const tutor = await Tutor.findOne({ userId: req.user.id });
    if (!tutor) return res.status(404).json({ message: 'Tutor profile not found' });

    tutor.availability = availability;
    await tutor.save();

    res.status(200).json({ message: 'Availability calendar updated successfully', availability: tutor.availability });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Upload documents (Mock simulation)
exports.uploadDocs = async (req, res) => {
  const { resumeUrl, degreeUrl, certificatesUrl, demoVideoUrl } = req.body;

  try {
    const tutor = await Tutor.findOne({ userId: req.user.id });
    if (!tutor) return res.status(404).json({ message: 'Tutor profile not found' });

    if (resumeUrl) tutor.documents.resumeUrl = resumeUrl;
    if (degreeUrl) tutor.documents.degreeUrl = degreeUrl;
    if (certificatesUrl) tutor.documents.certificatesUrl = certificatesUrl;
    if (demoVideoUrl) tutor.documents.demoVideoUrl = demoVideoUrl;

    // Request admin review on verification upload
    tutor.verificationStatus = 'pending';
    await tutor.save();

    res.status(200).json({
      message: 'Verification documents uploaded and profile sent for admin approval.',
      documents: tutor.documents,
      verificationStatus: tutor.verificationStatus
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Submit a review for a tutor
exports.submitReview = async (req, res) => {
  const { tutorId, rating, comment } = req.body;
  const studentId = req.user.id;

  try {
    // Create new review
    const review = await Review.create({
      studentId,
      tutorId,
      rating: Number(rating),
      comment,
      verifiedStudent: true
    });

    // Recalculate average rating for tutor
    const reviews = await Review.find({ tutorId });
    const average = reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length;

    await Tutor.findOneAndUpdate({ userId: tutorId }, {
      'ratings.average': parseFloat(average.toFixed(1)),
      'ratings.count': reviews.length
    });

    res.status(201).json({ message: 'Review added successfully', review });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Tutor Analytics & Dashboard Stats
exports.getTutorAnalytics = async (req, res) => {
  try {
    const tutorId = req.user.id;

    // Total bookings
    const bookings = await Booking.find({ tutorId }).populate('studentId', 'name email avatar');
    const totalEarnings = bookings.filter(b => b.paymentStatus === 'paid').reduce((sum, b) => sum + b.price, 0);

    // Filter statuses
    const pendingCount = bookings.filter(b => b.status === 'pending').length;
    const completedCount = bookings.filter(b => b.status === 'completed').length;
    const upcomingCount = bookings.filter(b => b.status === 'confirmed').length;

    // Monthly earnings distribution (simple helper)
    const monthlyEarnings = new Array(6).fill(0); // Last 6 months mock data
    monthlyEarnings[5] = totalEarnings; // assign to current month

    res.status(200).json({
      stats: {
        totalEarnings,
        totalBookings: bookings.length,
        pendingBookings: pendingCount,
        completedBookings: completedCount,
        upcomingBookings: upcomingCount
      },
      bookings,
      chartData: monthlyEarnings
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
