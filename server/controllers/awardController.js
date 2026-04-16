const Award = require('../models/Award');
const Notification = require('../models/Notification');

// Example endpoint, maybe only admin could assign, but we will assume it's open or controlled somehow
const assignAward = async (req, res) => {
  try {
    const { userId, title, category } = req.body;
    const award = await Award.create({ userId, title, category });

    await Notification.create({
      userId,
      message: `Congratulations! You received an award: ${title} (${category})`,
      type: 'award'
    });

    res.status(201).json(award);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllAwards = async (req, res) => {
  try {
    const awards = await Award.find().populate('userId', 'name profilePic role').sort('-awardedAt');
    res.json(awards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAwardsByUser = async (req, res) => {
  try {
    const awards = await Award.find({ userId: req.params.id }).sort('-awardedAt');
    res.json(awards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { assignAward, getAllAwards, getAwardsByUser };
