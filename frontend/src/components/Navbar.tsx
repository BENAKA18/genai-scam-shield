import { Shield, History, Zap } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

export default function Navbar() {
  const { pathname } = useLocation();

  const navLink = (to: string, label: string, Icon: React.ElementType) => {
    const active = pathname === to;
    return (
      <Link
        to={to}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
          active
            ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
            : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
        }`}
      >
        <Icon size={16} />
        {label}
      </Link>
    );
  };

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 glass border-b border-white/8"
    >
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="absolute inset-0 bg-indigo-500 blur-md opacity-40 group-hover:opacity-60 transition-opacity rounded-lg" />
            <div className="relative bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-lg">
              <Shield size={20} className="text-white" />
            </div>
          </div>
          <div>
            <span className="font-bold text-lg gradient-text">AI Scam Shield</span>
            <div className="flex items-center gap-1 -mt-1">
              <Zap size={10} className="text-indigo-400" />
              <span className="text-[10px] text-slate-500 font-medium tracking-wider uppercase">
                Powered by Groq
              </span>
            </div>
          </div>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-2">
          {navLink("/", "Analyze", Shield)}
          {navLink("/history", "History", History)}
        </div>
      </div>
    </motion.nav>
  );
}
