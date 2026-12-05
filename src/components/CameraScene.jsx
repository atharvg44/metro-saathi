export default function CameraScene({ className = '' }) {
  return (
    <svg viewBox="0 0 360 560" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="cs-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A3F41" />
          <stop offset="0.45" stopColor="#292D2F" />
          <stop offset="1" stopColor="#171A1C" />
        </linearGradient>
        <linearGradient id="cs-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#23272A" />
          <stop offset="1" stopColor="#101214" />
        </linearGradient>
        <linearGradient id="cs-sign" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1E3A8A" />
          <stop offset="1" stopColor="#1E40AF" />
        </linearGradient>
        <radialGradient id="cs-vig" cx="0.5" cy="0.42" r="0.72">
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.72" />
        </radialGradient>
        <filter id="cs-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>

      <rect width="360" height="560" fill="url(#cs-bg)" />

      {/* ceiling */}
      <rect width="360" height="96" fill="#1B1F21" />
      <g opacity="0.85">
        <rect x="30" y="26" width="120" height="7" rx="3" fill="#E8EAEB" opacity="0.4" />
        <rect x="200" y="26" width="120" height="7" rx="3" fill="#E8EAEB" opacity="0.4" />
        <rect x="80" y="60" width="200" height="5" rx="2.5" fill="#FDE68A" opacity="0.35" />
      </g>

      {/* columns */}
      <g filter="url(#cs-soft)">
        <rect x="18" y="90" width="34" height="300" fill="#4B5153" opacity="0.55" />
        <rect x="308" y="90" width="34" height="300" fill="#4B5153" opacity="0.55" />
        <rect x="96" y="96" width="20" height="290" fill="#565C5E" opacity="0.32" />
      </g>

      {/* back wall / gates */}
      <g opacity="0.65">
        <rect x="60" y="220" width="240" height="112" rx="4" fill="#212527" />
        <rect x="78" y="236" width="66" height="88" rx="3" fill="#2E3335" stroke="#454B4E" />
        <rect x="216" y="236" width="66" height="88" rx="3" fill="#2E3335" stroke="#454B4E" />
        <path d="M150 236v88M210 236v88" stroke="#4A5053" strokeWidth="3" />
        <rect x="148" y="270" width="64" height="10" rx="5" fill="#22C55E" opacity="0.5" />
      </g>

      {/* floor */}
      <path d="M0 560 L360 560 L300 330 L60 330 Z" fill="url(#cs-floor)" />
      <path d="M60 330 H300" stroke="#4B5153" strokeWidth="2" />
      <path d="M0 560 L150 330M120 560 L180 330M240 560 L210 330M360 560 L300 330" stroke="#2C3134" strokeWidth="2" opacity="0.7" />
      <path d="M92 356 H268" stroke="#FACC15" strokeWidth="5" strokeDasharray="12 9" opacity="0.8" />

      {/* hanging sign */}
      <g>
        <rect x="86" y="132" width="18" height="26" fill="#22282B" opacity="0.8" />
        <rect x="256" y="132" width="18" height="26" fill="#22282B" opacity="0.8" />
        <rect x="34" y="156" width="292" height="86" rx="6" fill="url(#cs-sign)" stroke="#3B62C4" strokeWidth="2" />
        <text x="180" y="190" textAnchor="middle" fontSize="21" fontWeight="700" fill="#FFFFFF" fontFamily="'DM Sans', sans-serif">
          Towards Swargate
        </text>
        <path d="M250 178 h26 m-8 -7 l8 7 l-8 7" stroke="#FFF" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 2)" />
        <text x="180" y="216" textAnchor="middle" fontSize="13" fill="#DBEAFE" fontFamily="'Noto Sans Devanagari', sans-serif">
          स्वारगेटच्या दिशेने
        </text>
        <text x="180" y="232" textAnchor="middle" fontSize="10" letterSpacing="1.5" fill="#BFDBFE">
          PURPLE LINE · PLATFORM 1
        </text>
      </g>

      {/* exit sign */}
      <g transform="translate(268 112)">
        <rect width="66" height="30" rx="4" fill="#15803D" />
        <text x="12" y="20" fontSize="13" fontWeight="700" fill="#fff">Exit</text>
        <path d="M48 15 h8 m-4 -4 v8" stroke="#fff" strokeWidth="2" strokeLinecap="round" transform="rotate(-90 52 15)" />
      </g>

      <rect width="360" height="560" fill="url(#cs-vig)" />
    </svg>
  )
}
