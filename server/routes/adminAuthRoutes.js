const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/admin/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: admin._id, role: 'admin', email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        academicYear: admin.academicYear,
        dailyDeadline: admin.dailyDeadline || '20:00',
        allowWeekendSubmissions: admin.allowWeekendSubmissions ?? true,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/admin/profile - Screen 16: Get coordinator profile & settings
router.get('/profile', protectAdmin, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select('-password');
    if (!admin) return res.status(404).json({ message: 'Admin not found' });
    res.json(admin);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load profile', error: error.message });
  }
});

// PUT /api/admin/profile - Screen 16: Update profile, academic year & reporting config
router.put('/profile', protectAdmin, async (req, res) => {
  try {
    const { name, email, academicYear, dailyDeadline, allowWeekendSubmissions } = req.body;
    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(404).json({ message: 'Admin not found' });

    if (name) admin.name = name.trim();
    if (email) admin.email = email.toLowerCase().trim();
    if (academicYear) admin.academicYear = academicYear.trim();
    if (dailyDeadline) admin.dailyDeadline = dailyDeadline;
    if (typeof allowWeekendSubmissions === 'boolean') {
      admin.allowWeekendSubmissions = allowWeekendSubmissions;
    }

    await admin.save();

    res.json({
      message: 'Settings updated successfully',
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        academicYear: admin.academicYear,
        dailyDeadline: admin.dailyDeadline,
        allowWeekendSubmissions: admin.allowWeekendSubmissions,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update settings', error: error.message });
  }
});

// PUT /api/admin/change-password - Screen 16: Change admin password
router.put('/change-password', protectAdmin, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(404).json({ message: 'Admin not found' });

    const isMatch = await bcrypt.compare(currentPassword, admin.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    admin.password = await bcrypt.hash(newPassword, 10);
    await admin.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to change password', error: error.message });
  }
});

module.exports = router;
