import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { leaderboardApi } from '../api/leaderboardApi';
import { User, Shield, Target, Trophy, Clock, History, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ProfilePage = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      leaderboardApi
        .getUserHistory()
        .then((res) => {
          if (res.success && res.history) {
            setHistory(res.history);
          }
        })
        .catch((err) => console.warn('History fetch error:', err))
        .finally(() => setLoading(false));
    }
  }, [isAuthenticated]);

  if (authLoading) {
    return <div className="page-loader"><div className="spinner"></div></div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="unauth-profile-card glass-card">
        <Shield size={48} className="text-coral" />
        <h2>Virtual Identity Required</h2>
        <p>You are currently browsing in Guest Mode. Register or log in to inspect your personalized game history and unlock persistent stats.</p>
        <div className="profile-auth-actions">
          <Link to="/login" className="btn-primary">Sign In</Link>
          <Link to="/register" className="btn-secondary">Register New Identity</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page-container">
      {/* PROFILE HEADER */}
      <div className="profile-header-card glass-card">
        <div className="profile-avatar-circle">
          <User size={36} className="text-cyan" />
        </div>
        <div className="profile-info-block">
          <div className="user-title-row">
            <h1>{user.username}</h1>
            <span className="id-badge">Verified Virtual Identity</span>
          </div>
          <p className="user-email">{user.email}</p>
          <p className="user-registered">
            Member since: {new Date(user.createdAt || Date.now()).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* STATS OVERVIEW */}
      <div className="profile-stats-grid">
        <div className="profile-stat-box glass-card">
          <Trophy size={20} className="text-cyan" />
          <span className="p-stat-value">{user.bestScore || 0} pts</span>
          <span className="p-stat-label">All-Time Best Score</span>
        </div>
        <div className="profile-stat-box glass-card">
          <Target size={20} className="text-coral" />
          <span className="p-stat-value">{user.gamesPlayed || history.length || 0}</span>
          <span className="p-stat-label">Total Expeditions</span>
        </div>
        <div className="profile-stat-box glass-card">
          <Shield size={20} className="text-cyan" />
          <span className="p-stat-value">{user.totalWins || 0}</span>
          <span className="p-stat-label">Complete Victories (10/10)</span>
        </div>
      </div>

      {/* HISTORY TABLE */}
      <div className="profile-history-card glass-card">
        <div className="history-header">
          <History size={20} className="text-cyan" />
          <h3>Personal Game History</h3>
        </div>

        {loading ? (
          <div className="table-loading">
            <div className="spinner"></div>
            <p>Fetching your past expeditions...</p>
          </div>
        ) : history.length === 0 ? (
          <div className="history-empty">
            <p>No completed games on record yet. Play a game to record your score!</p>
            <Link to="/" className="btn-primary-sm">Start First Game</Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Score</th>
                  <th>Level Reached</th>
                  <th>Rounds Won</th>
                  <th>Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {history.map((record, i) => (
                  <tr key={record._id || i}>
                    <td>{new Date(record.playedAt || record.createdAt).toLocaleString()}</td>
                    <td><strong>{record.points} pts</strong></td>
                    <td>Level {record.levelReached || 1}</td>
                    <td>{record.roundsWon} / {record.totalRounds}</td>
                    <td>{record.accuracy}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
