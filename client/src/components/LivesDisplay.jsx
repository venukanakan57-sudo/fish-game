import React from 'react';
import { Heart } from 'lucide-react';

export const LivesDisplay = ({ lives, maxLives = 3 }) => {
  return (
    <div className="lives-container" title={`${lives} of ${maxLives} lives remaining`}>
      <span className="lives-label">Lives:</span>
      <div className="lives-icons">
        {Array.from({ length: maxLives }).map((_, idx) => {
          const isAlive = idx < lives;
          return (
            <Heart
              key={idx}
              size={22}
              className={`life-heart ${isAlive ? 'heart-active' : 'heart-lost'}`}
            />
          );
        })}
      </div>
    </div>
  );
};
