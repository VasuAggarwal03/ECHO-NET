const Connection = require('../models/Connection');
const Notification = require('../models/Notification');

const sendRequest = async (req, res) => {
  try {
    const { receiverId } = req.body;
    const senderId = req.user._id;

    if (senderId.toString() === receiverId) {
      return res.status(400).json({ message: 'Cannot connect with yourself' });
    }

    const existingConn = await Connection.findOne({
      $or: [
        { senderId, receiverId },
        { senderId: receiverId, receiverId: senderId }
      ]
    });

    if (existingConn) {
      return res.status(400).json({ message: 'Connection already exists' });
    }

    const connection = await Connection.create({ senderId, receiverId });
    
    await Notification.create({
      userId: receiverId,
      message: `${req.user.name} sent you a connection request.`,
      type: 'connection'
    });

    res.status(201).json(connection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const respondRequest = async (req, res) => {
  try {
    const { status } = req.body;
    const connection = await Connection.findById(req.params.id);

    if (!connection) {
      return res.status(404).json({ message: 'Connection request not found' });
    }

    if (connection.receiverId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    connection.status = status;
    await connection.save();

    await Notification.create({
      userId: connection.senderId,
      message: `${req.user.name} ${status} your connection request.`,
      type: 'connection'
    });

    res.json(connection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyConnections = async (req, res) => {
  try {
    const connections = await Connection.find({
      $or: [{ senderId: req.user._id }, { receiverId: req.user._id }],
      status: 'accepted'
    }).populate('senderId receiverId', 'name email role profilePic');
    res.json(connections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPendingRequests = async (req, res) => {
  try {
    const requests = await Connection.find({ receiverId: req.user._id, status: 'pending' })
      .populate('senderId', 'name email role profilePic');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSentRequests = async (req, res) => {
  try {
    const requests = await Connection.find({ senderId: req.user._id, status: 'pending' })
      .populate('receiverId', 'name email role profilePic');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { sendRequest, respondRequest, getMyConnections, getPendingRequests, getSentRequests };
