const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const DailyReport = require('../models/DailyReport');
const { protectStudent } = require('../middleware/authMiddleware');

const router = express.Router();

const getTodayStr = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().split('T')[0];
};

// POST /api/student-portal/login - Screen 02: Student Login
router.post('/login', async (req, res) => {
  try {
    const { registerNumber, password } = req.body;
    if (!registerNumber || !password) {
      return res.status(400).json({ message: 'Register Number and password are required' });
    }

    const formattedReg = registerNumber.trim().toUpperCase();
    const student = await Student.findOne({ registerNumber: formattedReg }).populate(
      'teamId',
      'name mentorName'
    );

    if (!student) {
      return res.status(401).json({ message: 'Invalid Register Number or password' });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid Register Number or password' });
    }

  const token = jwt.sign(
  { id: student._id, role: 'student' },
  process.env.JWT_SECRET,
  { expiresIn: '90d' }
);


    res.json({
      token,
      student: {
        id: student._id,
        registerNumber: student.registerNumber,
        name: student.name,
        department: student.department,
        degree: student.degree,
        yearOfStudy: student.yearOfStudy,
        teamId: student.teamId?._id,
        teamName: student.teamId?.name || 'Unassigned',
        mentorName: student.teamId?.mentorName || '',
        allowResubmit: student.allowResubmit,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
});

// GET /api/student-portal/me - Screen 03 & 04: Auto-fetch student details + today's status
router.get('/me', protectStudent, async (req, res) => {
  try {
    const student = await Student.findById(req.student.id)
      .populate('teamId', 'name mentorName')
      .select('-password');

    if (!student) {
      return res.status(404).json({ message: 'Student record not found' });
    }

    const today = getTodayStr();
    const todayReport = await DailyReport.findOne({
      studentId: student._id,
      date: today,
    });

    res.json({
      today,
      student: {
        id: student._id,
        registerNumber: student.registerNumber,
        name: student.name,
        department: student.department,
        degree: student.degree,
        yearOfStudy: student.yearOfStudy,
        teamId: student.teamId?._id,
        teamName: student.teamId?.name || 'Unassigned',
        mentorName: student.teamId?.mentorName || '',
        allowResubmit: student.allowResubmit,
      },
      hasSubmittedToday: Boolean(todayReport),
      todayReport,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load student profile', error: error.message });
  }
});

// GET /api/student-portal/my-reports - Screen 06: Student's own reports ONLY
router.get('/my-reports', protectStudent, async (req, res) => {
  try {
    const { date } = req.query;
    const filter = { studentId: req.student.id }; // Strict isolation by authenticated student ID
    if (date) filter.date = date;

    const reports = await DailyReport.find(filter)
      .populate('teamId', 'name')
      .sort({ date: -1, createdAt: -1 })
      .lean();

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load your reports', error: error.message });
  }
});

// POST /api/student-portal/reports - Screen 04: Submit daily report (with duplicate lock)
router.post('/reports', protectStudent, async (req, res) => {
  try {
    const {
      subject,
      topicsLearned,
      activities,
      practicalWork,
      challenges,
      tomorrowPlan,
      status,
    } = req.body;

    if (!subject || !topicsLearned || !activities || !practicalWork || !tomorrowPlan) {
      return res.status(400).json({ message: 'Please complete all required fields' });
    }

    const student = await Student.findById(req.student.id);
    if (!student) {
      return res.status(404).json({ message: 'Student account not found' });
    }

    const today = getTodayStr();
    const existingReport = await DailyReport.findOne({
      studentId: student._id,
      date: today,
    });

    if (existingReport && !student.allowResubmit) {
      return res.status(400).json({
        message:
          'You have already submitted your daily report for today. Ask your coordinator if resubmission is required.',
      });
    }

    let savedReport;
    if (existingReport && student.allowResubmit) {
      existingReport.subject = subject.trim();
      existingReport.topicsLearned = topicsLearned.trim();
      existingReport.activities = activities.trim();
      existingReport.practicalWork = practicalWork.trim();
      existingReport.challenges = challenges?.trim() || 'None';
      existingReport.tomorrowPlan = tomorrowPlan.trim();
      existingReport.status = status || 'In Progress';
      savedReport = await existingReport.save();

      // Re-lock after resubmission
      student.allowResubmit = false;
      await student.save();
    } else {
      savedReport = await DailyReport.create({
        studentId: student._id,
        teamId: student.teamId,
        date: today,
        subject: subject.trim(),
        topicsLearned: topicsLearned.trim(),
        activities: activities.trim(),
        practicalWork: practicalWork.trim(),
        challenges: challenges?.trim() || 'None',
        tomorrowPlan: tomorrowPlan.trim(),
        status: status || 'In Progress',
      });
    }

    res.status(201).json({
      message: 'Daily report submitted successfully',
      report: savedReport,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Duplicate daily report blocked for today.' });
    }
    res.status(500).json({ message: 'Failed to submit report', error: error.message });
  }
});

module.exports = router;
