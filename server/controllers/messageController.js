const Message = require('../models/Message');
const Notification = require('../models/Notification');

const sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    const senderId = req.user._id;

    const message = await Message.create({ senderId, receiverId, content });
    
    await Notification.create({
      userId: receiverId,
      message: `New message from ${req.user.name}`,
      type: 'message'
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: currentUserId, receiverId: userId },
        { senderId: userId, receiverId: currentUserId }
      ]
    }).sort('createdAt');

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { userId } = req.params;
    await Message.updateMany(
      { senderId: userId, receiverId: req.user._id, isRead: false },
      { isRead: true }
    );
    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getConversationsList = async (req, res) => {
  try {
    const userId = req.user._id;
    // Approach: find all messages involving user, group by other participant
    const messages = await Message.find({
      $or: [{ senderId: userId }, { receiverId: userId }]
    }).sort('-createdAt').populate('senderId receiverId', 'name profilePic role');
    
    const conversations = [];
    const addedIds = new Set();
    
    messages.forEach(msg => {
      const otherUser = msg.senderId._id.toString() === userId.toString() ? msg.receiverId : msg.senderId;
      if (!addedIds.has(otherUser._id.toString())) {
        addedIds.add(otherUser._id.toString());
        conversations.push({
          user: otherUser,
          lastMessage: msg
        });
      }
    });

    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { sendMessage, getConversation, markAsRead, getConversationsList };
