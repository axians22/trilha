/** Barra de progresso (0 a 100), como a do roadpath, num <progress> nativo. */
export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <progress
      value={value}
      max={100}
      aria-label={label}
      className="block h-2 w-full appearance-none overflow-hidden rounded-full bg-slate-100 [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-indigo-600 [&::-webkit-progress-bar]:bg-slate-100 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-indigo-600 [&::-webkit-progress-value]:transition-all"
    />
  );
}
