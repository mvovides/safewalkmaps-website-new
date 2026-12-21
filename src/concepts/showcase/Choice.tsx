import { cn } from '@/lib/cn';

export type ChoiceProps<T extends string> = {
  label: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** A small row of buttons where exactly one is on. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: ChoiceProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex max-w-full shrink-0 overflow-x-auto rounded-pill bg-surface-tertiary p-1',
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'tappable h-9 touch-manipulation whitespace-nowrap rounded-pill px-3.5 text-body-sm font-semibold active:opacity-70',
            option.value === value
              ? 'bg-navy-800 text-white'
              : 'text-ink-secondary hover:text-navy-800',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
