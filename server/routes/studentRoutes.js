const express = require('express');
const bcrypt = require('bcryptjs');
const Student = require('../models/Student');
const Team = require('../models/Team');
const DailyReport = require('../models/DailyReport');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/students - Get all students with team details
router.get('/', protectAdmin, async (req, res) => {
  try {
    const students = await Student.find()
      .populate('teamId', 'name mentorName')
      .select('-password')
      .sort({ registerNumber: 1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch students', error: error.message });
  }
});

// POST /api/students - Add single student
router.post('/', protectAdmin, async (req, res) => {
  try {
    const { registerNumber, name, password, department, degree, yearOfStudy, teamId } = req.body;

    if (!registerNumber || !name || !department || !degree || !yearOfStudy || !teamId) {
      return res.status(400).json({ message: 'All fields except password are required' });
    }

    const formattedRegNo = registerNumber.trim().toUpperCase();
    const existing = await Student.findOne({ registerNumber: formattedRegNo });
    if (existing) {
      return res.status(400).json({ message: `Register Number ${formattedRegNo} already exists` });
    }

    const rawPassword = password && password.trim() ? password.trim() : 'student123';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const student = await Student.create({
      registerNumber: formattedRegNo,
      name: name.trim(),
      password: hashedPassword,
      department: department.trim(),
      degree: degree.trim(),
      yearOfStudy: yearOfStudy.trim(),
      teamId,
    });

    const populated = await Student.findById(student._id)
      .populate('teamId', 'name mentorName')
      .select('-password');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create student', error: error.message });
  }
});

// POST /api/students/bulk - Bulk import students from Excel rows
router.post('/bulk', protectAdmin, async (req, res) => {
  try {
    const { students } = req.body;
    if (!Array.isArray(students) || students.length === 0) {
      return res.status(400).json({ message: 'No valid student records found in file' });
    }

    const teams = await Team.find().lean();
    const teamMap = {};
    teams.forEach((t) => {
      teamMap[t.name.trim().toLowerCase()] = t._id;
    });

    let insertedCount = 0;
    const errors = [];

    for (let i = 0; i < students.length; i++) {
      const row = students[i];
      const rowNum = i + 2; // Excel row number (1-indexed + header)

      const regNo = String(row.registerNumber || '').trim().toUpperCase();
      const name = String(row.name || '').trim();
      const department = String(row.department || '').trim();
      const degree = String(row.degree || '').trim();
      const yearOfStudy = String(row.yearOfStudy || '').trim();
      const teamName = String(row.teamName || '').trim().toLowerCase();
      const rawPassword = String(row.password || '').trim() || 'student123';

      if (!regNo || !name || !department || !degree || !yearOfStudy || !teamName) {
        errors.push(`Row ${rowNum}: Missing required field(s)`);
        continue;
      }

      const matchedTeamId = teamMap[teamName];
      if (!matchedTeamId) {
        errors.push(`Row ${rowNum} (${regNo}): Team "${row.teamName}" not found`);
        continue;
      }

      const duplicate = await Student.findOne({ registerNumber: regNo });
      if (duplicate) {
        errors.push(`Row ${rowNum} (${regNo}): Register Number already exists`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(rawPassword, 10);
      await Student.create({
        registerNumber: regNo,
        name,
        password: hashedPassword,
        department,
        degree,
        yearOfStudy,
        teamId: matchedTeamId,
      });

      insertedCount++;
    }

    res.json({
      message: `Imported ${insertedCount} student(s)`,
      insertedCount,
      skippedCount: errors.length,
      errors,
    });
  } catch (error) {
    res.status(500).json({ message: 'Bulk import failed', error: error.message });
  }
});

// PUT /api/students/:id - Edit student details
router.put('/:id', protectAdmin, async (req, res) => {
  try {
    const { registerNumber, name, password, department, degree, yearOfStudy, teamId, allowResubmit } =
      req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (registerNumber) {
      const formattedRegNo = registerNumber.trim().toUpperCase();
      if (formattedRegNo !== student.registerNumber) {
        const exists = await Student.findOne({ registerNumber: formattedRegNo });
        if (exists) {
          return res.status(400).json({ message: `Register Number ${formattedRegNo} already in use` });
        }
        student.registerNumber = formattedRegNo;
      }
    }

    if (name) student.name = name.trim();
    if (department) student.department = department.trim();
    if (degree) student.degree = degree.trim();
    if (yearOfStudy) student.yearOfStudy = yearOfStudy.trim();
    if (teamId) student.teamId = teamId;
    if (typeof allowResubmit === 'boolean') student.allowResubmit = allowResubmit;

    if (password && password.trim()) {
      student.password = await bcrypt.hash(password.trim(), 10);
    }

    await student.save();

    const updated = await Student.findById(student._id)
      .populate('teamId', 'name mentorName')
      .select('-password');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update student', error: error.message });
  }
});

// PATCH /api/students/:id/toggle-resubmit - Quick toggle resubmission permission
router.patch('/:id/toggle-resubmit', protectAdmin, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    student.allowResubmit = !student.allowResubmit;
    await student.save();

    res.json({ _id: student._id, allowResubmit: student.allowResubmit });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle resubmission', error: error.message });
  }
});

// DELETE /api/students/:id - Delete student and their reports
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Student not found' });
    }
    await DailyReport.deleteMany({ studentId: req.params.id });
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete student', error: error.message });
  }
});

module.exports = router;
