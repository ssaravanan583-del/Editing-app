/** Original VT Video Studio mark: a "VT" monogram in the signal/violet gradient
 * — the same gradient reused on the active playhead as the app's signature. */
export function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="vtGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5FE1C9" />
          <stop offset="1" stopColor="#8B7CFF" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="#17181D" />
      <path d="M6 8L15 24H18V20.5L11 8H6Z" fill="url(#vtGrad)" />
      <path d="M17 8L24 20.5V8H26.5V24H23L17 13V8Z" fill="url(#vtGrad)" />
    </svg>
  );
}
