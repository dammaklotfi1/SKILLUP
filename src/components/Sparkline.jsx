// Mini-graphique (7 derniers jours). Les points sont calculés à partir des données reçues :
// x réparti sur la largeur, y proportionnel à la valeur maximale.
function Sparkline({ data, color = "#4935E8" }) {
  const max = Math.max(...data, 1);
  const W = 100;
  const H = 32;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - 3 - (v / max) * (H - 8);
    return [x, y];
  });
  const line = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const gradientId = `spark-${color.replace("#", "")}`;

  return (
    <svg className="sparkline" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".28" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

export default Sparkline;
