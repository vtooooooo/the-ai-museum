/** The museum's mark: an arched doorway with a point of light — an entrance and an idea. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0 text-brass">
      <path d="M6 29V14a10 10 0 0120 0v15" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10.5 29V15a5.5 5.5 0 0111 0v14" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <circle cx="16" cy="16" r="2.2" fill="currentColor" />
      <path d="M3 29h26" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
