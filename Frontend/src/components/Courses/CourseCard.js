import React from 'react';
import { Link } from 'react-router-dom';
import './CourseCard.css';

const levelColors = {
  'Beginner': 'badge-success',
  'Intermediate': 'badge-warning',
  'Advanced': 'badge-primary'
};

const CourseCard = ({ course, progress }) => {
  return (
    <div className="course-card card">
      <div className="course-image-wrap">
        <img
          src={course.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'}
          alt={course.title}
          className="course-image"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400'; }}
        />
        <div className="course-image-overlay">
          <span className={`badge ${levelColors[course.level] || 'badge-secondary'}`}>
            {course.level}
          </span>
        </div>
      </div>

      <div className="course-body">
        <div className="course-category">{course.category}</div>
        <h3 className="course-title">{course.title}</h3>
        <p className="course-desc">{course.shortDescription || course.description?.slice(0, 90) + '...'}</p>

        <div className="course-meta">
          <span className="course-instructor">👩‍🏫 {course.instructor}</span>
          <span className="course-duration">⏱ {course.duration}h</span>
        </div>

        {/* Progress bar if enrolled */}
        {progress && (
          <div className="course-progress-wrap">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress.percentage}%` }} />
            </div>
            <div className="progress-info">
              <span>{progress.percentage}% complete</span>
              {progress.status === 'completed' && <span className="badge badge-success">✓ Done</span>}
            </div>
          </div>
        )}

        <div className="course-footer">
          <div className="course-stats">
            {course.rating > 0 && <span>⭐ {course.rating.toFixed(1)}</span>}
            <span>👥 {course.enrolledCount?.toLocaleString()}</span>
            <span>📖 {course.lessons?.length || 0} lessons</span>
          </div>
          <Link to={`/courses/${course._id}`} className="btn btn-primary btn-sm">
            {progress ? 'Continue' : 'View Course'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;