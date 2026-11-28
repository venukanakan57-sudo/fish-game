import { useState, useCallback } from 'react';
import { gameApi } from '../api/gameApi';
import confetti from 'canvas-confetti';
import { sfx } from '../utils/audio';

export const useGame = () => {
  const [game, setGame] = useState(null);
  const [currentRoundData, setCurrentRoundData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [eliminatedDigits, setEliminatedDigits] = useState([]);
  const [roundFeedback, setRoundFeedback] = useState(null);

  // Initialize new game session
  const startNewGame = useCallback(async (guestName) => {
    try {
      setLoading(true);
      setError(null);
      setRoundFeedback(null);
      setEliminatedDigits([]);

      const res = await gameApi.start(guestName);
      if (res.success && res.game) {
        setGame(res.game);
        // Load initial round
        const roundRes = await gameApi.getRound(res.game.id);
        if (roundRes.success && roundRes.round) {
          setCurrentRoundData(roundRes.round);
        }
        return res.game;
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch next round
  const loadNextRound = useCallback(async (gameId) => {
    try {
      setLoading(true);
      setRoundFeedback(null);
      setEliminatedDigits([]);

      const res = await gameApi.getRound(gameId);
      if (res.success && roundRes?.round || res.round) {
        setCurrentRoundData(res.round);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Submit digit answer
  const submitAnswer = useCallback(
    async (digit) => {
      if (!game || !currentRoundData || submitting) return;

      try {
        setSubmitting(true);
        setError(null);

        const res = await gameApi.submitAnswer(game.id, digit);
        if (res.success) {
          setRoundFeedback(res.roundResult);
          setGame((prev) => ({
            ...prev,
            ...res.gameState
          }));

          // Sound effect & confetti
          if (res.roundResult.isCorrect) {
            sfx.playCorrect();
            confetti({
              particleCount: 40,
              spread: 60,
              origin: { y: 0.7 }
            });
          } else {
            sfx.playWrong();
          }

          if (res.gameState.isFinished && res.gameState.status === 'completed') {
            setTimeout(() => sfx.playVictory(), 400);
          }

          // If game is still active, preload next round after short feedback pause
          if (!res.gameState.isFinished) {
            setTimeout(async () => {
              try {
                const nextRoundRes = await gameApi.getRound(game.id);
                if (nextRoundRes.success && nextRoundRes.round) {
                  setCurrentRoundData(nextRoundRes.round);
                  setRoundFeedback(null);
                  setEliminatedDigits([]);
                }
              } catch (e) {
                setError(e.message);
              }
            }, 1800);
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setSubmitting(false);
      }
    },
    [game, currentRoundData, submitting]
  );

  // Trigger timeout penalty
  const handleTimeout = useCallback(async () => {
    if (!game || !currentRoundData || submitting || roundFeedback) return;
    // Sending -1 to denote timeout / expired selection
    await submitAnswer(99);
  }, [game, currentRoundData, submitting, roundFeedback, submitAnswer]);

  // Activate hint power-up
  const applyHint = useCallback(async () => {
    if (!game || submitting) return;
    try {
      setSubmitting(true);
      const res = await gameApi.useHint(game.id);
      if (res.success) {
        setEliminatedDigits(res.eliminatedDigits || []);
        setGame((prev) => ({
          ...prev,
          score: res.currentScore
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }, [game, submitting]);

  return {
    game,
    currentRoundData,
    loading,
    submitting,
    error,
    eliminatedDigits,
    roundFeedback,
    startNewGame,
    loadNextRound,
    submitAnswer,
    handleTimeout,
    applyHint
  };
};
