import React, { useEffect, useState } from 'react';
import { leaderboardApi } from '../api/leaderboardApi';
import { useSocket } from '../hooks/useSocket';
import { Trophy, Medal, Zap, RefreshCw } from 'lucide-react';

export const LeaderboardPage = () => {
  const { leaderboard: socketLeaderboard, connected } = useSocket();
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initial HTTP fetch
  const fetchScores = async () => {
    try {
      setLoading(true);
      const res = await leaderboardApi.getTopScores(10);
      if (res.success && res.leaderboard) {
        setScores(res.leaderboard);
      }
    } catch (err) {
      console.warn('Leaderboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScores();
  }, []);

  // Update whenever Socket.io pushes a live broadcast (Theme 2: Event-Driven)
  useEffect(() => {
    if (socketLeaderboard && socketLeaderboard.length > 0) {
      setScores(socketLeaderboard);
      setLoading(false);
    }
  }, [socketLeaderboard]);

  const getRankBadge = (rank) => {
    if (rank === 0) return <span className="rank-badge gold">🥇 1st</span>;
    if (rank === 1) return <span className="rank-badge silver">🥈 2nd</span>;
    if (rank === 2) return <span className="rank-badge bronze">🥉 3rd</span>;
    return <span className="rank-badge normal">#{rank + 1}</span>;
  };

  return (
    <div className="leaderboard-page-container">
      <div className="leaderboard-header glass-card">
        <div className="header-text">
          <div className="title-with-badge">
            <Trophy size={28} className="text-cyan" />
            <h1>Global Hall of Champions</h1>
          </div>
          <p>Top 10 highest-scoring fish hunters across all sessions.</p>
        </div>

        <div className="header-status">
          <div className={`status-pill ${connected ? 'connected' : 'connecting'}`}>
            <Zap size={14} />
            <span>{connected ? 'Live WebSockets Connected' : 'Polling Sync Mode'}</span>
          </div>
          <button onClick={fetchScores} className="btn-refresh" title="Refresh">
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      <div className="leaderboard-table-card glass-card">
        {loading && scores.length === 0 ? (
          <div className="table-loading">
            <div className="spinner"></div>
            <p>Loading rankings from distributed database...</p>
          </div>
        ) : scores.length === 0 ? (
          <div className="table-empty">
            <Medal size={48} className="text-muted" />
            <p>No games logged yet! Be the first pioneer to set a high score!</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Player</th>
                  <th>Score</th>
                  <th>Level Reached</th>
                  <th>Accuracy</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {scores.map((item, index) => (
                  <tr key={item._id || index} className={index < 3 ? 'top-three-row' : ''}>
                    <td>{getRankBadge(index)}</td>
                    <td className="player-col">
                      <strong>{item.username}</strong>
                    </td>
                    <td className="score-col">
                      <span className="score-pill">{item.points} pts</span>
                    </td>
                    <td>
                      <span className="level-tag">Lvl {item.levelReached || 1}</span>
                    </td>
                    <td>{item.accuracy || 0}%</td>
                    <td className="date-col">
                      {new Date(item.playedAt || item.createdAt || Date.now()).toLocaleDateString()}
                    </td>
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
