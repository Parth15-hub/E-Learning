const express = require('express');
const router = express.Router();
const Onboarding = require('../models/Onboarding');
const Course = require('../models/Course');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// @GET /api/onboarding/status
router.get('/status', protect, async (req, res) => {
  try {
    let onboarding = await Onboarding.findOne({ user: req.user._id }).populate('recommendedCourses');
    if (!onboarding) {
      onboarding = await Onboarding.create({ user: req.user._id });
    }
    res.json({ onboarding });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching onboarding status' });
  }
});

// @POST /api/onboarding/step
router.post('/step', protect, async (req, res) => {
  try {
    const { currentStep, interests, experienceLevel, learningGoal } = req.body;
    const updates = {};

    if (currentStep !== undefined) updates.currentStep = currentStep;
    if (Array.isArray(interests)) updates.interests = interests;
    if (experienceLevel) updates.experienceLevel = experienceLevel;
    if (learningGoal) updates.learningGoal = learningGoal;

    let recommendedCourses = [];
    if (Array.isArray(interests) && interests.length > 0) {
      recommendedCourses = await Course.find({
        isPublished: true,
        category: { $in: interests.map(item => item === 'Mobile Development' ? 'Mobile Dev' : item) }
      }).limit(6);
      updates.recommendedCourses = recommendedCourses.map(course => course._id);
    }

    const onboarding = await Onboarding.findOneAndUpdate(
      { user: req.user._id },
      updates,
      { new: true, upsert: true, runValidators: true }
    ).populate('recommendedCourses');

    res.json({ onboarding, recommendedCourses: onboarding.recommendedCourses });
  } catch (err) {
    res.status(500).json({ message: 'Server error saving onboarding step' });
  }
});

// @POST /api/onboarding/complete
router.post('/complete', protect, async (req, res) => {
  try {
    const onboarding = await Onboarding.findOneAndUpdate(
      { user: req.user._id },
      { completed: true, completedAt: new Date(), currentStep: 5 },
      { new: true, upsert: true }
    ).populate('recommendedCourses');

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { onboardingCompleted: true },
      { new: true }
    );

    res.json({ message: 'Onboarding completed', onboarding, user });
  } catch (err) {
    res.status(500).json({ message: 'Server error completing onboarding' });
  }
});

module.exports = router;
