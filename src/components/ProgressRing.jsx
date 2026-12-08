import { motion } from "framer-motion";

// Anneau de progression animé (SVG).
// Principe : un cercle dont le trait fait toute la circonférence ; on "cache" la partie
// non accomplie avec strokeDashoffset. Le pourcentage vient des props (valeur dérivée).
function ProgressRing({ percent, size = 140, stroke = 12, label = "Globale" }) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - percent / 100);

  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`Progression ${percent} %`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#65E6B5" />
            <stop offset="1" stopColor="#3FC7A0" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(167,139,250,.14)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ring-grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-center">
        <strong>{percent}%</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

export default ProgressRing;
