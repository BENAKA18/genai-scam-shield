import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  History,
  Trash2,
  Download,
  Search,
  Clock,
  AlertTriangle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { AnalysisResult } from "../types";
import VerdictBadge from "../components/VerdictBadge";

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/history");
      const data = await res.json();
      setAnalyses(Array.isArray(data) ? data : []);
    } catch {
      setAnalyses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const deleteOne = async (id: number) => {
    await fetch(`/api/history/${id}`, { method: "DELETE" });
    setAnalyses((prev) => prev.filter((a) => a.id !== id));
  };

  const clearAll = async () => {
    await fetch("/api/history", { method: "DELETE" });
    setAnalyses([]);
    setConfirmClear(false);
  };

  const filtered = analyses.filter(
    (a) =>
      a.message.toLowerCase().includes(search.toLowerCase()) ||
      a.category.toLowerCase().includes(search.toLowerCase()) ||
      a.verdict.toLowerCase().includes(search.toLowerCase())
  );

  // Stats
  const avgScore = analyses.length
    ? Math.round(analyses.reduce((s, a) => s + a.risk_score, 0) / analyses.length)
    : 0;
  const highRisk = analyses.filter((a) => a.risk_score >= 75).length;
  const scamCount = analyses.filter((a) =>
    a.verdict.includes("Scam")
  ).length;

  const scoreColor = (score: number) =>
    score >= 75
      ? "text-red-400"
      : score >= 45
      ? "text-orange-400"
      : score >= 25
      ? "text-amber-400"
      : "text-emerald-400";

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <History className="text-indigo-400" size={28} />
            Analysis History
          </h1>
          <p className="text-slate-500 text-sm mt-1">{analyses.length} analyses stored</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchHistory}
            className="p-2.5 glass rounded-xl text-slate-400 hover:text-slate-200 transition-colors"
            title="Refresh"
            aria-label="Refresh history"
          >
            <RefreshCw size={16} />
          </button>
          {analyses.length > 0 && (
            confirmClear ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-400">Sure?</span>
                <button
                  onClick={clearAll}
                  className="px-3 py-1.5 bg-red-600/80 hover:bg-red-600 rounded-lg text-xs text-white font-medium"
                >
                  Yes, clear all
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 glass rounded-lg text-xs text-slate-400"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="flex items-center gap-2 px-3 py-2 glass rounded-xl text-red-400 hover:text-red-300 text-sm transition-colors"
              >
                <Trash2 size={14} />
                Clear All
              </button>
            )
          )}
        </div>
      </motion.div>

      {/* Stats */}
      {analyses.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4"
        >
          {[
            { label: "Total Analyzed", value: analyses.length, color: "text-indigo-400" },
            { label: "Avg Risk Score", value: avgScore, color: scoreColor(avgScore) },
            { label: "High Risk Found", value: highRisk, color: highRisk > 0 ? "text-red-400" : "text-slate-400" },
          ].map((stat) => (
            <div key={stat.label} className="glass rounded-2xl p-4 text-center">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-slate-500 text-xs mt-1">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      )}

      {/* Search */}
      {analyses.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="relative"
        >
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by message, category, or verdict..."
            className="w-full bg-slate-900/60 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 transition-all"
            aria-label="Search history"
          />
        </motion.div>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass rounded-2xl h-24 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4 py-20 text-slate-600"
        >
          <Clock size={52} className="opacity-20" />
          <p className="text-sm">
            {analyses.length === 0
              ? "No analyses yet — analyze a message to get started"
              : "No results matching your search"}
          </p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass rounded-2xl overflow-hidden"
            >
              {/* Row */}
              <div className="flex items-center gap-4 p-4">
                {/* Score badge */}
                <div
                  className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold ${
                    item.risk_score >= 75
                      ? "bg-red-500/15 text-red-400 border border-red-500/25"
                      : item.risk_score >= 45
                      ? "bg-orange-500/15 text-orange-400 border border-orange-500/25"
                      : item.risk_score >= 25
                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/25"
                      : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                  }`}
                >
                  {item.risk_score}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <VerdictBadge verdict={item.verdict} />
                    <span className="text-xs text-slate-500 hidden sm:block">{item.category}</span>
                  </div>
                  <p className="text-sm text-slate-400 truncate">{item.message}</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => window.open(`/api/report/${item.id}`, "_blank")}
                    className="p-2 glass rounded-lg text-slate-400 hover:text-indigo-400 transition-colors"
                    title="Download PDF"
                    aria-label="Download PDF report"
                  >
                    <Download size={14} />
                  </button>
                  <button
                    onClick={() => deleteOne(item.id)}
                    className="p-2 glass rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                    title="Delete"
                    aria-label="Delete analysis"
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                    className="p-2 glass rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
                    aria-label={expanded === item.id ? "Collapse" : "Expand"}
                  >
                    {expanded === item.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>
              </div>

              {/* Expanded detail */}
              <AnimatePresence>
                {expanded === item.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-white/5 px-4 py-4 space-y-4 bg-black/20">
                      {/* Full message */}
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Message</p>
                        <p className="text-sm text-slate-300 whitespace-pre-wrap">{item.message}</p>
                      </div>

                      {/* Red flags */}
                      <div>
                        <p className="text-xs text-red-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                          <AlertTriangle size={11} /> Red Flags
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {item.red_flags.map((f, j) => (
                            <span
                              key={j}
                              className="text-xs bg-red-500/10 border border-red-500/20 text-red-300 rounded-lg px-2.5 py-1"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Explanation */}
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Explanation</p>
                        <p className="text-sm text-slate-400">{item.explanation}</p>
                      </div>

                      {/* Recommendations */}
                      <div>
                        <p className="text-xs text-emerald-400 uppercase tracking-wider mb-2">Recommendations</p>
                        <ul className="space-y-1">
                          {item.recommendations.map((r, j) => (
                            <li key={j} className="text-sm text-slate-400 flex items-start gap-2">
                              <span className="text-emerald-400 shrink-0">✓</span>
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
