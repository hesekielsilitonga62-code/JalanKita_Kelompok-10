export function Icon({ name, className = "ico", style }) {
  return (
    <svg className={className} style={style} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  );
}

export function SvgSprite() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
      aria-hidden="true"
    >
      <defs>
        <symbol id="i-road" viewBox="0 0 24 24">
          <path d="M6 22 9 2m9 20L15 2M12 3v3m0 4v4m0 4v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="i-pin" viewBox="0 0 24 24">
          <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
        </symbol>
        <symbol id="i-shield" viewBox="0 0 24 24">
          <path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Z" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="m8 12 3 3 5-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="i-camera" viewBox="0 0 24 24">
          <path d="M3 6h5l2-3h4l2 3h5v14H3Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="12" cy="13" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
        </symbol>
        <symbol id="i-plus" viewBox="0 0 24 24">
          <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="i-check" viewBox="0 0 24 24">
          <path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
        <symbol id="i-clock" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M12 6v6l4 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="i-alert" viewBox="0 0 24 24">
          <path d="m12 3 10 18H2Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M12 9v5m0 3v.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="i-eye" viewBox="0 0 24 24">
          <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
        </symbol>
        <symbol id="i-lock" viewBox="0 0 24 24">
          <rect x="5" y="10" width="14" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M8 10V6a4 4 0 1 1 8 0v4m-4 4v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="i-list" viewBox="0 0 24 24">
          <path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </symbol>
        <symbol id="i-arrow" viewBox="0 0 24 24">
          <path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
        <symbol id="i-copy" viewBox="0 0 24 24">
          <rect x="8" y="8" width="13" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M16 8V3H3v13h5" fill="none" stroke="currentColor" strokeWidth="2" />
        </symbol>
        <symbol id="i-trash" viewBox="0 0 24 24">
          <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="i-map" viewBox="0 0 24 24">
          <path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </symbol>
        <symbol id="i-refresh" viewBox="0 0 24 24">
          <path d="M20 7A9 9 0 1 0 21 14M20 3v5h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="i-pole" viewBox="0 0 24 24">
          <path d="M4 22h12M10 22V12l6-9h5M15 3h-5v5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
        <symbol id="i-sign" viewBox="0 0 24 24">
          <path d="m12 2 8 8-8 8-8-8 8-8ZM12 18v4M8 22h8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M12 7v4m0 2v.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </symbol>
        <symbol id="i-light" viewBox="0 0 24 24">
          <rect x="7" y="2" width="10" height="15" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M12 17v5M8 22h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="5.5" r="1.4" fill="currentColor" />
          <circle cx="12" cy="9.5" r="1.4" fill="currentColor" />
          <circle cx="12" cy="13.5" r="1.4" fill="currentColor" />
        </symbol>
        <symbol id="i-lamp" viewBox="0 0 24 24">
          <path d="M5 22h9M9 22V7q0-4 4-4h5M16 3h5v3h-5zM17 9l-1 2m5-2 1 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
        <symbol id="i-barrier" viewBox="0 0 24 24">
          <path d="M4 22V4M20 22V4M2 7h20v7H2ZM7 7l5 7m2-7 5 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
      </defs>
    </svg>
  );
}
