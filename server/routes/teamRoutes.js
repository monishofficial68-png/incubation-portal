const express = require('express');
const Team = require('../models/Team');
const Student = require('../models/Student');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/teams - Get all teams with member count & member list
router.get('/', protectAdmin, async (req, res) => {
  try {
    const teams = await Team.find().sort({ createdAt: 1 }).lean();
    const students = await Student.find()
      .select('name registerNumber department degree yearOfStudy teamId')
      .lean();

    const teamsWithMembers = teams.map((team) => {
      const members = students.filter(
        (s) => s.teamId && s.teamId.toString() === team._id.toString()
      );
      return {
        ...team,
        studentCount: members.length,
        members,
      };
    });

    res.json(teamsWithMembers);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch teams', error: error.message });
  }
});

// POST /api/teams - Create a new team
router.post('/', protectAdmin, async (req, res) => {
  try {
    const { name, description, mentorName } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Team name is required' });
    }

    const exists = await Team.findOne({ name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } });
    if (exists) {
      return res.status(400).json({ message: 'Team with this name already exists' });
    }

    const team = await Team.create({
      name: name.trim(),
      description: description?.trim() || '',
      mentorName: mentorName?.trim() || '',
    });

    res.status(201).json({ ...team.toObject(), studentCount: 0, members: [] });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create team', error: error.message });
  }
});

// PUT /api/teams/:id - Edit team details
router.put('/:id', protectAdmin, async (req, res) => {
  try {
    const { name, description, mentorName } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Team name is required' });
    }

    const updated = await Team.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        description: description?.trim() || '',
        mentorName: mentorName?.trim() || '',
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Team not found' });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update team', error: error.message });
  }
});

// DELETE /api/teams/:id - Delete a team
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    const assignedCount = await Student.countDocuments({ teamId: req.params.id });
    if (assignedCount > 0) {
      return res.status(400).json({
        message: `Cannot delete team: ${assignedCount} student(s) are still assigned to this team.`,
      });
    }

    const deleted = await Team.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Team not found' });
    }

    res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete team', error: error.message });
  }
});

module.exports = router;
