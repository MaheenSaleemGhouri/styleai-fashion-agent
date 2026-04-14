type Size = "sm" | "md" | "lg";

interface LoadingSpinnerProps {
  size?: Size;
  label?: string;
  className?: string;
}

const sizes: Record<Size, string> = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-10 w-10 border-[3px]",
};

export function LoadingSpinner({
  size = "md",
  label = "Loading",
  className = "",
}: LoadingSpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-block animate-spin rounded-full border-brand-gold/30 border-t-brand-gold ${sizes[size]} ${className}`}
    />
  );
}
