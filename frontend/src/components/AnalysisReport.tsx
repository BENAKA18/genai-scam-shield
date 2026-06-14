import { motion } from "framer-motion";
import {
  AlertTriangle,
  BookOpen,
  CheckSquare,
  Download,
  Tag,
} from "lucide-react";
import type { AnalysisResult } from "../types";
import RiskGauge from "./RiskGauge";
import VerdictBadge from "./VerdictBadge";

interface Props {
  result: AnalysisResult;
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: "easeOut" },
  }),
};

export default function AnalysisReport({ result }: Props) {
  const handleDownload = () => {
    window.open(`/api/report/${result.id}`, "_blank");
  };

  const scoreColor =
    result.risk_score >= 75
      ? "text-red-400"
      : result.risk_score >= 45
      ? "text-orange-400"
      : result.risk_score >= 25
      ? "text-amber-400"
      : "text-emerald-400";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-5"
    >
      {/* Header row */}
      <motion.div
        custom={0}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="glass rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6"
      >
        <RiskGauge score={result.risk_score} />

        <div className="flex-1 space-y-3 text-center sm:text-left">
          <VerdictBadge verdict={result.verdict} large />
          <div>
            <p className="text-slate-400 text-sm mb-1">Category</p>
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <Tag size={14} className="text-indigo-400" />
              <span className="font-semibold text-slate-200 text-lg">{result.category}</span>
            </div>
          </div>
          <p className="text-slate-500 text-xs">
            Analyzed {new Date(result.created_at).toLocaleString()}
          </p>
        </div>

        {/* Download button */}
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600/80 hover:bg-indigo-600 border border-indigo-500/50 rounded-xl text-sm font-medium text-white transition-all duration-200 hover:scale-105 active:scale-95"
        >
          <Download size={15} />
          PDF Report
        </button>
      </motion.div>

      {/* Red Flags */}
      <motion.div
        custom={1}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="glass rounded-2xl p-5"
      >
        <h3 className="flex items-center gap-2 font-semibold text-red-400 mb-4 text-sm uppercase tracking-widest">
          <AlertTriangle size={16} />
          Red Flags Detected ({result.red_flags.length})
        </h3>
        <div className="grid sm:grid-cols-2 gap-2">
          {result.red_flags.map((flag, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.07 }}
              className="flex items-start gap-2.5 bg-red-500/8 border border-red-500/20 rounded-xl px-3.5 py-2.5"
            >
              <span className="mt-0.5 w-2 h-2 rounded-full bg-red-400 shrink-0" />
              <span className="text-sm text-slate-300">{flag}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Explanation */}
      <motion.div
        custom={2}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="glass rounded-2xl p-5"
      >
        <h3 className="flex items-center gap-2 font-semibold text-indigo-400 mb-3 text-sm uppercase tracking-widest">
          <BookOpen size={16} />
          Detailed Explanation
        </h3>
        <p className="text-slate-300 leading-relaxed text-sm">{result.explanation}</p>
      </motion.div>

      {/* Recommendations */}
      <motion.div
        custom={3}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="glass rounded-2xl p-5"
      >
        <h3 className="flex items-center gap-2 font-semibold text-emerald-400 mb-4 text-sm uppercase tracking-widest">
          <CheckSquare size={16} />
          Recommended Actions
        </h3>
        <div className="space-y-2">
          {result.recommendations.map((rec, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.07 }}
              className="flex items-start gap-2.5"
            >
              <span className="mt-0.5 text-emerald-400 shrink-0">✓</span>
              <span className="text-sm text-slate-300">{rec}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
