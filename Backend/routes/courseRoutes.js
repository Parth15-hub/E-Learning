const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Progress = require('../models/Progress');
const User = require('../models/User');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

// @GET /api/courses — get all published courses
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { category, level, search, limit = 12, page = 1 } = req.query;
    const filter = { isPublished: true };

    if (category) filter.category = category;
    if (level) filter.level = level;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const total = await Course.countDocuments(filter);
    const courses = await Course.find(filter)
      .select('-lessons.content')
      .sort({ enrolledCount: -1, createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json({
      courses,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit))
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching courses' });
  }
});

// @GET /api/courses/:id — get single course
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    // If not enrolled, hide locked lesson content
    let courseObj = course.toObject();
    if (req.user) {
      const progress = await Progress.findOne({ user: req.user._id, course: course._id });
      if (!progress) {
        courseObj.lessons = courseObj.lessons.map(l => ({
          ...l,
          content: l.isPreview ? l.content : undefined,
          videoUrl: l.isPreview ? l.videoUrl : undefined
        }));
      }
    } else {
      courseObj.lessons = courseObj.lessons.map(l => ({
        ...l,
        content: l.isPreview ? l.content : undefined,
        videoUrl: l.isPreview ? l.videoUrl : undefined
      }));
    }

    res.json({ course: courseObj });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching course' });
  }
});

// @POST /api/courses/:id/enroll — enroll in a course
router.post('/:id/enroll', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const alreadyEnrolled = req.user.enrolledCourses.includes(course._id);
    if (alreadyEnrolled) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    // Add course to user's enrolled list
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { enrolledCourses: course._id }
    });

    // Create progress record
    const progress = await Progress.create({
      user: req.user._id,
      course: course._id,
      completedLessons: [],
      progressPercentage: 0,
      completionStatus: 'in_progress'
    });

    // Increment enrolled count
    await Course.findByIdAndUpdate(course._id, { $inc: { enrolledCount: 1 } });

    res.status(201).json({ message: 'Successfully enrolled', progress });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }
    res.status(500).json({ message: 'Server error during enrollment' });
  }
});

// @GET /api/courses/:id/progress — get progress for a course
router.get('/:id/progress', protect, async (req, res) => {
  try {
    const progress = await Progress.findOne({ user: req.user._id, course: req.params.id });
    res.json({ progress });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;