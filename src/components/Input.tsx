import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
}

export function Input({ label, error, id, className = "", ...props }: InputProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-gray-300">
        {label}
      </label>
      <input
        id={inputId}
        className={`
          w-full px-4 py-2.5 rounded-lg
          bg-surface-input border border-white/10
          text-white placeholder-gray-500
          focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50
          transition-colors duration-200
          disabled:opacity-50 disabled:cursor-not-allowed
          ${error ? "border-red-500/60" : ""}
          ${className}
        `}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
