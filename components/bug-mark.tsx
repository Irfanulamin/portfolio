/** The bug. Its two sets of legs are .a and .b, so the CSS can walk them. */
export function BugMark() {
  return (
    <svg viewBox="0 0 40 32" aria-hidden="true">
      <g fill="none" stroke="#121211" strokeWidth="2" strokeLinecap="round">
        <path className="a" d="M12 9L8 3M28 9L32 3M20 24V30" />
        <path className="b" d="M20 8V2M12 23L8 29M28 23L32 29" />
      </g>
      <rect x="6" y="7" width="28" height="18" rx="9" fill="#121211" />
      <circle cx="26" cy="13" r="2" fill="#fff" />
      <circle cx="26" cy="19" r="2" fill="#fff" />
    </svg>
  );
}
