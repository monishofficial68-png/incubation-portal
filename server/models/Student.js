const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    registerNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    department: { type: String, required: true },
    degree: { type: String, required: true },
    yearOfStudy: { type: String, required: true },
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    allowResubmit: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
