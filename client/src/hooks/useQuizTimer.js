import { useEffect, useState } from 'react';

export const useQuizTimer = (totalSeconds, onTimeUp, isRunning = true) => {
  const [secondsLeft, setSecondsLeft] = useState(null);

  useEffect(() => {
    if (!isRunning || totalSeconds <= 0) {
      setSecondsLeft(null);
      return;
    }

    setSecondsLeft(totalSeconds);
  }, [isRunning, totalSeconds]);

  useEffect(() => {
    if (!isRunning || secondsLeft === null) {
      return undefined;
    }

    if (secondsLeft === 0) {
      onTimeUp?.();
      return undefined;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, secondsLeft, onTimeUp]);

  return secondsLeft ?? totalSeconds;
};
