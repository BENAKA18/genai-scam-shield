import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Search, Loader2, AlertCircle, Sparkles } from "lucide-react";
import type { AnalysisResult } from "../types";
import AnalysisReport from "../components/AnalysisReport";

const EXAMPLE_MESSAGES = [
  {
    label: "Banking Phishing",
    text: "Dear Customer,\n\nYour bank account has been suspended due to suspicious activity. Click the link below immediately to verify your details and restore access.\n\nhttp://secure-bank-verify-account.com\n\nFailure to verify within 24 hours will result in permanent account closure.",
  },
  {
    label: "Lottery Scam",
    text: "CONGRATULATIONS! You have been selected as the winner of the International Lottery Award of $2,500,000 USD. To claim your prize, you must pay a processing fee of $250 to our agent. Contact us at lottery.winner2024@gmail.com with your full name and bank details.",
  },
  {
    label: "Tech Support",
    text: "URGENT: Your computer has been infected with a dangerous virus! Call our Microsoft Certified Support Team immediately at 1-800-XXX-XXXX to remove the virus and protect your files. Do NOT turn off your computer.",
  },
  {
    label: "Legitimate Email",
    text: "Hi Sarah,\n\nJust wanted to confirm our meeting tomorrow at 3 PM in the conference room. I've sent the agenda over to your work email. Let me know if you need anything else before then.\n\nBest,\nMike",
  },
];

export default function AnalyzePage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = async () => {
    if (!message.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) analyze();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 text-indigo-300 text-sm font-medium mb-2">
          <Sparkles size={13} />
          Powered by Groq · llama-3.3-70b-versatile
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold">
          <span className="gradient-text">Scam & Phishing</span>
          <br />
          <span className="text-slate-200">Message Analyzer</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-xl mx-auto">
          Paste any suspicious message and get an instant AI-powered threat analysis with risk score, red flags, and recommended actions.
        </p>
      </motion.div>

      {/* Input card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass rounded-2xl p-5 space-y-4"
      >
        {/* Example buttons */}
        <div className="flex flex-wrap gap-2">
          <span className="text-slate-500 text-xs self-center mr-1">Try example:</span>
          {EXAMPLE_MESSAGES.map((ex) => (
            <button
              key={ex.label}
              onClick={() => { setMessage(ex.text); setResult(null); setError(null); }}
              className="text-xs px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-slate-400 hover:text-slate-200 transition-all duration-150"
            >
              {ex.label}
            </button>
          ))}
        </div>

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste a suspicious message, email, SMS, or any text you want to analyze..."
          rows={7}
          className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-600 text-sm resize-none focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all duration-200"
          aria-label="Message to analyze"
        />

        <div className="flex items-center justify-between">
          <span className="text-slate-600 text-xs">{message.length} chars · Ctrl+Enter to analyze</span>
          <button
            onClick={analyze}
            disabled={loading || !message.trim()}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95 glow-indigo"
            aria-busy={loading}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Search size={16} />
                Analyze Message
              </>
            )}
          </button>
        </div>
      </motion.div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-2xl p-4 text-red-300 text-sm"
            role="alert"
          >
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Analysis Failed</p>
              <p className="text-red-400/80 mt-0.5">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading skeleton */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
            aria-label="Loading analysis"
          >
            {[160, 120, 100].map((h, i) => (
              <div
                key={i}
                className="glass rounded-2xl animate-pulse"
                style={{ height: h }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result */}
      <AnimatePresence>
        {result && !loading && <AnalysisReport result={result} />}
      </AnimatePresence>

      {/* Empty state */}
      {!loading && !result && !error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col items-center gap-4 py-12 text-slate-600"
        >
          <Shield size={56} className="opacity-20" />
          <p className="text-sm">Your analysis report will appear here</p>
        </motion.div>
      )}
    </div>
  );
}
