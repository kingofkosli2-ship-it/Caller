import { useCallback, useEffect, useRef, useState } from "react";

export type TimerStatus = "idle" | "running" | "calling";

interface UseTimerOptions {
  onComplete: () => void | Promise<void>;
}

interface UseTimerReturn {
  status: TimerStatus;
  remainingMs: number;
  start: (delayMs: number) => void;
  cancel: () => void;
  setCalling: () => void;
  reset: () => void;
}

export function useTimer({ onComplete }: UseTimerOptions): UseTimerReturn {
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [remainingMs, setRemainingMs] = useState(0);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const endTimeRef = useRef<number>(0);
  const onCompleteRef = useRef(onComplete);

  onCompleteRef.current = onComplete;

  const clearTimers = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    clearTimers();
    setStatus("idle");
    setRemainingMs(0);
    endTimeRef.current = 0;
  }, [clearTimers]);

  const setCalling = useCallback(() => {
    clearTimers();
    setStatus("calling");
    setRemainingMs(0);
  }, [clearTimers]);

  const reset = useCallback(() => {
    clearTimers();
    setStatus("idle");
    setRemainingMs(0);
    endTimeRef.current = 0;
  }, [clearTimers]);

  const start = useCallback(
    (delayMs: number) => {
      clearTimers();
      endTimeRef.current = Date.now() + delayMs;
      setRemainingMs(delayMs);
      setStatus("running");

      intervalRef.current = setInterval(() => {
        const remaining = Math.max(0, endTimeRef.current - Date.now());
        setRemainingMs(remaining);
        if (remaining <= 0 && intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }, 1000);

      timeoutRef.current = setTimeout(async () => {
        clearTimers();
        setStatus("calling");
        setRemainingMs(0);
        await onCompleteRef.current();
      }, delayMs);
    },
    [clearTimers]
  );

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return { status, remainingMs, start, cancel, setCalling, reset };
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
