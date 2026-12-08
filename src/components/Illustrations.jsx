// Illustrations vectorielles (SVG) dessinées pour SkillUp.
// Ce sont des composants sans état : purement décoratifs (aria-hidden).

// Catalogue : livre ouvert et cubes flottants.
export function BookIllustration() {
  return (
    <svg viewBox="0 0 260 150" className="illu" aria-hidden="true">
      <defs>
        <linearGradient id="b-cover" x1="0" x2="1"><stop offset="0" stopColor="#4935E8" /><stop offset="1" stopColor="#865BFF" /></linearGradient>
        <linearGradient id="b-cube" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a68bff" /><stop offset="1" stopColor="#6a57ff" /></linearGradient>
      </defs>
      <ellipse cx="130" cy="138" rx="96" ry="8" fill="#4935E8" opacity=".12" />
      <path d="M130 134 Q86 116 22 124 L22 36 Q86 28 130 46 Q174 28 238 36 L238 124 Q174 116 130 134 Z" fill="url(#b-cover)" />
      <path d="M130 44 Q90 22 32 30 L32 118 Q90 110 130 128 Z" fill="#fff" />
      <path d="M130 44 Q170 22 228 30 L228 118 Q170 110 130 128 Z" fill="#f4f1ff" />
      <path d="M130 44 L130 128" stroke="#d9d2ff" strokeWidth="2" />
      {[52, 64, 76, 88, 100].map((y) => (
        <g key={y}>
          <path d={`M46 ${y - 8} Q86 ${y - 14} 118 ${y}`} stroke="#d9d2ff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d={`M142 ${y} Q174 ${y - 14} 214 ${y - 8}`} stroke="#d9d2ff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>
      ))}
      <rect x="20" y="8" width="22" height="22" rx="6" fill="url(#b-cube)" transform="rotate(-14 31 19)" />
      <rect x="222" y="4" width="16" height="16" rx="5" fill="url(#b-cube)" opacity=".8" transform="rotate(18 230 12)" />
      <circle cx="246" cy="64" r="5" fill="#865BFF" opacity=".6" />
      <circle cx="10" cy="70" r="4" fill="#4935E8" opacity=".4" />
    </svg>
  );
}

// Révisions : calendrier et réveil.
export function CalendarIllustration() {
  const cells = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) cells.push({ x: 74 + c * 30, y: 66 + r * 22, hot: r === 1 && c === 2 });
  }
  return (
    <svg viewBox="0 0 260 150" className="illu" aria-hidden="true">
      <defs>
        <linearGradient id="c-head" x1="0" x2="1"><stop offset="0" stopColor="#4935E8" /><stop offset="1" stopColor="#865BFF" /></linearGradient>
      </defs>
      <ellipse cx="136" cy="142" rx="96" ry="7" fill="#4935E8" opacity=".12" />
      <rect x="60" y="22" width="140" height="114" rx="16" fill="#fff" stroke="#e1dbff" strokeWidth="2" />
      <path d="M60 50 L60 38 Q60 22 76 22 L184 22 Q200 22 200 38 L200 50 Z" fill="url(#c-head)" />
      <rect x="90" y="12" width="9" height="20" rx="4.5" fill="#17172F" />
      <rect x="161" y="12" width="9" height="20" rx="4.5" fill="#17172F" />
      {cells.map((cell) => (
        <rect key={`${cell.x}-${cell.y}`} x={cell.x} y={cell.y} width="22" height="15" rx="4" fill={cell.hot ? "#865BFF" : "#EAE6FF"} />
      ))}
      <circle cx="206" cy="112" r="27" fill="#fff" stroke="#4935E8" strokeWidth="4" />
      <path d="M206 98 L206 112 L216 118" stroke="#17172F" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <rect x="22" y="30" width="20" height="20" rx="6" fill="#865BFF" opacity=".85" transform="rotate(-12 32 40)" />
      <rect x="226" y="40" width="14" height="14" rx="4" fill="#4935E8" opacity=".55" transform="rotate(16 233 47)" />
      <circle cx="36" cy="104" r="5" fill="#865BFF" opacity=".5" />
    </svg>
  );
}
