require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const connectDB = require('./config/db');

// Route Imports
const authRoutes = require('./routes/authRoutes');
const tutorRoutes = require('./routes/tutorRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const messageRoutes = require('./routes/messageRoutes');
const adminRoutes = require('./routes/adminRoutes');
const generalRoutes = require('./routes/generalRoutes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*', // In development, permit all connections. Can lock down in prod.
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: false // Allow loading of external scripts/styles if needed in UI
}));
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api', limiter);

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tutors', tutorRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/general', generalRoutes);

// Welcome Endpoint
app.get('/', (req, res) => {
  res.send('Skill Bridge Tutoring Marketplace API is running...');
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error'
  });
});

// Socket.io Real-Time Messaging & Status Handling
const onlineUsers = new Map(); // userId -> socketId

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Register user status
  socket.on('register_user', (userId) => {
    if (userId) {
      onlineUsers.set(userId, socket.id);
      console.log(`User ${userId} registered online with socket ${socket.id}`);
      io.emit('user_status_change', Array.from(onlineUsers.keys()));
    }
  });

  // Private Message
  socket.on('send_private_message', ({ senderId, receiverId, content, mediaUrl, mediaType }) => {
    const recipientSocket = onlineUsers.get(receiverId);
    const messagePayload = {
      sender: senderId,
      receiver: receiverId,
      content,
      mediaUrl: mediaUrl || '',
      mediaType: mediaType || '',
      createdAt: new Date()
    };

    if (recipientSocket) {
      io.to(recipientSocket).emit('receive_private_message', messagePayload);
      // Trigger dynamic notification alert on the client side
      io.to(recipientSocket).emit('new_inapp_notification', {
        title: 'New Message',
        message: 'You have a new message from a client.'
      });
    }
  });

  // Typing indicators
  socket.on('typing', ({ senderId, receiverId, isTyping }) => {
    const recipientSocket = onlineUsers.get(receiverId);
    if (recipientSocket) {
      io.to(recipientSocket).emit('typing_status', { senderId, isTyping });
    }
  });

  // Clean-up on disconnect
  socket.on('disconnect', () => {
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        console.log(`User ${userId} went offline`);
        break;
      }
    }
    io.emit('user_status_change', Array.from(onlineUsers.keys()));
  });
});

// Database connection & start server
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
});
