import React from 'react';
import { Award, Flame, Target } from 'lucide-react';

export const ScoreBoard = ({ score, currentRound, maxRounds = 10, streak, level }) => {
  return (
    <div className="scoreboard-container">
      <div className="score-stat-card">
        <span className="stat-label">
          <Award size={15} /> Score
        </span>
        <span className="stat-value">{score}</span>
      </div>

      <div className="score-stat-card">
        <span className="stat-label">
          <Target size={15} /> Round
        </span>
        <span className="stat-value">
          {currentRound} <small>/ {maxRounds}</small>
        </span>
      </div>

      <div className="score-stat-card">
        <span className="stat-label">Level</span>
        <span className={`level-pill level-${level}`}>Lvl {level}</span>
      </div>

      <div className="score-stat-card">
        <span className="stat-label">
          <Flame size={15} className={streak >= 3 ? 'text-coral' : ''} /> Streak
        </span>
        <span className="stat-value">
          {streak}x {streak >= 5 ? '🔥 2.0x' : streak >= 3 ? '⚡ 1.5x' : ''}
        </span>
      </div>
    </div>
  );
};
