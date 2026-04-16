const AlumniMeet = require('../models/AlumniMeet');
const Notification = require('../models/Notification');

const createMeet = async (req, res) => {
  try {
    const meet = await AlumniMeet.create({
      ...req.body,
      organizer: req.user._id
    });
    res.status(201).json(meet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllMeets = async (req, res) => {
  try {
    const meets = await AlumniMeet.find().populate('organizer', 'name role profilePic').sort('-eventDate');
    res.json(meets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const registerForMeet = async (req, res) => {
  try {
    const meet = await AlumniMeet.findById(req.params.id);
    if (!meet) return res.status(404).json({ message: 'Meet not found' });

    if (meet.attendees.includes(req.user._id)) {
      return res.status(400).json({ message: 'Already registered' });
    }

    meet.attendees.push(req.user._id);
    await meet.save();

    await Notification.create({
      userId: meet.organizer,
      message: `${req.user.name} registered for your meet: ${meet.title}`,
      type: 'meet'
    });

    res.json(meet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const unregisterForMeet = async (req, res) => {
  try {
    const meet = await AlumniMeet.findById(req.params.id);
    if (!meet) return res.status(404).json({ message: 'Meet not found' });

    meet.attendees = meet.attendees.filter(
      id => id.toString() !== req.user._id.toString()
    );
    await meet.save();

    res.json(meet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteMeet = async (req, res) => {
  try {
    const meet = await AlumniMeet.findById(req.params.id);
    if (!meet) return res.status(404).json({ message: 'Meet not found' });

    if (meet.organizer.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await meet.deleteOne();
    res.json({ message: 'Meet removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createMeet, getAllMeets, registerForMeet, unregisterForMeet, deleteMeet };
