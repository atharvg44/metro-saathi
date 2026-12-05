export default function MiniRoute({ className = '', labels = true, fit = true }) {
  const pinkDots = [0.15, 0.32, 0.5, 0.68, 0.85].map((t) => ({
    x: 18 + (242 - 18) * t,
    y: 18 + (78 - 18) * t,
  }))
  return (
    <svg viewBox="0 0 340 132" preserveAspectRatio={fit ? 'xMidYMid meet' : 'xMidYMid slice'} className={className} aria-hidden="true">
      <defs>
        <pattern id="mini-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#4B1537" opacity="0.06" />
        </pattern>
      </defs>
      <rect width="340" height="132" fill="#FBF1DF" />
      <rect width="340" height="132" fill="url(#mini-dots)" />

      {/* aqua */}
      <path d="M-10 78H350" stroke="#FFF9EF" strokeWidth="9" />
      <path d="M-10 78H350" stroke="#00ACC1" strokeWidth="4.5" opacity="0.55" />
      {[8, 38, 68, 98, 128, 158, 188, 216, 270, 300, 330].map((x) => (
        <circle key={`a${x}`} cx={x} cy="78" r="2.6" fill="#FFF9EF" stroke="#00ACC1" strokeWidth="1.6" opacity="0.75" />
      ))}

      {/* purple */}
      <path d="M242 -10V142" stroke="#FFF9EF" strokeWidth="9" />
      <path d="M242 -10V142" stroke="#7B1FA2" strokeWidth="4.5" opacity="0.55" />
      {[10, 34, 58, 96, 116, 130].map((y) => (
        <circle key={`p${y}`} cx="242" cy={y} r="2.6" fill="#FFF9EF" stroke="#7B1FA2" strokeWidth="1.6" opacity="0.75" />
      ))}

      {/* pink */}
      <path d="M18 18L242 78" stroke="#FFF9EF" strokeWidth="9" />
      <path d="M18 18L242 78" stroke="#E91E63" strokeWidth="4.5" opacity="0.6" />
      {pinkDots.map((d, i) => (
        <circle key={`k${i}`} cx={d.x} cy={d.y} r="2.6" fill="#FFF9EF" stroke="#E91E63" strokeWidth="1.6" opacity="0.8" />
      ))}

      {/* highlighted demo route */}
      <path d="M104 46L242 78" stroke="#C9A227" strokeWidth="3" fill="none" className="route-dash" />
      <path d="M242 78V101" stroke="#C9A227" strokeWidth="3" fill="none" className="route-dash" />

      {/* you are here */}
      <circle cx="104" cy="46" r="8" fill="#E91E63" opacity="0.35" className="pulse-ring" />
      <circle cx="104" cy="46" r="5.5" fill="#E91E63" stroke="#FFF9EF" strokeWidth="2.4" />

      {/* interchange */}
      <circle cx="242" cy="78" r="7" fill="#FFF9EF" stroke="#C9A227" strokeWidth="3" />
      <circle cx="242" cy="78" r="2" fill="#C9A227" />

      {labels && (
        <g fontFamily="'DM Sans', sans-serif" fontWeight="700" fill="#3B2430" stroke="#FBF1DF" strokeWidth="3" paintOrder="stroke">
          <text x="10" y="12" fontSize="9">Maan</text>
          <text x="112" y="40" fontSize="9">Hinjewadi</text>
          <text x="250" y="16" fontSize="9">PCMC</text>
          <text x="250" y="60" fontSize="9">District Court</text>
          <text x="236" y="112" fontSize="9" textAnchor="end">Mandai</text>
          <text x="250" y="126" fontSize="9">Swargate</text>
          <text x="8" y="70" fontSize="9" fill="#0E7490">Vanaz</text>
          <text x="332" y="94" fontSize="9" textAnchor="end" fill="#0E7490">Ramwadi</text>
        </g>
      )}
    </svg>
  )
}
