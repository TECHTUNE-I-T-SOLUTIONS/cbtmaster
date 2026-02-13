import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

export const useAntiCheat = (isStarted: boolean, onViolation: () => void) => {
  const [violations, setViolations] = useState(0);

  const handleVisibilityChange = useCallback(() => {
    if (document.visibilityState === 'hidden' && isStarted) {
      setViolations((prev) => prev + 1);
      toast.error("Tab switching detected! This incident has been logged.", {
        description: "Switching tabs during an exam is strictly prohibited.",
        duration: 5000,
      });
      onViolation();
    }
  }, [isStarted, onViolation]);

  const handleFullscreenChange = useCallback(() => {
    if (!document.fullscreenElement && isStarted) {
      toast.warning("Fullscreen mode exited!", {
        description: "Please remain in fullscreen for the duration of the exam.",
      });
    }
  }, [isStarted]);

  useEffect(() => {
    if (isStarted) {
      document.addEventListener('visibilitychange', handleVisibilityChange);
      document.addEventListener('fullscreenchange', handleFullscreenChange);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isStarted, handleVisibilityChange, handleFullscreenChange]);

  return { violations };
};
