require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Student = require('../models/Student');
const Tutor = require('../models/Tutor');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const Message = require('../models/Message');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/skillbridge');
    console.log('Connected to MongoDB for seeding...');

    // Clear all existing data
    await User.deleteMany({});
    await Student.deleteMany({});
    await Tutor.deleteMany({});
    await Review.deleteMany({});
    await Booking.deleteMany({});
    await Payment.deleteMany({});
    await Notification.deleteMany({});
    await Message.deleteMany({});

    console.log('Cleared existing collections.');

    // 1. Create Admin
    const adminUser = await User.create({
      name: 'Rajesh Sharma (Admin)',
      email: 'admin@skillbridge.in',
      password: 'password123', // Will be hashed by UserSchema pre-save
      role: 'admin',
      isVerified: true,
      city: 'Delhi'
    });
    console.log('Created Admin User: admin@skillbridge.in / password123');

    // 2. Create Students
    const student1 = await User.create({
      name: 'Amit Patel',
      email: 'amit@student.in',
      password: 'password123',
      role: 'student',
      isVerified: true,
      city: 'Patna',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80'
    });
    await Student.create({
      userId: student1._id,
      savedTutors: [],
      walletBalance: 2000,
      progress: { 'Mathematics': 20, 'Physics': 10 }
    });

    const student2 = await User.create({
      name: 'Pooja Verma',
      email: 'pooja@student.in',
      password: 'password123',
      role: 'student',
      isVerified: true,
      city: 'Lucknow',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80'
    });
    await Student.create({
      userId: student2._id,
      savedTutors: [],
      walletBalance: 1500,
      progress: { 'Computer Science': 50 }
    });
    console.log('Created 2 Students: amit@student.in, pooja@student.in');

    // 3. Create Tutors
    const tutorData = [
      {
        name: 'Dr. Anand Kumar',
        email: 'anand@tutor.in',
        password: 'password123',
        city: 'Patna',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&h=150&q=80',
        bio: 'Ex-IITian and founder of super learning cohorts. 15+ years teaching Advanced Mathematics for JEE aspirants.',
        teachingStyle: 'Conceptual breakdowns, step-by-step logic, focus on Tier-2 student learning speed.',
        hourlyRate: 500,
        subjects: ['Mathematics', 'JEE', 'Data Structures', 'Algorithms'],
        languages: ['Hindi', 'English'],
        verificationStatus: 'approved',
        education: [{ degree: 'Ph.D in Mathematics', institution: 'IIT Patna', startYear: '2008', endYear: '2012' }],
        experience: [{ role: 'Senior Math Faculty', company: 'Super 30 Coaching', startYear: '2012', endYear: '2022' }],
        skills: ['Algebra', 'Calculus', 'Trigonometry'],
        badges: ['Top Rated', 'Popular']
      },
      {
        name: 'Neha Dubey',
        email: 'neha@tutor.in',
        password: 'password123',
        city: 'Indore',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&h=150&q=80',
        bio: 'Passionate coding coach specializing in Python and Web Development. Dedicated to breaking barriers for girls in tech.',
        teachingStyle: 'Interactive code-along, project-based learning, weekly tests.',
        hourlyRate: 350,
        subjects: ['Computer Science', 'Programming', 'Python', 'Web Development', 'JavaScript'],
        languages: ['Hindi', 'English'],
        verificationStatus: 'approved',
        education: [{ degree: 'B.Tech in Computer Science', institution: 'SGSITS Indore', startYear: '2016', endYear: '2020' }],
        experience: [{ role: 'Software Engineer', company: 'TCS', startYear: '2020', endYear: '2023' }],
        skills: ['React', 'Node.js', 'MongoDB', 'Python'],
        badges: ['Popular']
      },
      {
        name: 'Vikram Aditya',
        email: 'vikram@tutor.in',
        password: 'password123',
        city: 'Jaipur',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80',
        bio: 'UPSC preparation mentor. Successfully guided hundreds of civil service aspirants in General Studies and History.',
        teachingStyle: 'Mind-mapping, answer writing drills, daily current affairs discussion.',
        hourlyRate: 600,
        subjects: ['UPSC', 'SSC', 'History', 'Hindi'],
        languages: ['Hindi'],
        verificationStatus: 'approved',
        education: [{ degree: 'MA in Modern History', institution: 'Rajasthan University', startYear: '2011', endYear: '2013' }],
        experience: [{ role: 'GS Trainer', company: 'Chanakya Academy', startYear: '2014', endYear: '2024' }],
        skills: ['Indian History', 'Polity', 'Current Affairs'],
        badges: ['Expert']
      },
      {
        name: 'Dr. Shruti Sen',
        email: 'shruti@tutor.in',
        password: 'password123',
        city: 'Ranchi',
        avatar: 'https://images.unsplash.com/photo-1594744803329-e58b31de215f?auto=format&fit=crop&w=150&h=150&q=80',
        bio: 'NEET Physics and Chemistry mentor. I focus on making mechanics and organic structures visual and intuitive.',
        teachingStyle: '3D model analysis, lab simulations, solving previous year papers.',
        hourlyRate: 400,
        subjects: ['Physics', 'Chemistry', 'Biology', 'NEET'],
        languages: ['Hindi', 'English'],
        verificationStatus: 'pending', // This tutor starts as pending for admin approval test
        education: [{ degree: 'M.Sc Physics', institution: 'Ranchi University', startYear: '2015', endYear: '2017' }],
        experience: [{ role: 'Chemistry Teacher', company: 'JVM Shyamali', startYear: '2018', endYear: '2024' }],
        skills: ['Mechanics', 'Organic Chemistry', 'Molecular Biology']
      }
    ];

    const defaultAvailability = [
      { day: 'Monday', slots: [{ start: '09:00', end: '10:00' }, { start: '11:00', end: '12:00' }] },
      { day: 'Wednesday', slots: [{ start: '14:00', end: '15:00' }, { start: '16:00', end: '17:00' }] },
      { day: 'Friday', slots: [{ start: '10:00', end: '11:00' }, { start: '15:00', end: '16:00' }] }
    ];

    for (const t of tutorData) {
      const u = await User.create({
        name: t.name,
        email: t.email,
        password: t.password,
        role: 'tutor',
        isVerified: true,
        city: t.city,
        avatar: t.avatar
      });

      await Tutor.create({
        userId: u._id,
        bio: t.bio,
        teachingStyle: t.teachingStyle,
        hourlyRate: t.hourlyRate,
        subjects: t.subjects,
        languages: t.languages,
        verificationStatus: t.verificationStatus,
        education: t.education,
        experience: t.experience,
        skills: t.skills,
        availability: defaultAvailability,
        badges: t.badges || []
      });
    }

    console.log('Created 4 Tutors: anand@tutor.in, neha@tutor.in, vikram@tutor.in, shruti@tutor.in');

    // 4. Create Reviews
    const anandUser = await User.findOne({ email: 'anand@tutor.in' });
    const nehaUser = await User.findOne({ email: 'neha@tutor.in' });

    const review1 = await Review.create({
      studentId: student1._id,
      tutorId: anandUser._id,
      rating: 5,
      comment: 'Anand Sir explains complex calculus in minutes. Outstanding teacher for JEE math.',
      verifiedStudent: true
    });

    const review2 = await Review.create({
      studentId: student2._id,
      tutorId: anandUser._id,
      rating: 4,
      comment: 'Excellent teaching style. He is very patient and uses Indian examples.',
      verifiedStudent: true
    });

    // Update Anand's ratings average
    await Tutor.findOneAndUpdate({ userId: anandUser._id }, {
      'ratings.average': 4.5,
      'ratings.count': 2
    });

    const review3 = await Review.create({
      studentId: student1._id,
      tutorId: nehaUser._id,
      rating: 5,
      comment: 'Neha mam taught me React from absolute scratch. Best coding lessons ever!',
      verifiedStudent: true
    });

    await Tutor.findOneAndUpdate({ userId: nehaUser._id }, {
      'ratings.average': 5.0,
      'ratings.count': 1
    });

    console.log('Created Reviews and updated average scores.');

    // 5. Create some sample bookings and messages
    const bookingTime = new Date();
    bookingTime.setDate(bookingTime.getDate() + 2); // 2 days later

    const sampleBooking = await Booking.create({
      studentId: student1._id,
      tutorId: anandUser._id,
      subject: 'Mathematics',
      dateTime: bookingTime,
      duration: 60,
      price: 500,
      status: 'confirmed',
      meetingLink: 'https://meet.jit.si/skillbridge-demo-session',
      paymentStatus: 'paid'
    });

    await Payment.create({
      bookingId: sampleBooking._id,
      studentId: student1._id,
      tutorId: anandUser._id,
      amount: 500,
      paymentMethod: 'wallet',
      status: 'completed',
      transactionId: 'TXN-INITIATED101',
      invoiceNumber: 'INV-100201'
    });

    // Seed initial message
    await Message.create({
      sender: student1._id,
      receiver: anandUser._id,
      content: 'Hello Sir, I have booked a mathematics lesson for JEE preparation. Looking forward to the class!'
    });

    await Message.create({
      sender: anandUser._id,
      receiver: student1._id,
      content: 'Hello Amit, great to have you! Please keep your previous year mathematics practice sheet ready for the class.',
      read: true
    });

    console.log('Created sample booking, payment, and messages.');
    console.log('Database Seeding Successful.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
