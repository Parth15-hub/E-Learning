const mongoose = require('mongoose');

const onboardingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  currentStep: {
    type: Number,
    default: 1
  },
  interests: [{
    type: String,
    enum: ['Web Development', 'Data Science', 'Mobile Development', 'Design', 'Business', 'Marketing', 'DevOps', 'AI/ML', 'Cybersecurity']
  }],
  experienceLevel: {
    type: String,
    enum: ['complete_beginner', 'some_experience', 'intermediate', 'advanced'],
    default: 'complete_beginner'
  },
  learningGoal: {
    type: String,
    enum: ['career_change', 'skill_upgrade', 'hobby', 'freelancing'],
    default: 'skill_upgrade'
  },
  recommendedCourses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  completed: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Onboarding', onboardingSchema);