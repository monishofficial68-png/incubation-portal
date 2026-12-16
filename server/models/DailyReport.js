const mongoose = require('mongoose');

const dailyReportSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    subject: { type: String, required: true },
    topicsLearned: { type: String, required: true },
    activities: { type: String, required: true },
    practicalWork: { type: String, required: true },
    challenges: { type: String, default: 'None' },
    tomorrowPlan: { type: String, required: true },
    status: {
      type: String,
      enum: ['Completed', 'In Progress', 'Pending'],
      default: 'In Progress',
    },
  },
  { timestamps: true }
);

// Prevent duplicate reports for the same student on the same date
dailyReportSchema.index({ studentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('DailyReport', dailyReportSchema);
