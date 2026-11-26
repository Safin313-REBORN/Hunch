import { Link } from 'react-router-dom';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}
      aria-label="Hunch home"
    >
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <circle cx="17" cy="17" r="15" fill="#0E1B1A" />
        <path
          d="M9 21l5-7 4 5 7-9"
          stroke="#FF6B4A"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h" style={{ fontSize: compact ? 24 : 28 }}>
        Hunch
      </span>
    </Link>
  );
}
