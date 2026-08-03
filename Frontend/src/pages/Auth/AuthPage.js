import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Auth.css";

const AuthPage = ({ mode = "login" }) => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(mode === "login");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student"
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const redirectUser = (user) => {
    if (user.role === "admin") {
      navigate("/admin");
    } else if (user.role === "instructor") {
      navigate("/instructor");
    } else {
      navigate("/dashboard");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let user;

      if (isLogin) {
        user = await login(form.email, form.password);
      } else {
        if (form.password.length < 6) {
          setError("Password must be at least 6 characters");
          setLoading(false);
          return;
        }

        console.log("AUTH PAGE FORM BEFORE REGISTER:", form);
        user = await register(
          form.name,
          form.email,
          form.password,
          form.role
        );
      }

      redirectUser(user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError("");

    setForm({
      name: "",
      email: "",
      password: "",
      role: "student"
    });
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-content">
          <div className="auth-logo">📚 EduCraft</div>

          <h2>Transform Your Future with Knowledge</h2>

          <p>
            Join thousands of learners building the skills they need to succeed.
          </p>

          <div className="auth-testimonial">
            <div className="testimonial-text">
              "EduCraft completely changed my career trajectory. The courses are
              world-class!"
            </div>

            <div className="testimonial-author">
              <div className="author-avatar">S</div>

              <div>
                <div className="author-name">Sarah M.</div>
                <div className="author-role">Software Engineer</div>
              </div>
            </div>
          </div>

          <div className="auth-features">
            {[
              "🎯 Personalized course recommendations",
              "📈 Track your progress",
              "🏆 Earn certificates",
              "👩‍🏫 Expert instructors"
            ].map((feature, index) => (
              <div key={index} className="auth-feature">
                {feature}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-form-container">
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${isLogin ? "active" : ""}`}
              onClick={() => {
                setIsLogin(true);
                setError("");
              }}
            >
              Login
            </button>

            <button
              type="button"
              className={`auth-tab ${!isLogin ? "active" : ""}`}
              onClick={() => {
                setIsLogin(false);
                setError("");
              }}
            >
              Register
            </button>
          </div>

          <div className="auth-form-header">
            <h1>{isLogin ? "Welcome back!" : "Create your account"}</h1>
            <p>
              {isLogin
                ? "Continue your learning journey"
                : "Start learning for free today"}
            </p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            {!isLogin && (
              <>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Enter your full name"
                    required
                    minLength={2}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Register As</label>
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className="form-input"
                    required
                  >
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                className="form-input"
                placeholder={isLogin ? "Enter your password" : "Min. 6 characters"}
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%" }}
              disabled={loading}
            >
              {loading
                ? "⏳ Please wait..."
                : isLogin
                ? "Login to Dashboard →"
                : "Create Account →"}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <div className="auth-demo">
            <p className="auth-demo-label">Try demo accounts:</p>

            <div className="demo-buttons">
              <button
                type="button"
                className="demo-btn"
                onClick={() => {
                  setForm({
                    name: "",
                    email: "student@elearning.com",
                    password: "student123",
                    role: "student"
                  });
                  setIsLogin(true);
                }}
              >
                👨‍🎓 Student Demo
              </button>

              <button
                type="button"
                className="demo-btn"
                onClick={() => {
                  setForm({
                    name: "",
                    email: "instructor@elearning.com",
                    password: "instructor123",
                    role: "instructor"
                  });
                  setIsLogin(true);
                }}
              >
                👩‍🏫 Instructor Demo
              </button>

              <button
                type="button"
                className="demo-btn"
                onClick={() => {
                  setForm({
                    name: "",
                    email: "admin@elearning.com",
                    password: "admin123456",
                    role: "admin"
                  });
                  setIsLogin(true);
                }}
              >
                ⚙️ Admin Demo
              </button>
            </div>
          </div>

          <p className="auth-switch">
            {isLogin ? "Don't have an account? " : "Already have an account? "}

            <button type="button" className="link-btn" onClick={switchMode}>
              {isLogin ? "Register free" : "Login here"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;