const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'alumni'], required: true },
  profilePic: { type: String, default: '' },
  bio: { type: String, maxlength: 200, default: '' },
  skills: [{ type: String }],
  college: { type: String, required: true },
  course: { type: String, required: true },
  branch: { type: String, required: true },
  // student fields
  currentYear: { type: String },
  batchYear: { type: String },
  // alumni fields
  graduationYear: { type: String },
  batch: { type: String },
  company: { type: String },
  jobTitle: { type: String },
  domain: { type: String },
  experience: { type: String },
  linkedIn: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
