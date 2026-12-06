import { cn } from '@/src/lib/utils';

interface PokeballGraphicProps {
  readonly className?: string;
  readonly variant?: 'detailed' | 'mark';
}

export function PokeballGraphic({
  className,
  variant = 'detailed',
}: PokeballGraphicProps) {
  if (variant === 'mark') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn('shrink-0', className)}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.75" />
        <path
          d="M2.6 12H8.5M15.5 12H21.4"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.75" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0 select-none', className)}
      role="img"
      aria-label="Poké Ball"
    >
      <defs>
        <linearGradient id="pb-top" x1="80" y1="16" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
        <linearGradient id="pb-bottom" x1="80" y1="80" x2="80" y2="144" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
      </defs>
      {/* Top crimson hemisphere */}
      <path
        d="M16 80C16 44.6538 44.6538 16 80 16C115.346 16 144 44.6538 144 80H16Z"
        fill="url(#pb-top)"
      />
      {/* Bottom pearl hemisphere */}
      <path
        d="M144 80C144 115.346 115.346 144 80 144C44.6538 144 16 115.346 16 80H144Z"
        fill="url(#pb-bottom)"
      />
      {/* Subtle specular highlight */}
      <ellipse cx="56" cy="46" rx="18" ry="9" transform="rotate(-24 56 46)" fill="white" fillOpacity="0.22" />
      {/* Outer ring */}
      <circle cx="80" cy="80" r="64" stroke="#181c25" strokeWidth="6" />
      {/* Center band */}
      <rect x="16" y="74" width="128" height="12" fill="#181c25" />
      {/* Center button bezel */}
      <circle cx="80" cy="80" r="20" fill="#181c25" />
      <circle cx="80" cy="80" r="13" fill="#f8fafc" />
      <circle cx="80" cy="80" r="7" stroke="#94a3b8" strokeWidth="2" />
    </svg>
  );
}
