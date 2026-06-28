const Message = require('../models/Message');
const User = require('../models/User');

// Send Message
exports.sendMessage = async (req, res) => {
  const { receiverId, content, mediaUrl, mediaType } = req.body;
  const senderId = req.user.id;

  try {
    const message = await Message.create({
      sender: senderId,
      receiver: receiverId,
      content,
      mediaUrl: mediaUrl || '',
      mediaType: mediaType || ''
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Messages between current user and selected contact
exports.getMessages = async (req, res) => {
  const { contactId } = req.params;
  const userId = req.user.id;

  try {
    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: contactId },
        { sender: contactId, receiver: userId }
      ]
    }).sort({ createdAt: 1 });

    // Mark as read
    await Message.updateMany(
      { sender: contactId, receiver: userId, read: false },
      { $set: { read: true } }
    );

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get list of users the current user has chatted with
exports.getChatConversations = async (req, res) => {
  const userId = req.user.id;

  try {
    // Find all messages involving this user
    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }]
    }).sort({ createdAt: -1 });

    const contactIds = new Set();
    messages.forEach(msg => {
      if (msg.sender.toString() !== userId) contactIds.add(msg.sender.toString());
      if (msg.receiver.toString() !== userId) contactIds.add(msg.receiver.toString());
    });

    const contacts = await User.find({ _id: { $in: Array.from(contactIds) } }).select('name email avatar role');

    // Attach latest message details to each contact
    const conversations = contacts.map(contact => {
      const lastMsg = messages.find(m => 
        (m.sender.toString() === contact._id.toString() && m.receiver.toString() === userId) ||
        (m.sender.toString() === userId && m.receiver.toString() === contact._id.toString())
      );
      return {
        contact,
        lastMessage: lastMsg ? lastMsg.content : '',
        lastMessageTime: lastMsg ? lastMsg.createdAt : null,
        unreadCount: messages.filter(m => m.sender.toString() === contact._id.toString() && m.receiver.toString() === userId && !m.read).length
      };
    });

    res.status(200).json(conversations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
