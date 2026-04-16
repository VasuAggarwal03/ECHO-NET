const mongoose = require('mongoose');

const liveSessionSchema = new mongoose.Schema({
  hostedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  sessionDate: { type: Date, required: true },
  link: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('LiveSession', liveSessionSchema);
