const LiveSession = require('../models/LiveSession');
const Notification = require('../models/Notification');
const User = require('../models/User');

const createSession = async (req, res) => {
  try {
    const { title, description, sessionDate, link } = req.body;
    const session = await LiveSession.create({
      hostedBy: req.user._id,
      title, description, sessionDate, link
    });

    const students = await User.find({ role: 'student' });
    const notifications = students.map(s => ({
      userId: s._id,
      message: `New Live Session scheduled by Alumni ${req.user.name}: ${title}`,
      type: 'session'
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllSessions = async (req, res) => {
  try {
    const sessions = await LiveSession.find().populate('hostedBy', 'name role profilePic').sort('-sessionDate');
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteSession = async (req, res) => {
  try {
    const session = await LiveSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    
    if (session.hostedBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await session.deleteOne();
    res.json({ message: 'Session removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createSession, getAllSessions, deleteSession };
