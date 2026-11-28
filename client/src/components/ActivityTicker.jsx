import React from 'react';
import { Radio } from 'lucide-react';

export const ActivityTicker = ({ activities = [] }) => {
  if (activities.length === 0) return null;

  return (
    <div className="activity-ticker-container">
      <div className="ticker-badge">
        <Radio size={14} className="pulse-icon text-cyan" />
        <span>Live Livewire:</span>
      </div>
      <div className="ticker-feed">
        {activities.slice(0, 3).map((act, i) => (
          <span key={i} className="ticker-item">
            {act.message}
          </span>
        ))}
      </div>
    </div>
  );
};
