/** Boli, el bolillo de la suerte: la mascota y asistente de la web. Los ojos parpadean. */
export function Boli({ className = 'size-12', saluda = false }) {
  return (
    <svg viewBox="0 0 100 104" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="boli-cuerpo" cx="34%" cy="26%" r="78%">
          <stop offset="0" stopColor="#6ee7b7" />
          <stop offset=".55" stopColor="#10b981" />
          <stop offset="1" stopColor="#0f766e" />
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="100" rx="26" ry="3.5" fill="#06302b" opacity=".18" />
      <path
        d="M85 56c8-3 11-10 9-17"
        fill="none"
        stroke="#0f766e"
        strokeWidth="6"
        strokeLinecap="round"
        className={saluda ? 'origin-[85px_56px] animate-saludar' : ''}
      />
      <path d="M15 58c-7 1-11 6-11 13" fill="none" stroke="#0f766e" strokeWidth="6" strokeLinecap="round" />
      <circle cx="50" cy="54" r="38" fill="url(#boli-cuerpo)" />
      <circle cx="50" cy="56" r="25" fill="#fff" />
      <g className="origin-[50px_52px] animate-parpadeo">
        <circle cx="41" cy="52" r="4.6" fill="#06302b" />
        <circle cx="59" cy="52" r="4.6" fill="#06302b" />
        <circle cx="42.6" cy="50.4" r="1.5" fill="#fff" />
        <circle cx="60.6" cy="50.4" r="1.5" fill="#fff" />
      </g>
      <path d="M41 62q9 9 18 0" fill="none" stroke="#06302b" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="33.5" cy="60" r="3.4" fill="#f59e0b" opacity=".6" />
      <circle cx="66.5" cy="60" r="3.4" fill="#f59e0b" opacity=".6" />
      <path d="M50 2l3.4 8.6L62 14l-8.6 3.4L50 26l-3.4-8.6L38 14l8.6-3.4z" fill="#f59e0b" />
      <ellipse cx="33" cy="32" rx="8" ry="5" fill="#fff" opacity=".45" transform="rotate(-35 33 32)" />
    </svg>
  );
}
