type ProgressBarProps = {
  step: number;
  total: number;
  label?: string;
};

export function ProgressBar({ step, total, label }: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, (step / total) * 100));

  return (
    <div className="flex items-center gap-3.5 text-xs font-medium text-ink-3">
      <span className="px-3 py-1.5 bg-coral-soft text-coral-ink rounded-full font-medium text-xs leading-none">
        Step {step} of {total}
      </span>
      <span className="flex-1 h-0.5 bg-gray-soft rounded-full overflow-hidden">
        <span
          className="block h-full bg-coral transition-[width] duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </span>
      {label && <span>{label}</span>}
    </div>
  );
}
