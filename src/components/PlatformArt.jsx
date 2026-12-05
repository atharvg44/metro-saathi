export default function PlatformArt({ className = '' }) {
  return (
    <svg viewBox="0 0 360 180" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="pa-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0A1322" />
          <stop offset="0.55" stopColor="#16263E" />
          <stop offset="1" stopColor="#0C1524" />
        </linearGradient>
        <linearGradient id="pa-train" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F8FAFC" />
          <stop offset="0.7" stopColor="#DCE4EE" />
          <stop offset="1" stopColor="#B8C4D4" />
        </linearGradient>
        <linearGradient id="pa-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2B3A4F" />
          <stop offset="1" stopColor="#111A29" />
        </linearGradient>
        <radialGradient id="pa-vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id="pa-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#93C5FD" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#1E3A5F" stopOpacity="0.85" />
          <stop offset="1" stopColor="#0F1B2D" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      <rect width="360" height="180" fill="url(#pa-bg)" />

      {/* ceiling + lights */}
      <rect width="360" height="34" fill="#080E1A" />
      {[34, 108, 182, 256, 330].map((x) => (
        <g key={x}>
          <rect x={x - 22} y="13" width="44" height="4" rx="2" fill="#FDE68A" opacity="0.85" />
          <rect x={x - 22} y="18" width="44" height="8" rx="3" fill="#FDE68A" opacity="0.08" />
        </g>
      ))}

      {/* back wall */}
      <rect y="34" width="360" height="82" fill="#13213A" />
      <rect x="16" y="48" width="328" height="56" rx="4" fill="#1B2D4B" />
      <g stroke="#2E4466" strokeWidth="1" opacity="0.7">
        <path d="M60 48v56M120 48v56M180 48v56M240 48v56M300 48v56" />
      </g>
      <text x="24" y="45" fontSize="7" fontWeight="700" letterSpacing="2" fill="#5B7899">DISTRICT COURT</text>

      {/* train */}
      <g transform="translate(46 30)">
        <rect x="0" y="0" width="268" height="118" rx="26" fill="url(#pa-train)" />
        <rect x="0" y="0" width="268" height="22" rx="11" fill="#E91E63" />
        <rect x="0" y="88" width="268" height="10" rx="5" fill="#E91E63" opacity="0.85" />
        <text x="134" y="15" textAnchor="middle" fontSize="9" fontWeight="700" letterSpacing="2.5" fill="#FFF9EF">DISTRICT COURT</text>
        <rect x="18" y="30" width="104" height="46" rx="8" fill="url(#pa-glass)" />
        <rect x="146" y="30" width="104" height="46" rx="8" fill="url(#pa-glass)" />
        <path d="M30 66 L60 36" stroke="#BFDBFE" strokeWidth="3" opacity="0.35" strokeLinecap="round" />
        <path d="M158 66 L188 36" stroke="#BFDBFE" strokeWidth="3" opacity="0.35" strokeLinecap="round" />
        <rect x="38" y="26" width="64" height="4" rx="2" fill="#E0F2FE" opacity="0.5" />
        <rect x="166" y="26" width="64" height="4" rx="2" fill="#E0F2FE" opacity="0.5" />
        <circle cx="118" cy="104" r="7" fill="#0B1422" stroke="#94A3B8" strokeWidth="2" />
        <circle cx="206" cy="104" r="7" fill="#0B1422" stroke="#94A3B8" strokeWidth="2" />
        <circle cx="38" cy="98" r="5" fill="#FDE68A" />
        <circle cx="232" cy="98" r="5" fill="#FDE68A" />
        <rect x="236" y="34" width="16" height="12" rx="3" fill="#FDE68A" opacity="0.85" />
      </g>

      {/* platform floor */}
      <path d="M0 180 L360 180 L318 128 L42 128 Z" fill="url(#pa-floor)" />
      <path d="M42 128 H318" stroke="#FACC15" strokeWidth="4" strokeDasharray="10 7" />
      <path d="M0 168 H360" stroke="#3A4C66" strokeWidth="1.6" opacity="0.7" />
      <path d="M0 180 L120 128M360 180 L240 128M80 180 L150 128M280 180 L210 128" stroke="#33465F" strokeWidth="1" opacity="0.5" />

      {/* people silhouettes */}
      <g fill="#0B1320" opacity="0.9">
        <ellipse cx="102" cy="140" rx="7" ry="13" />
        <circle cx="102" cy="124" r="5" />
        <ellipse cx="122" cy="142" rx="6" ry="12" />
        <circle cx="122" cy="127" r="4.5" />
        <ellipse cx="272" cy="141" rx="7" ry="13" />
        <circle cx="272" cy="125" r="5" />
      </g>

      <rect width="360" height="180" fill="url(#pa-vignette)" />
    </svg>
  )
}
