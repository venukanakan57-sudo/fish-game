import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Fish, Trophy, User, BookOpen, LogOut, LogIn, UserPlus } from 'lucide-react';

export const Navbar = ({ onOpenThemeModal }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass-nav">
      <div className="container nav-content">
        <Link to="/" className="brand-logo">
          <Fish className="brand-icon" />
          <span className="brand-text">Fish Hunter</span>
          <span className="brand-badge">CIS045-3</span>
        </Link>

        <div className="nav-links">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
            Play
          </Link>
          <Link to="/leaderboard" className={`nav-link ${isActive('/leaderboard') ? 'active' : ''}`}>
            <Trophy size={16} /> Leaderboard
          </Link>
          <Link to="/architecture" className={`nav-link ${isActive('/architecture') ? 'active' : ''}`}>
            <BookOpen size={16} /> Architecture
          </Link>
          <button onClick={onOpenThemeModal} className="theme-pill-btn">
            4 Course Themes
          </button>
        </div>

        <div className="nav-user-actions">
          {isAuthenticated ? (
            <div className="user-profile-badge">
              <Link to="/profile" className="profile-link">
                <User size={16} />
                <span>{user.username}</span>
                <span className="score-badge">{user.bestScore || 0} pts</span>
              </Link>
              <button onClick={logout} title="Logout" className="logout-btn">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn-secondary-sm">
                <LogIn size={15} /> Login
              </Link>
              <Link to="/register" className="btn-primary-sm">
                <UserPlus size={15} /> Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
