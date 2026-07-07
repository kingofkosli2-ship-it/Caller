import { formatCountdown } from "../hooks/useTimer";

interface CountdownProps {
  remainingMs: number;
}

export function Countdown({ remainingMs }: CountdownProps) {
  return (
    <div className="flex flex-col items-center gap-1 py-4 px-6 rounded-xl bg-surface-input/50 border border-accent/20">
      <span className="text-sm text-gray-400 tracking-wide uppercase">
        Calling in
      </span>
      <span className="text-4xl font-mono font-bold text-accent tabular-nums">
        {formatCountdown(remainingMs)}
      </span>
    </div>
  );
}
