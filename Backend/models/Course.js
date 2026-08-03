const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  content: { type: String, default: '' },
  videoUrl: { type: String, default: '' },
  duration: { type: Number, default: 0 }, // minutes
  type: { type: String, enum: ['video', 'reading', 'quiz'], default: 'video' },
  order: { type: Number, required: true },
  isPreview: { type: Boolean, default: false }
}, { _id: true });

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: 120
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: 2000
  },
  shortDescription: {
    type: String,
    maxlength: 200
  },
  instructor: {
    type: String,
    required: true
  },
  instructorBio: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    required: true,
    enum: ['Web Development', 'Data Science', 'Design', 'AI/ML', 'Mobile Dev', 'Marketing', 'DevOps', 'Cybersecurity', 'Business', 'Other']
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  image: {
    type: String,
    default: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'
  },
  lessons: [lessonSchema],
  duration: {
    type: Number,
    default: 0 // total hours
  },
  price: {
    type: Number,
    default: 0
  },
  isFree: {
    type: Boolean,
    default: true
  },
  tags: [String],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  ratingCount: {
    type: Number,
    default: 0
  },
  enrolledCount: {
    type: Number,
    default: 0
  },
  isPublished: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Auto-generate slug from title
courseSchema.pre('save', function (next) {
  if (this.isModified('title') || !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, '')
      .replace(/\s+/g, '-')
      + '-' + Date.now();
  }
  next();
});

module.exports = mongoose.model('Course', courseSchema);