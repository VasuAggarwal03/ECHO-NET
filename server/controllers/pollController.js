const Poll = require('../models/Poll');
const Notification = require('../models/Notification');
const User = require('../models/User');

const createPoll = async (req, res) => {
  try {
    const { question, options } = req.body;
    const poll = await Poll.create({
      createdBy: req.user._id,
      question,
      options
    });

    // Notify all alumni about new student poll
    const alumni = await User.find({ role: 'alumni' });
    const notifications = alumni.map(a => ({
      userId: a._id,
      message: `New Q&A poll from student ${req.user.name}: ${question}`,
      type: 'poll'
    }));
    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    res.status(201).json(poll);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllPolls = async (req, res) => {
  try {
    const polls = await Poll.find().populate('createdBy', 'name role profilePic').sort('-createdAt');
    res.json(polls);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const votePoll = async (req, res) => {
  try {
    const { id } = req.params;
    const { optionIndex } = req.body;
    
    const poll = await Poll.findById(id);
    if (!poll) return res.status(404).json({ message: 'Poll not found' });
    
    const existingVote = poll.votes.find(v => v.userId.toString() === req.user._id.toString());
    if (existingVote) return res.status(400).json({ message: 'You have already voted' });

    poll.votes.push({ userId: req.user._id, optionIndex });
    await poll.save();
    
    res.json(poll);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deletePoll = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Poll not found' });
    
    if (poll.createdBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await poll.deleteOne();
    res.json({ message: 'Poll removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createPoll, getAllPolls, votePoll, deletePoll };
