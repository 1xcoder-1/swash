export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="swash logo"
      className={className}
    >
      <path
        d="M18.4 5.2C16.9 3.9 14.7 3.3 12.6 3.9 10.2 4.5 8.8 6.7 9.5 8.6c.6 1.7 2.5 2.3 4.3 2.8 2 .5 4 1.1 4.7 2.9.8 2.1-.7 4.4-3.1 5.1-2.3.6-4.7 0-6.3-1.3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path d="M4.2 18.6c2.6 1.4 5.5 1.7 8.2 1.1" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}
