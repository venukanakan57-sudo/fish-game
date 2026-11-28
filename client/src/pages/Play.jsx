import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useGame } from '../hooks/useGame';
import { useTimer } from '../hooks/useTimer';
import { useSocket } from '../hooks/useSocket';
import { ScoreBoard } from '../components/ScoreBoard';
import { LivesDisplay } from '../components/LivesDisplay';
import { Timer } from '../components/Timer';
import { PuzzleImage } from '../components/PuzzleImage';
import { NumberPad } from '../components/NumberPad';
import { ActivityTicker } from '../components/ActivityTicker';
import { Play, RotateCcw, Trophy, CheckCircle, XCircle, Sparkles, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const PlayPage = () => {
  const { user, isAuthenticated, guestName, updateGuestName } = useAuth();
  const { activities, joinGameRoom } = useSocket();
  const [localGuestName, setLocalGuestName] = useState(guestName);

  const {
    game,
    currentRoundData,
    loading,
    submitting,
    error,
    eliminatedDigits,
    roundFeedback,
    startNewGame,
    submitAnswer,
    handleTimeout,
    applyHint
  } = useGame();

  // Timer hook
  const { secondsLeft, percentage, start: startTimer, stop: stopTimer } = useTimer({
    initialSeconds: 30,
    onExpire: () => {
      if (game && game.status === 'active' && !roundFeedback) {
        handleTimeout();
      }
    }
  });

  // Whenever a new round is loaded, sync and trigger timer
  useEffect(() => {
    if (currentRoundData && game && game.status === 'active' && !roundFeedback) {
      startTimer(currentRoundData.timeLimit);
    } else {
      stopTimer();
    }
  }, [currentRoundData, game?.status, roundFeedback, startTimer, stopTimer]);

  // Join WebSocket room for active game
  useEffect(() => {
    if (game?.id) {
      joinGameRoom(game.id);
    }
  }, [game?.id, joinGameRoom]);

  const handleStartGame = async () => {
    updateGuestName(localGuestName);
    await startNewGame(isAuthenticated ? user.username : localGuestName);
  };

  const isGameFinished = game && (game.status === 'completed' || game.status === 'game_over');

  return (
    <div className="play-page-container">
      <ActivityTicker activities={activities} />

      {error && (
        <div className="alert-error">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* LOBBY / PRE-GAME STATE */}
      {!game && (
        <div className="game-lobby-card glass-card">
          <div className="lobby-hero">
            <h1 className="lobby-title">The Fish Hunting Challenge</h1>
            <p className="lobby-desc">
              Test your visual perception and speed! Connect to the distributed Fish Service, count how many fish appear in the challenge image, and enter the correct digit before time runs out.
            </p>
          </div>

          <div className="lobby-settings">
            {!isAuthenticated ? (
              <div className="guest-input-group">
                <label htmlFor="guest-input">Your Explorer Alias (Guest Mode):</label>
                <div className="input-with-button">
                  <input
                    id="guest-input"
                    type="text"
                    value={localGuestName}
                    onChange={(e) => setLocalGuestName(e.target.value)}
                    placeholder="Enter guest name..."
                    maxLength={20}
                  />
                </div>
                <p className="text-muted-sm">
                  Playing as guest. <Link to="/register">Create an account</Link> to save high scores to the permanent leaderboard!
                </p>
              </div>
            ) : (
              <div className="logged-in-banner">
                <span>
                  Welcome, <strong>{user.username}</strong>! Best Score: <strong>{user.bestScore || 0} pts</strong>
                </span>
              </div>
            )}

            <div className="game-rules-preview">
              <div className="rule-pill">❤️ 3 Lives</div>
              <div className="rule-pill">🎯 10 Rounds</div>
              <div className="rule-pill">⏱️ 30s &rarr; 20s &rarr; 10s Timer</div>
              <div className="rule-pill">🔥 Multipliers up to 2.0x</div>
            </div>

            <button
              onClick={handleStartGame}
              disabled={loading}
              className="btn-start-game"
            >
              <Play size={20} />
              <span>{loading ? 'Initializing Game Session...' : 'Start Fish Hunt'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE GAME PLAYING */}
      {game && !isGameFinished && (
        <div className="active-game-layout">
          <div className="game-top-bar glass-card">
            <ScoreBoard
              score={game.score}
              currentRound={game.currentRound}
              maxRounds={10}
              streak={game.streak}
              level={game.level}
            />
            <div className="top-bar-divider" />
            <LivesDisplay lives={game.lives} />
          </div>

          <div className="game-main-stage">
            <div className="stage-left">
              <Timer secondsLeft={secondsLeft} percentage={percentage} />
              <PuzzleImage
                imageUrl={currentRoundData?.imageUrl}
                roundNumber={currentRoundData?.roundNumber || game.currentRound}
                level={currentRoundData?.level || game.level}
                loading={loading || !currentRoundData}
              />
            </div>

            <div className="stage-right">
              {/* ROUND FEEDBACK OVERLAY */}
              {roundFeedback && (
                <div className={`round-feedback-card ${roundFeedback.isCorrect ? 'correct' : 'wrong'}`}>
                  {roundFeedback.isCorrect ? (
                    <>
                      <CheckCircle size={32} className="text-cyan animate-bounce" />
                      <div>
                        <h4>Splendid! Correct Answer!</h4>
                        <p>+{roundFeedback.pointsEarned} Points earned in {roundFeedback.timeTaken}s</p>
                        {roundFeedback.streak >= 3 && (
                          <span className="streak-tag">🔥 Streak: {roundFeedback.streak} in a row!</span>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <XCircle size={32} className="text-coral animate-shake" />
                      <div>
                        <h4>{roundFeedback.isTimeout ? 'Time Expired!' : 'Oops! Incorrect answer.'}</h4>
                        <p>The solution was <strong>{roundFeedback.correctSolution}</strong> fish.</p>
                        <span className="penalty-tag">-1 Life Lost &bull; Streak Reset</span>
                      </div>
                    </>
                  )}
                </div>
              )}

              <NumberPad
                onSelectDigit={submitAnswer}
                disabled={submitting || !!roundFeedback || loading}
                eliminatedDigits={eliminatedDigits}
                onUseHint={applyHint}
                score={game.score}
                hintDisabled={eliminatedDigits.length > 0}
              />
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER OR COMPLETED SCREEN */}
      {isGameFinished && (
        <div className="game-finished-card glass-card">
          <div className="finished-header">
            {game.status === 'completed' ? (
              <>
                <Sparkles size={48} className="text-cyan animate-pulse" />
                <h2>Victory! You Completed All 10 Rounds!</h2>
                <p>Outstanding visual acuity! You survived the deep ocean trial.</p>
              </>
            ) : (
              <>
                <XCircle size={48} className="text-coral" />
                <h2>Game Over! You Ran Out of Lives</h2>
                <p>The ocean depths were harsh this time. Better luck on your next dive!</p>
              </>
            )}
          </div>

          <div className="final-stats-grid">
            <div className="final-stat-box">
              <span className="final-label">Final Score</span>
              <span className="final-value highlight">{game.score} pts</span>
            </div>
            <div className="final-stat-box">
              <span className="final-label">Rounds Reached</span>
              <span className="final-value">{game.currentRound} / 10</span>
            </div>
            <div className="final-stat-box">
              <span className="final-label">Max Streak</span>
              <span className="final-value">{game.maxStreak || 0}x</span>
            </div>
            <div className="final-stat-box">
              <span className="final-label">Lives Left</span>
              <span className="final-value">{Math.max(0, game.lives)} / 3</span>
            </div>
          </div>

          <div className="finished-actions">
            <button onClick={handleStartGame} className="btn-primary">
              <RotateCcw size={18} /> Play Again
            </button>
            <Link to="/leaderboard" className="btn-secondary">
              <Trophy size={18} /> View Leaderboard
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
