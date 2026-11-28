import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * ============================================================================
 * COUNTDOWN TIMER HOOK (Event-Driven UI Timer)
 * ============================================================================
 * Manages client-side tick events for visual display and animations.
 * NOTE: Server independently verifies timers to prevent client-side manipulation!
 * ============================================================================
 */
export const useTimer = ({ initialSeconds = 30, onExpire = () => {} }) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [duration, setDuration] = useState(initialSeconds);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  const start = useCallback((newDuration) => {
    const total = newDuration !== undefined ? newDuration : duration;
    setDuration(total);
    setSecondsLeft(total);
    setIsRunning(true);
  }, [duration]);

  const stop = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback((newDuration) => {
    const total = newDuration !== undefined ? newDuration : duration;
    setDuration(total);
    setSecondsLeft(total);
    setIsRunning(false);
  }, [duration]);

  useEffect(() => {
    if (!isRunning) return;

    if (secondsLeft <= 0) {
      setIsRunning(false);
      onExpireRef.current();
      return;
    }

    const timerId = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerId);
          setIsRunning(false);
          onExpireRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [isRunning, secondsLeft]);

  const percentage = duration > 0 ? (secondsLeft / duration) * 100 : 0;

  return {
    secondsLeft,
    duration,
    percentage,
    isRunning,
    start,
    stop,
    reset
  };
};
