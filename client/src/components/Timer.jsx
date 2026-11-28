import React from 'react';
import { Clock } from 'lucide-react';

export const Timer = ({ secondsLeft, percentage }) => {
  // Color shifting as timer ticks down
  let timerClass = 'timer-green';
  if (percentage <= 33) {
    timerClass = 'timer-red';
  } else if (percentage <= 66) {
    timerClass = 'timer-yellow';
  }

  return (
    <div className="timer-container">
      <div className="timer-header">
        <span className="timer-label">
          <Clock size={16} /> Round Timer
        </span>
        <span className={`timer-digits ${timerClass}`}>{secondsLeft}s</span>
      </div>
      <div className="timer-progress-track">
        <div
          className={`timer-progress-bar ${timerClass}`}
          style={{ width: `${Math.max(0, percentage)}%` }}
        />
      </div>
    </div>
  );
};
