import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const getDashboardPath = () => {
    if (!user) return "/login";

    if (user.role === "admin") {
      return "/admin";
    }

    if (user.role === "instructor") {
      return "/instructor";
    }

    return "/dashboard";
  };

  const getDashboardLabel = () => {
    if (!user) return "Dashboard";

    if (user.role === "admin") {
      return "Admin Dashboard";
    }

    if (user.role === "instructor") {
      return "Instructor Dashboard";
    }

    return "Dashboard";
  };

  const isDashboardActive = () => {
    return (
      isActive("/dashboard") ||
      isActive("/instructor") ||
      isActive("/admin")
    );
  };

  const getRoleBadgeClass = () => {
    if (user?.role === "admin") return "badge-warning";
    if (user?.role === "instructor") return "badge-primary";
    return "badge-primary";
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link
          to="/"
          className="navbar-brand"
          onClick={() => setMenuOpen(false)}
        >
          <span className="brand-icon">📚</span>
          <span className="brand-name">EduCraft</span>
        </Link>

        <div className={`navbar-links ${menuOpen ? "open" : ""}`}>
          <Link
            to="/courses"
            className={`nav-link ${isActive("/courses") ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            Courses
          </Link>

          {user && (
            <Link
              to={getDashboardPath()}
              className={`nav-link ${isDashboardActive() ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {getDashboardLabel()}
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          {user ? (
            <div className="user-menu">
              <div
                className="user-avatar-btn"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <div className="avatar">
                  {user.name?.charAt(0).toUpperCase()}
                </div>

                <span className="user-name-short">
                  {user.name?.split(" ")[0]}
                </span>

                <span className="chevron">▾</span>
              </div>

              {menuOpen && (
                <div className="dropdown-menu">
                  <div className="dropdown-header">
                    <div className="avatar avatar-lg">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <div className="dropdown-name">{user.name}</div>
                      <div className="dropdown-email">{user.email}</div>

                      <span
                        className={`badge ${getRoleBadgeClass()}`}
                        style={{ marginTop: "4px" }}
                      >
                        {user.role}
                      </span>
                    </div>
                  </div>

                  <div className="dropdown-divider" />

                  <Link
                    to={getDashboardPath()}
                    className="dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    📊 {getDashboardLabel()}
                  </Link>

                  <Link
                    to="/courses"
                    className="dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    📚 Courses
                  </Link>

                  <div className="dropdown-divider" />

                  <button
                    type="button"
                    className="dropdown-item logout"
                    onClick={handleLogout}
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-ghost btn-sm">
                Login
              </Link>

              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </div>
          )}

          <button
            type="button"
            className="hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;