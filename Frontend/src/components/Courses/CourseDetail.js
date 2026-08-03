import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { coursesAPI, progressAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './CourseDetail.css';

const CourseDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [activeLesson, setActiveLesson] = useState(null);
  const [marking, setMarking] = useState(false);
  const [message, setMessage] = useState('');

  const isEnrolled = user?.enrolledCourses?.includes(id) || progress;

  useEffect(() => {
    const load = async () => {
      try {
        const [courseRes, progressRes] = await Promise.all([
          coursesAPI.getOne(id),
          user ? progressAPI.getCourse(id).catch(() => ({ data: { progress: null } })) : Promise.resolve({ data: { progress: null } })
        ]);
        setCourse(courseRes.data.course);
        setProgress(progressRes.data.progress);
        if (courseRes.data.course.lessons?.length > 0) {
          setActiveLesson(courseRes.data.course.lessons[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, user]);

  const handleEnroll = async () => {
    if (!user) { navigate('/login'); return; }
    setEnrolling(true);
    try {
      await coursesAPI.enroll(id);
      setMessage('🎉 Successfully enrolled!');
      const progressRes = await progressAPI.getCourse(id);
      setProgress(progressRes.data.progress || { progressPercentage: 0, completedLessons: [], completionStatus: 'in_progress' });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Enrollment failed');
    } finally {
      setEnrolling(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!activeLesson) return;
    setMarking(true);
    try {
      const res = await progressAPI.completeLesson({ courseId: id, lessonId: activeLesson._id });
      setProgress(prev => ({
        ...prev,
        progressPercentage: res.data.progress.progressPercentage,
        completionStatus: res.data.progress.completionStatus,
        completedLessons: [...(prev?.completedLessons || []), { lessonId: activeLesson._id }]
      }));
      setMessage(`✅ "${activeLesson.title}" marked as complete!`);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to update progress');
    } finally {
      setMarking(false);
    }
  };

  const isLessonCompleted = (lessonId) =>
    progress?.completedLessons?.some(l => l.lessonId === lessonId || l.lessonId?.toString() === lessonId?.toString());

  if (loading) return <div className="loading-container"><div className="spinner" /><p>Loading course...</p></div>;
  if (!course) return <div className="container" style={{padding: '60px 0', textAlign: 'center'}}><h2>Course not found</h2><Link to="/courses" className="btn btn-primary" style={{marginTop: '16px'}}>Browse Courses</Link></div>;

  return (
    <div className="course-detail">
      {/* Header */}
      <div className="course-detail-header">
        <div className="container">
          <div className="course-detail-header-inner">
            <div className="course-detail-info">
              <div className="breadcrumb">
                <Link to="/courses">Courses</Link> / <span>{course.category}</span>
              </div>
              <h1>{course.title}</h1>
              <p className="course-detail-desc">{course.description}</p>
              <div className="course-detail-meta">
                <span>⭐ {course.rating?.toFixed(1)} rating</span>
                <span>👥 {course.enrolledCount?.toLocaleString()} learners</span>
                <span>📖 {course.lessons?.length} lessons</span>
                <span>⏱ {course.duration}h total</span>
                <span>📊 {course.level}</span>
              </div>
              <div className="course-instructor-info">
                <div className="instructor-avatar">{course.instructor?.charAt(0)}</div>
                <div>
                  <div className="instructor-name">👩‍🏫 {course.instructor}</div>
                  {course.instructorBio && <div className="instructor-bio">{course.instructorBio}</div>}
                </div>
              </div>
            </div>
            <div className="course-enroll-card">
              <img
                src={course.image}
                alt={course.title}
                className="enroll-card-img"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400'; }}
              />
              <div className="enroll-card-body">
                {progress ? (
                  <>
                    <div className="enrolled-status">✅ You're enrolled</div>
                    <div className="progress-bar" style={{marginBottom: '8px'}}>
                      <div className="progress-fill" style={{ width: `${progress.progressPercentage}%` }} />
                    </div>
                    <div className="progress-pct">{progress.progressPercentage}% complete</div>
                    {progress.completionStatus === 'completed' && (
                      <div className="certificate-badge">🏆 Certificate Earned!</div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="enroll-price">{course.isFree ? 'Free' : `$${course.price}`}</div>
                    <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleEnroll} disabled={enrolling}>
                      {enrolling ? '⏳ Enrolling...' : '🚀 Enroll Now — It\'s Free'}
                    </button>
                    <p className="enroll-note">Full lifetime access • Certificate included</p>
                  </>
                )}
                {message && <div className="alert alert-success" style={{marginTop: '12px'}}>{message}</div>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container course-content-layout">
        {/* Lesson Player */}
        <div className="lesson-area">
          {activeLesson ? (
            <div className="lesson-player">
              <div className="lesson-player-header">
                <h2>{activeLesson.title}</h2>
                <div className="lesson-type-badge">
                  {activeLesson.type === 'video' ? '🎬 Video' : activeLesson.type === 'quiz' ? '📝 Quiz' : '📖 Reading'}
                </div>
              </div>
              
              {activeLesson.videoUrl ? (
                <div className="video-container">
                  <iframe src={activeLesson.videoUrl} title={activeLesson.title} allowFullScreen />
                </div>
              ) : (
                <div className="lesson-content-body">
                  {activeLesson.description && <p className="lesson-description">{activeLesson.description}</p>}
                  <div className="lesson-text-content">
                    {activeLesson.content || 'Lesson content will appear here. This is where video or text content for the lesson is displayed.'}
                  </div>
                </div>
              )}

              {progress && (
                <div className="lesson-actions">
                  {isLessonCompleted(activeLesson._id) ? (
                    <button className="btn btn-ghost" disabled>✅ Completed</button>
                  ) : (
                    <button className="btn btn-primary" onClick={handleMarkComplete} disabled={marking}>
                      {marking ? '⏳ Saving...' : '✓ Mark as Complete'}
                    </button>
                  )}
                  {message && <span className="lesson-message">{message}</span>}
                </div>
              )}
            </div>
          ) : (
            <div className="no-lesson">
              <p>Select a lesson to begin</p>
            </div>
          )}

          {/* Tags */}
          {course.tags?.length > 0 && (
            <div className="course-tags">
              {course.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          )}
        </div>

        {/* Lesson List */}
        <aside className="lessons-sidebar">
          <div className="lessons-sidebar-header">
            <h3>Course Content</h3>
            <span>{course.lessons?.length} lessons</span>
          </div>
          <div className="lessons-list">
            {course.lessons?.sort((a, b) => a.order - b.order).map((lesson, i) => {
              const completed = isLessonCompleted(lesson._id);
              const isActive = activeLesson?._id === lesson._id;
              const canAccess = progress || lesson.isPreview;
              return (
                <div
                  key={lesson._id}
                  className={`lesson-item ${isActive ? 'active' : ''} ${completed ? 'completed' : ''} ${!canAccess ? 'locked' : ''}`}
                  onClick={() => canAccess && setActiveLesson(lesson)}
                >
                  <div className="lesson-number">
                    {completed ? '✅' : canAccess ? `${i + 1}` : '🔒'}
                  </div>
                  <div className="lesson-info">
                    <div className="lesson-name">{lesson.title}</div>
                    <div className="lesson-meta">
                      {lesson.type === 'video' ? '🎬' : '📖'} 
                      {lesson.duration > 0 ? ` ${lesson.duration} min` : ' Reading'}
                      {lesson.isPreview && <span className="preview-tag">Preview</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {!progress && (
            <div className="lessons-enroll-prompt">
              <p>Enroll to access all lessons</p>
              <button className="btn btn-primary btn-sm" onClick={handleEnroll} disabled={enrolling}>
                {enrolling ? '...' : 'Enroll Free'}
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default CourseDetail;