const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// @GET /api/dashboard
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('enrolledCourses');
    const progressRecords = await Progress.find({ user: req.user._id })
      .populate('course', 'title image category level duration lessons instructor enrolledCount rating shortDescription description');

    const enrolledCourses = progressRecords.map(record => ({
      _id: record._id,
      course: record.course,
      completedLessons: record.completedLessons,
      progressPercentage: record.progressPercentage,
      completionStatus: record.completionStatus,
      lastAccessedAt: record.lastAccessedAt
    }));

    const enrolledCount = progressRecords.length;
    const completedCount = progressRecords.filter(record => record.completionStatus === 'completed').length;
    const totalProgress = progressRecords.reduce((sum, record) => sum + (record.progressPercentage || 0), 0);
    const totalLessonsCompleted = progressRecords.reduce((sum, record) => sum + record.completedLessons.length, 0);

    res.json({
      user,
      enrolledCourses,
      stats: {
        enrolledCount,
        completedCount,
        averageProgress: enrolledCount ? Math.round(totalProgress / enrolledCount) : 0,
        totalLessonsCompleted
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error loading dashboard' });
  }
});

module.exports = router;
