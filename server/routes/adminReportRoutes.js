const express = require('express');
const Team = require('../models/Team');
const Student = require('../models/Student');
const DailyReport = require('../models/DailyReport');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Helper to get YYYY-MM-DD in local time
const getTodayStr = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().split('T')[0];
};

// GET /api/admin/dashboard-stats - Screen 08: KPI cards, 7-day chart, team stats, recent reports
router.get('/dashboard-stats', protectAdmin, async (req, res) => {
  try {
    const targetDate = req.query.date || getTodayStr();

    const [teams, students, todayReports, allReports] = await Promise.all([
      Team.find().sort({ createdAt: 1 }).lean(),
      Student.find().select('name registerNumber teamId').lean(),
      DailyReport.find({ date: targetDate }).lean(),
      DailyReport.find()
        .populate('studentId', 'name registerNumber department degree')
        .populate('teamId', 'name')
        .sort({ date: -1, createdAt: -1 })
        .lean(),
    ]);

    const totalTeams = teams.length;
    const totalStudents = students.length;
    const submittedToday = todayReports.length;
    const pendingSubmissions = Math.max(0, totalStudents - submittedToday);

    // Last 7 days activity for Recharts
    const weeklyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(targetDate + 'T00:00:00');
      d.setDate(d.getDate() - i);
      const offset = d.getTimezoneOffset() * 60000;
      const dateStr = new Date(d - offset).toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
      const shortDate = dateStr.slice(5); // MM-DD

      const count = allReports.filter((r) => r.date === dateStr).length;
      weeklyActivity.push({
        date: dateStr,
        label: `${dayLabel} (${shortDate})`,
        reports: count,
        pending: Math.max(0, totalStudents - count),
      });
    }

    // Team-wise submission statistics
    const teamStats = teams.map((team) => {
      const teamMembers = students.filter(
        (s) => s.teamId && s.teamId.toString() === team._id.toString()
      );
      const teamTodayReports = todayReports.filter(
        (r) => r.teamId && r.teamId.toString() === team._id.toString()
      );
      const teamTotalReports = allReports.filter(
        (r) => r.teamId && r.teamId._id.toString() === team._id.toString()
      );

      const memberCount = teamMembers.length;
      const todayCount = teamTodayReports.length;
      const rate = memberCount > 0 ? Math.round((todayCount / memberCount) * 100) : 0;

      return {
        _id: team._id,
        name: team.name,
        mentorName: team.mentorName || 'Unassigned',
        memberCount,
        submittedToday: todayCount,
        pendingToday: Math.max(0, memberCount - todayCount),
        totalReports: teamTotalReports.length,
        completionRate: rate,
      };
    });

    // Recent 8 submissions
    const recentSubmissions = allReports.slice(0, 8);

    res.json({
      date: targetDate,
      kpis: {
        totalTeams,
        totalStudents,
        submittedToday,
        pendingSubmissions,
      },
      weeklyActivity,
      teamStats,
      recentSubmissions,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load dashboard stats', error: error.message });
  }
});

// GET /api/admin/reports - Screen 11: Filter all submitted reports
router.get('/reports', protectAdmin, async (req, res) => {
  try {
    const { date, teamId, status, search } = req.query;
    const filter = {};

    if (date) filter.date = date;
    if (teamId && teamId !== 'ALL') filter.teamId = teamId;
    if (status && status !== 'ALL') filter.status = status;

    let reports = await DailyReport.find(filter)
      .populate('studentId', 'name registerNumber department degree yearOfStudy')
      .populate('teamId', 'name mentorName')
      .sort({ date: -1, createdAt: -1 })
      .lean();

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      reports = reports.filter(
        (r) =>
          r.studentId?.registerNumber?.toLowerCase().includes(q) ||
          r.studentId?.name?.toLowerCase().includes(q) ||
          r.subject?.toLowerCase().includes(q) ||
          r.topicsLearned?.toLowerCase().includes(q)
      );
    }

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch reports', error: error.message });
  }
});

