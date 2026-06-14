import { motion } from "framer-motion";

interface Props {
  score: number;
}

export default function RiskGauge({ score }: Props) {
  const clampedScore = Math.min(100, Math.max(0, score));

  const getColor = () => {
    if (clampedScore >= 75) return { stroke: "#ef4444", glow: "rgba(239,68,68,0.5)" };
    if (clampedScore >= 45) return { stroke: "#f97316", glow: "rgba(249,115,22,0.5)" };
    if (clampedScore >= 25) return { stroke: "#f59e0b", glow: "rgba(245,158,11,0.5)" };
    return { stroke: "#22c55e", glow: "rgba(34,197,94,0.5)" };
  };

  const { stroke, glow } = getColor();

  // SVG arc parameters
  const radius = 70;
  const cx = 100;
  const cy = 100;
  const startAngle = -210; // degrees
  const totalArcDeg = 240; // degrees
  const endAngle = startAngle + (clampedScore / 100) * totalArcDeg;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const arcPath = (start: number, end: number, r: number) => {
    const s = { x: cx + r * Math.cos(toRad(start)), y: cy + r * Math.sin(toRad(start)) };
    const e = { x: cx + r * Math.cos(toRad(end)), y: cy + r * Math.sin(toRad(end)) };
    const large = end - start > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
  };

  const bgPath = arcPath(startAngle, startAngle + totalArcDeg, radius);
  const fgPath = arcPath(startAngle, endAngle, radius);
  const circumference = (totalArcDeg / 360) * 2 * Math.PI * radius;
  const fgLength = ((clampedScore / 100) * totalArcDeg / 360) * 2 * Math.PI * radius;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <svg width="200" height="160" viewBox="0 0 200 160">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background arc */}
          <path
            d={bgPath}
            fill="none"
            stroke="#1e293b"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Foreground arc */}
          <motion.path
            d={fgPath}
            fill="none"
            stroke={stroke}
            strokeWidth="12"
            strokeLinecap="round"
            filter="url(#glow)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: clampedScore / 100 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />

          {/* Score text */}
          <text
            x="100"
            y="105"
            textAnchor="middle"
            dominantBaseline="middle"
            fill={stroke}
            fontSize="32"
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            {clampedScore}
          </text>
          <text
            x="100"
            y="128"
            textAnchor="middle"
            fill="#64748b"
            fontSize="11"
            fontFamily="Inter, sans-serif"
          >
            RISK SCORE / 100
          </text>
        </svg>
      </div>
    </div>
  );
}
