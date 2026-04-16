const mongoose = require('mongoose');

const pollSchema = new mongoose.Schema({
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  question: { type: String, required: true },
  options: [{ type: String }],
  votes: [{ 
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    optionIndex: { type: Number }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Poll', pollSchema);
