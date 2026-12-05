export default function Peacock({ className = 'h-12 w-12' }) {
  const feathers = [
    { a: -72, c: '#0E7490' },
    { a: -48, c: '#0F766E' },
    { a: -24, c: '#15803D' },
    { a: 0, c: '#0F766E' },
    { a: 24, c: '#15803D' },
    { a: 48, c: '#0F766E' },
    { a: 72, c: '#0E7490' },
  ]
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {/* tail fan */}
      <g transform="translate(26 43)">
        {feathers.map((f, i) => (
          <g key={i} transform={`rotate(${f.a})`}>
            <line x1="0" y1="0" x2="0" y2="-17" stroke={f.c} strokeWidth="3.4" strokeLinecap="round" />
            <ellipse cx="0" cy="-19.5" rx="4.1" ry="5.5" fill={f.c} />
            <ellipse cx="0" cy="-20" rx="2.7" ry="3.8" fill="#0E7490" />
            <ellipse cx="0" cy="-20.4" rx="1.6" ry="2.3" fill="#7C3AED" />
            <circle cx="0" cy="-20.8" r="0.9" fill="#1E0B26" />
          </g>
        ))}
      </g>

      {/* body */}
      <ellipse cx="25" cy="49" rx="7.8" ry="10" fill="#5B1478" />
      <path d="M19 44c3 3 6 5 10 6" stroke="#B85C93" strokeWidth="1.1" fill="none" opacity="0.65" strokeLinecap="round" />

      {/* neck */}
      <path
        d="M27 44c1.2-6 3-11 6-16 1.6-2.8 3.5-4.4 5.6-4.4"
        fill="none"
        stroke="#0E7490"
        strokeWidth="5.6"
        strokeLinecap="round"
      />
      <path
        d="M27.6 43.2c1-5.4 2.8-9.8 5.5-14.4 1.5-2.6 3.1-4.1 4.9-4.2"
        fill="none"
        stroke="#67E8F9"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* head */}
      <circle cx="39.5" cy="23.5" r="4.7" fill="#0E7490" stroke="#C9A227" strokeWidth="0.9" />
      <circle cx="41" cy="22.4" r="1.15" fill="#FFF7E8" />
      <circle cx="41.2" cy="22.5" r="0.62" fill="#140A13" />
      <path d="M44.1 23.2l4.6 1.2-4.6 1.7z" fill="#C9A227" />

      {/* crown */}
      <path d="M36.6 19.4l-1.1-4M39.6 18.4l.4-4.3M42.6 19.2l2-3.8" stroke="#C9A227" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="35.4" cy="14.9" r="1" fill="#E7CE8C" />
      <circle cx="40" cy="13.6" r="1" fill="#C9A227" />
      <circle cx="44.8" cy="14.8" r="1" fill="#E7CE8C" />

      {/* legs */}
      <path d="M22 58.5l-1.6 5M28 58.5l.2 5" stroke="#C9A227" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M20.4 63.5h3.2M28.2 63.5h3.1" stroke="#C9A227" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  )
}
