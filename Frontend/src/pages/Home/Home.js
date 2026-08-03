import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { coursesAPI } from '../../utils/api';
import CourseCard from '../../components/Courses/CourseCard';
import './Home.css';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [featuredCourses, setFeaturedCourses] = useState([]);

  useEffect(() => {
    coursesAPI.getAll({ limit: 3 }).then(res => setFeaturedCourses(res.data.courses || []));
  }, []);

  const stats = [
    { value: '10,000+', label: 'Active Learners' },
    { value: '200+', label: 'Expert Courses' },
    { value: '50+', label: 'Top Instructors' },
    { value: '95%', label: 'Satisfaction Rate' }
  ];

  const categories = [
    { icon: '💻', name: 'Web Development', count: '45 courses' },
    { icon: '📊', name: 'Data Science', count: '32 courses' },
    { icon: '🎨', name: 'Design', count: '28 courses' },
    { icon: '🤖', name: 'AI/ML', count: '20 courses' },
    { icon: '📱', name: 'Mobile Dev', count: '18 courses' },
    { icon: '📈', name: 'Marketing', count: '22 courses' }
  ];

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="container hero-content">
          <div className="hero-text fade-in">
            <div className="hero-badge">🎓 Learn. Grow. Succeed.</div>
            <h1 className="hero-title">
              Master New Skills with
              <span className="hero-highlight"> Expert-Led</span> Courses
            </h1>
            <p className="hero-desc">
              Join thousands of learners advancing their careers with our world-class 
              courses. From beginner to expert — at your own pace.
            </p>
            <div className="hero-cta">
              {user ? (
                <button className="btn btn-primary btn-lg" onClick={() => navigate('/dashboard')}>
                  Go to Dashboard →
                </button>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    Start Learning Free →
                  </Link>
                  <Link to="/courses" className="btn btn-outline btn-lg">
                    Browse Courses
                  </Link>
                </>
              )}
            </div>
            <div className="hero-social-proof">
              <div className="avatars">
                {['A', 'B', 'C', 'D'].map(l => (
                  <div key={l} className="mini-avatar">{l}</div>
                ))}
              </div>
              <p><strong>10,000+</strong> learners already enrolled</p>
            </div>
          </div>
          <div className="hero-visual fade-in">
            <div className="hero-card">
              <div className="hero-card-header">
                <span>🎯</span>
                <span>Your Learning Path</span>
              </div>
              <div className="hero-progress-items">
                {[
                  { label: 'HTML & CSS Basics', pct: 100 },
                  { label: 'JavaScript Fundamentals', pct: 75 },
                  { label: 'React.js Mastery', pct: 40 },
                  { label: 'Node.js Backend', pct: 10 }
                ].map((item, i) => (
                  <div key={i} className="hero-progress-item">
                    <div className="hero-progress-label">
                      <span>{item.label}</span>
                      <span>{item.pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="hero-card-footer">
                <span>🏆 2 certificates earned</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, i) => (
              <div key={i} className="stat-item">
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Explore Categories</h2>
            <p>Find the perfect course for your learning goals</p>
          </div>
          <div className="categories-grid">
            {categories.map((cat, i) => (
              <Link
                to={`/courses?category=${encodeURIComponent(cat.name)}`}
                key={i}
                className="category-card"
              >
                <div className="category-icon">{cat.icon}</div>
                <div className="category-name">{cat.name}</div>
                <div className="category-count">{cat.count}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      {featuredCourses.length > 0 && (
        <section className="section featured-section">
          <div className="container">
            <div className="section-header">
              <h2>Featured Courses</h2>
              <Link to="/courses" className="btn btn-outline btn-sm">View All →</Link>
            </div>
            <div className="grid-3">
              {featuredCourses.map(course => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why EduCraft */}
      <section className="section why-section">
        <div className="container">
          <div className="section-header">
            <h2>Why Choose EduCraft?</h2>
            <p>Everything you need to learn and grow</p>
          </div>
          <div className="features-grid">
            {[
              { icon: '🎯', title: 'Personalized Learning', desc: 'Our onboarding wizard tailors course recommendations to your interests and skill level.' },
              { icon: '📈', title: 'Track Your Progress', desc: 'Visual progress tracking and completion certificates to keep you motivated.' },
              { icon: '👩‍🏫', title: 'Expert Instructors', desc: 'Learn from industry professionals with real-world experience in their fields.' },
              { icon: '⚡', title: 'Learn at Your Pace', desc: 'Access courses 24/7. Pause, rewind, and learn whenever it suits you.' },
              { icon: '🏆', title: 'Earn Certificates', desc: 'Get recognized certificates upon course completion to showcase your skills.' },
              { icon: '🌍', title: 'Growing Community', desc: 'Join a global community of learners and experts sharing knowledge.' }
            ].map((feat, i) => (
              <div key={i} className="feature-card">
                <div className="feature-icon">{feat.icon}</div>
                <h3>{feat.title}</h3>
                <p>{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Start Your Learning Journey?</h2>
            <p>Join thousands of learners and unlock your potential today.</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-lg">
                Get Started — It's Free
              </Link>
              <Link to="/courses" className="btn btn-outline btn-lg">
                Explore Courses
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-inner">
            <div className="footer-brand">
              <span>📚</span>
              <span className="brand-name">EduCraft</span>
            </div>
            <p className="footer-copy">© 2024 EduCraft. Built for learners, by learners.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;