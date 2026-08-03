const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const { protect } = require('../middleware/authMiddleware');

// @POST /api/progress/lesson — mark a lesson as complete
router.post('/lesson', protect, async (req, res) => {
  try {
    const { courseId, lessonId } = req.body;
    if (!courseId || !lessonId) {
      return res.status(400).json({ message: 'courseId and lessonId are required' });
    }

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    let progress = await Progress.findOne({ user: req.user._id, course: courseId });
    if (!progress) {
      return res.status(403).json({ message: 'Not enrolled in this course' });
    }

    // Check if already completed
    const alreadyDone = progress.completedLessons.some(
      l => l.lessonId.toString() === lessonId.toString()
    );

    if (!alreadyDone) {
      progress.completedLessons.push({ lessonId, completedAt: new Date() });
    }

    // Recalculate percentage
    const totalLessons = course.lessons.length;
    const completedCount = progress.completedLessons.length;
    progress.progressPercentage = totalLessons > 0
      ? Math.round((completedCount / totalLessons) * 100)
      : 0;

    // Check if course completed
    if (progress.progressPercentage === 100) {
      progress.completionStatus = 'completed';
      progress.completedAt = new Date();
    } else {
      progress.completionStatus = 'in_progress';
    }

    progress.lastAccessedAt = new Date();
    await progress.save();

    res.json({ progress });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating progress' });
  }
});

// @GET /api/progress/all — get all progress records for user
router.get('/all', protect, async (req, res) => {
  try {
    const progressList = await Progress.find({ user: req.user._id })
      .populate('course', 'title image category level duration lessons instructor');
    res.json({ progress: progressList });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @GET /api/progress/:courseId — get progress for specific course
router.get('/:courseId', protect, async (req, res) => {
  try {
    const progress = await Progress.findOne({
      user: req.user._id,
      course: req.params.courseId
    });
    res.json({ progress });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;