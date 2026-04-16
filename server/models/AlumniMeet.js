const mongoose = require('mongoose');

const alumniMeetSchema = new mongoose.Schema({
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  venue: { type: String, required: true },
  type: { type: String, enum: ['online', 'offline'], required: true },
  eventDate: { type: Date, required: true },
  attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('AlumniMeet', alumniMeetSchema);
