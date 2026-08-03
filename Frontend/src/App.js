import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar/Navbar";
import Home from "./pages/Home/Home";
import AuthPage from "./pages/Auth/AuthPage";
import CourseDetail from "./components/Courses/CourseDetail";
import CourseCard from "./components/Courses/CourseCard";
import OnboardingWizard from "./components/Onboarding/OnboardingWizard";
import { coursesAPI, dashboardAPI, adminAPI } from "./utils/api";
import "./global.css";

const LoadingScreen = () => (
  <div className="loading-container" style={{ minHeight: "70vh" }}>
    <div className="spinner" />
    <p>Loading EduCraft...</p>
  </div>
);

const ProtectedRoute = ({
  children,
  adminOnly = false,
  instructorOnly = false
}) => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  if (instructorOnly && user.role !== "instructor") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    level: ""
  });

  const loadCourses = async () => {
    setLoading(true);
    setError("");

    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value)
      );

      const res = await coursesAPI.getAll(params);
      setCourses(res.data.courses || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load courses. Make sure backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    loadCourses();
  };

  return (
    <main className="section-sm">
      <div className="container">
        <div style={{ marginBottom: 28 }}>
          <span className="badge badge-primary">Course Library</span>
          <h1 style={{ marginTop: 12 }}>Explore courses</h1>
          <p style={{ color: "var(--text-muted)", maxWidth: 680 }}>
            Choose a course, enroll, complete lessons, and track your learning
            progress from your dashboard.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="card"
          style={{ padding: 20, marginBottom: 28 }}
        >
          <div className="grid-3">
            <input
              className="form-input"
              placeholder="Search courses..."
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
            />

            <select
              className="form-input"
              value={filters.category}
              onChange={(e) =>
                setFilters({ ...filters, category: e.target.value })
              }
            >
              <option value="">All categories</option>
              <option>Web Development</option>
              <option>Data Science</option>
              <option>Design</option>
              <option>AI/ML</option>
              <option>Mobile Dev</option>
              <option>Marketing</option>
              <option>DevOps</option>
              <option>Cybersecurity</option>
              <option>Business</option>
            </select>

            <select
              className="form-input"
              value={filters.level}
              onChange={(e) =>
                setFilters({ ...filters, level: e.target.value })
              }
            >
              <option value="">All levels</option>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>

          <button
            className="btn btn-primary"
            style={{ marginTop: 16 }}
            type="submit"
          >
            Search Courses
          </button>
        </form>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        {loading ? (
          <LoadingScreen />
        ) : courses.length === 0 ? (
          <div className="card" style={{ padding: 32, textAlign: "center" }}>
            <h3>No courses found</h3>
            <p style={{ color: "var(--text-muted)" }}>
              Try clearing filters or add courses from the admin panel.
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {courses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    dashboardAPI
      .get()
      .then((res) => setData(res.data))
      .catch((err) =>
        setError(err.response?.data?.message || "Unable to load dashboard")
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen />;

  const stats = data?.stats || {};
  const enrolled = data?.enrolledCourses || [];

  return (
    <main className="section-sm">
      <div className="container">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 16,
            alignItems: "center",
            flexWrap: "wrap",
            marginBottom: 28
          }}
        >
          <div>
            <span className="badge badge-primary">Student Dashboard</span>
            <h1 style={{ marginTop: 12 }}>Welcome, {user?.name}</h1>
            <p style={{ color: "var(--text-muted)" }}>
              Continue your learning journey and track your progress.
            </p>
          </div>

          {!user?.onboardingCompleted && (
            <Link className="btn btn-primary" to="/onboarding">
              Complete Onboarding
            </Link>
          )}
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <div className="grid-4" style={{ marginBottom: 28 }}>
          <div className="stat-card">
            <div className="stat-value">{stats.enrolledCount || 0}</div>
            <div className="stat-label">Enrolled Courses</div>
          </div>

          <div className="stat-card">
            <div className="stat-value">{stats.completedCount || 0}</div>
            <div className="stat-label">Completed Courses</div>
          </div>

          <div className="stat-card">
            <div className="stat-value">{stats.averageProgress || 0}%</div>
            <div className="stat-label">Average Progress</div>
          </div>

          <div className="stat-card">
            <div className="stat-value">
              {stats.totalLessonsCompleted || 0}
            </div>
            <div className="stat-label">Lessons Completed</div>
          </div>
        </div>

        <h2 style={{ marginBottom: 18 }}>My Courses</h2>

        {enrolled.length === 0 ? (
          <div className="card" style={{ padding: 32, textAlign: "center" }}>
            <h3>No enrolled courses yet</h3>
            <p style={{ color: "var(--text-muted)", marginBottom: 18 }}>
              Browse the library and enroll in your first course.
            </p>
            <Link className="btn btn-primary" to="/courses">
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="grid-3">
            {enrolled.map((item) => (
              <CourseCard
                key={item.course?._id || item._id}
                course={item.course || item}
                progress={{
                  percentage: item.progressPercentage || 0,
                  status: item.completionStatus
                }}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

const InstructorDashboard = () => {
  const { user } = useAuth();

  return (
    <main className="section-sm">
      <div className="container">
        <span className="badge badge-primary">Instructor Dashboard</span>

        <h1 style={{ marginTop: 12 }}>Welcome, {user?.name}</h1>

        <p style={{ color: "var(--text-muted)", maxWidth: 700 }}>
          Manage your courses, add lessons, and track learner engagement from
          your instructor workspace.
        </p>

        <div className="grid-3" style={{ marginTop: 28 }}>
          <div className="stat-card">
            <div className="stat-value">0</div>
            <div className="stat-label">My Courses</div>
          </div>

          <div className="stat-card">
            <div className="stat-value">0</div>
            <div className="stat-label">Total Students</div>
          </div>

          <div className="stat-card">
            <div className="stat-value">0%</div>
            <div className="stat-label">Average Completion</div>
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: 28 }}>
          <div className="card" style={{ padding: 28 }}>
            <h2 style={{ marginBottom: 12 }}>Create New Course</h2>
            <p style={{ color: "var(--text-muted)", marginBottom: 18 }}>
              Add a new course with title, description, category, level, and
              lesson content.
            </p>
            <Link className="btn btn-primary" to="/courses">
              View Course Library
            </Link>
          </div>

          <div className="card" style={{ padding: 28 }}>
            <h2 style={{ marginBottom: 12 }}>Instructor Tools</h2>
            <p style={{ color: "var(--text-muted)", marginBottom: 18 }}>
              Course creation and lesson management features can be connected
              with instructor APIs.
            </p>
            <Link className="btn btn-secondary" to="/instructor">
              Go to Instructor Dashboard
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

const AdminPage = () => {
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    instructor: "",
    category: "Web Development",
    level: "Beginner",
    duration: 5
  });

  const loadAdmin = async () => {
    const [statsRes, coursesRes] = await Promise.all([
      adminAPI.getStats(),
      adminAPI.getCourses()
    ]);

    setStats(statsRes.data.stats);
    setCourses(coursesRes.data.courses || []);
  };

  useEffect(() => {
    loadAdmin().catch(() => setMessage("Unable to load admin data"));
  }, []);

  const createCourse = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await adminAPI.createCourse({
        ...form,
        shortDescription: form.description.slice(0, 150),
        lessons: [
          {
            title: "Introduction",
            description: "Course overview",
            content: "Welcome to this course.",
            duration: 10,
            type: "reading",
            order: 1,
            isPreview: true
          },
          {
            title: "Core Concept",
            description: "Main learning module",
            content: "Add your detailed lesson content here.",
            duration: 25,
            type: "reading",
            order: 2
          }
        ]
      });

      setMessage("Course created successfully");

      setForm({
        title: "",
        description: "",
        instructor: "",
        category: "Web Development",
        level: "Beginner",
        duration: 5
      });

      loadAdmin();
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to create course");
    }
  };

  return (
    <main className="section-sm">
      <div className="container">
        <span className="badge badge-warning">Admin Dashboard</span>

        <h1 style={{ margin: "12px 0 24px" }}>Manage LMS</h1>

        {message && <div className="alert alert-success">{message}</div>}

        <div className="grid-4" style={{ marginBottom: 28 }}>
          <div className="stat-card">
            <div className="stat-value">{stats?.users || 0}</div>
            <div className="stat-label">Users</div>
          </div>

          <div className="stat-card">
            <div className="stat-value">{stats?.courses || 0}</div>
            <div className="stat-label">Courses</div>
          </div>

          <div className="stat-card">
            <div className="stat-value">{stats?.enrollments || 0}</div>
            <div className="stat-label">Enrollments</div>
          </div>

          <div className="stat-card">
            <div className="stat-value">{stats?.completedCourses || 0}</div>
            <div className="stat-label">Completions</div>
          </div>
        </div>

        <div className="grid-2">
          <form className="card add-course-form" onSubmit={createCourse}>
            <h2 className="add-course-title">Add Course</h2>

            <div className="add-course-grid">
              <div className="form-group">
                <label className="form-label">Course Title</label>
                <input
                  className="form-input"
                  placeholder="Enter course title"
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group description-field">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  placeholder="Enter course description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Instructor</label>
                <input
                  className="form-input"
                  placeholder="Enter instructor name"
                  value={form.instructor}
                  onChange={(e) =>
                    setForm({ ...form, instructor: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-input"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  <option>Web Development</option>
                  <option>Data Science</option>
                  <option>Design</option>
                  <option>AI/ML</option>
                  <option>Mobile Dev</option>
                  <option>Marketing</option>
                  <option>DevOps</option>
                  <option>Cybersecurity</option>
                  <option>Business</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Level</label>
                <select
                  className="form-input"
                  value={form.level}
                  onChange={(e) =>
                    setForm({ ...form, level: e.target.value })
                  }
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Duration</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="Duration in hours"
                  value={form.duration}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      duration: Number(e.target.value)
                    })
                  }
                  min="1"
                  required
                />
              </div>
            </div>

            <button className="btn btn-primary create-course-btn" type="submit">
              Create Course
            </button>
          </form>

          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ marginBottom: 16 }}>Courses</h2>

            {courses.map((course) => (
              <div
                key={course._id}
                style={{
                  padding: "12px 0",
                  borderBottom: "1px solid var(--border)"
                }}
              >
                <strong>{course.title}</strong>
                <br />
                <span style={{ color: "var(--text-muted)" }}>
                  {course.category} • {course.level}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};

const NotFound = () => (
  <main className="section-sm">
    <div
      className="container card"
      style={{ padding: 32, textAlign: "center" }}
    >
      <h1>Page not found</h1>
      <p style={{ color: "var(--text-muted)" }}>
        The page you requested does not exist.
      </p>
      <Link className="btn btn-primary" to="/">
        Go Home
      </Link>
    </div>
  </main>
);

const AppRoutes = () => {
  const { loading } = useAuth();

  if (loading) return <LoadingScreen />;

  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<AuthPage mode="login" />} />

        <Route path="/register" element={<AuthPage mode="register" />} />

        <Route path="/courses" element={<CoursesPage />} />

        <Route path="/courses/:id" element={<CourseDetail />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingWizard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/instructor"
          element={
            <ProtectedRoute instructorOnly>
              <InstructorDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;