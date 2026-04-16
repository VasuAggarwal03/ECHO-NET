const mongoose = require('mongoose');

const awardSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  category: { type: String, enum: ['Top Mentor', 'Active Alumni', 'Rising Student'], required: true },
  awardedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Award', awardSchema);
