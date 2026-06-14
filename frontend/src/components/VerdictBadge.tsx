import { AlertTriangle, CheckCircle, AlertCircle, XCircle } from "lucide-react";

type Verdict = "Likely Safe" | "Suspicious" | "Likely Scam" | "Highly Likely Scam";

interface Props {
  verdict: Verdict;
  large?: boolean;
}

const config: Record<Verdict, { color: string; bg: string; border: string; Icon: React.ElementType }> = {
  "Likely Safe": {
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    Icon: CheckCircle,
  },
  Suspicious: {
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    Icon: AlertCircle,
  },
  "Likely Scam": {
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    Icon: AlertTriangle,
  },
  "Highly Likely Scam": {
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    Icon: XCircle,
  },
};

export default function VerdictBadge({ verdict, large = false }: Props) {
  const { color, bg, border, Icon } = config[verdict] ?? config["Suspicious"];

  return (
    <span
      className={`inline-flex items-center gap-2 border rounded-full font-semibold ${color} ${bg} ${border} ${
        large ? "px-5 py-2 text-base" : "px-3 py-1 text-xs"
      }`}
    >
      <Icon size={large ? 18 : 13} />
      {verdict}
    </span>
  );
}
