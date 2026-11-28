import React, { useState } from 'react';
import { Eye, ZoomIn, AlertCircle } from 'lucide-react';

export const PuzzleImage = ({ imageUrl, roundNumber, level, loading }) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const [imageError, setImageError] = useState(false);

  return (
    <div className="puzzle-container">
      <div className="puzzle-header">
        <div className="puzzle-title">
          <Eye size={18} className="text-cyan" />
          <span>Challenge Image &bull; Round {roundNumber} (Level {level})</span>
        </div>
        <button
          className="zoom-btn"
          onClick={() => setIsZoomed(!isZoomed)}
          title="Toggle Zoom"
          aria-label="Toggle Zoom"
        >
          <ZoomIn size={16} />
        </button>
      </div>

      <div className={`puzzle-image-wrapper ${isZoomed ? 'zoomed' : ''}`}>
        {loading ? (
          <div className="puzzle-skeleton">
            <div className="spinner"></div>
            <p>Retrieving next puzzle from Fish Service adapter...</p>
          </div>
        ) : imageError ? (
          <div className="puzzle-fallback-box">
            <AlertCircle size={32} className="text-coral" />
            <p>Could not render remote image. Please try refreshing.</p>
          </div>
        ) : (
          <img
            src={imageUrl}
            alt={`Fish puzzle challenge for round ${roundNumber}`}
            className="puzzle-img"
            onError={() => setImageError(true)}
            onClick={() => setIsZoomed(!isZoomed)}
          />
        )}
      </div>

      <div className="puzzle-caption">
        <span>Prompt: <strong>How many fish are there?</strong> (0 to 9)</span>
      </div>
    </div>
  );
};