// GET /api/admin/reports/:id - Screen 12: Individual complete report details
router.get('/reports/:id', protectAdmin, async (req, res) => {
  try {
    const report = await DailyReport.findById(req.params.id)
      .populate('studentId', 'name registerNumber department degree yearOfStudy')
      .populate('teamId', 'name mentorName description')
      .lean();

    if (!report) {
      return res.status(404).json({ message: 'Daily report not found' });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load report details', error: error.message });
  }
});

// GET /api/admin/analytics - Screen 13: Weekly/Monthly Analytics & Subject Stats
router.get('/analytics', protectAdmin, async (req, res) => {
  try {
    const days = parseInt(req.query.days, 10) || 7;
    const todayStr = getTodayStr();

    const startDateObj = new Date(todayStr + 'T00:00:00');
    startDateObj.setDate(startDateObj.getDate() - (days - 1));
    const offset = startDateObj.getTimezoneOffset() * 60000;
    const startDateStr = new Date(startDateObj - offset).toISOString().split('T')[0];

    const [teams, students, reports] = await Promise.all([
      Team.find().sort({ name: 1 }).lean(),
      Student.find().populate('teamId', 'name').select('-password').lean(),
      DailyReport.find({ date: { $gte: startDateStr, $lte: todayStr } })
        .populate('studentId', 'name registerNumber department degree')
        .populate('teamId', 'name')
        .lean(),
    ]);

    // 1. Daily trend across selected window (7 or 30 days)
    const dailyTrend = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(todayStr + 'T00:00:00');
      d.setDate(d.getDate() - i);
      const dOffset = d.getTimezoneOffset() * 60000;
      const dStr = new Date(d - dOffset).toISOString().split('T')[0];
      const count = reports.filter((r) => r.date === dStr).length;
      dailyTrend.push({
        date: dStr,
        label: dStr.slice(5), // MM-DD
        submissions: count,
      });
    }

    // 2. Team-wise performance
    const teamPerformance = teams.map((team) => {
      const memberCount = students.filter(
        (s) => s.teamId && s.teamId._id.toString() === team._id.toString()
      ).length;
      const teamReports = reports.filter(
        (r) => r.teamId && r.teamId._id.toString() === team._id.toString()
      );
      const completedCount = teamReports.filter((r) => r.status === 'Completed').length;
      const expectedTotal = memberCount * days;
      const consistency =
        expectedTotal > 0 ? Math.min(100, Math.round((teamReports.length / expectedTotal) * 100)) : 0;

      return {
        teamName: team.name,
        members: memberCount,
        totalReports: teamReports.length,
        completedTasks: completedCount,
        consistency,
      };
    });

    // 3. Subject / Technology distribution
    const subjectMap = {};
    reports.forEach((r) => {
      const subj = (r.subject || 'Other').trim();
      subjectMap[subj] = (subjectMap[subj] || 0) + 1;
    });
    const subjectStats = Object.entries(subjectMap)
      .map(([subject, count]) => ({ subject, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // 4. Status breakdown
    const statusStats = [
      { name: 'Completed', value: reports.filter((r) => r.status === 'Completed').length },
      { name: 'In Progress', value: reports.filter((r) => r.status === 'In Progress').length },
      { name: 'Pending', value: reports.filter((r) => r.status === 'Pending').length },
    ];

    // 5. Student-wise learning activity summary
    const studentPerformance = students
      .map((s) => {
        const sReports = reports.filter(
          (r) => r.studentId && r.studentId._id.toString() === s._id.toString()
        );
        const completed = sReports.filter((r) => r.status === 'Completed').length;
        const subjects = [...new Set(sReports.map((r) => r.subject))].slice(0, 2).join(', ');
        return {
          _id: s._id,
          registerNumber: s.registerNumber,
          name: s.name,
          teamName: s.teamId?.name || 'Unassigned',
          reportsCount: sReports.length,
          completedCount: completed,
          recentSubjects: subjects || '—',
          consistency: Math.min(100, Math.round((sReports.length / days) * 100)),
        };
      })
      .sort((a, b) => b.reportsCount - a.reportsCount);

    res.json({
      days,
      totalReportsInRange: reports.length,
      dailyTrend,
      teamPerformance,
      subjectStats,
      statusStats,
      studentPerformance,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to generate analytics', error: error.message });
  }
});

// GET /api/admin/export-data - Screen 14: Export filtered reports for Excel/PDF
router.get('/export-data', protectAdmin, async (req, res) => {
  try {
    const { startDate, endDate, teamId, studentId } = req.query;
    const filter = {};

    if (startDate && endDate) {
      filter.date = { $gte: startDate, $lte: endDate };
    } else if (startDate) {
      filter.date = { $gte: startDate };
    } else if (endDate) {
      filter.date = { $lte: endDate };
    }

    if (teamId && teamId !== 'ALL') filter.teamId = teamId;
    if (studentId && studentId !== 'ALL') filter.studentId = studentId;

    const reports = await DailyReport.find(filter)
      .populate('studentId', 'name registerNumber department degree yearOfStudy')
      .populate('teamId', 'name mentorName')
      .sort({ date: -1, createdAt: -1 })
      .lean();

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch export data', error: error.message });
  }
});

module.exports = router;
