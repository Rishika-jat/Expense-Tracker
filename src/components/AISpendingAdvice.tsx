import React, { useState, useEffect } from "react";
import { AIAdvice } from "../types";
import { Sparkles, TrendingUp, HelpCircle, Activity, Lightbulb, AlertTriangle, RefreshCcw } from "lucide-react";
import { motion } from "motion/react";

interface AISpendingAdviceProps {
  token: string | null;
  transactionsLength: number;
}

export default function AISpendingAdvice({ token, transactionsLength }: AISpendingAdviceProps) {
  const [adviceData, setAdviceData] = useState<AIAdvice | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAdvice = async () => {
    if (!token) return;
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/ai-advice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to parse advice profile.");
      }

      setAdviceData(data);
    } catch (err: any) {
      setError(err.message || "An issue occured while contacting the advisor.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvice();
  }, [token, transactionsLength]);

  // Determine score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-500 stroke-emerald-500";
    if (score >= 50) return "text-amber-500 stroke-amber-500";
    return "text-rose-500 stroke-rose-500";
  };

  return (
    <div className="space-y-6">
      {/* Advisor intro block */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-start gap-3.5">
          <span className="text-3xl p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 rounded-2xl shrink-0">
            🤖
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-100">
                Gemini Financial Consultant
              </h2>
              <span className="px-2 py-0.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-bold text-[9px] rounded-full">
                AI POWERED
              </span>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 font-sans">
              Our secure server-side models parse your cash flow, budget rules, and subscriptions to generate certified advice.
            </p>
          </div>
        </div>

        <button
          onClick={fetchAdvice}
          disabled={loading}
          id="recalc_financial_health_ai_btn"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-lg shadow-indigo-600/10 disabled:opacity-50"
        >
          <RefreshCcw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Re-evaluating Profile..." : "Re-evaluate Portfolio"}
        </button>
      </div>

      {loading && (
        <div className="py-16 text-center space-y-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <h3 className="font-display font-semibold text-slate-800 dark:text-slate-100">
            Running Financial Audit Modules...
          </h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Computing recurring subscription leases, grocery averages, of surplus balance models using Gemini-3.5-flash.
          </p>
        </div>
      )}

      {error && !loading && (
        <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 text-xs">
          {error}
        </div>
      )}

      {!loading && adviceData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Circular dial tracker of Health score */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex flex-col items-center justify-center text-center">
            <h3 className="font-display font-semibold text-xs text-slate-400 uppercase tracking-widest mb-6">
              Financial Wellness Score
            </h3>

            {/* Circular Gauge */}
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="stroke-slate-100 dark:stroke-slate-800"
                  strokeWidth="8"
                  fill="transparent"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="42"
                  className={getScoreColor(adviceData.spendingScore).split(" ")[1]}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={`${2 * Math.PI * 42}`}
                  initial={{ strokeDashoffset: `${2 * Math.PI * 42}` }}
                  animate={{ strokeDashoffset: `${2 * Math.PI * 42 * (1 - adviceData.spendingScore / 100)}` }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className={`text-3xl font-mono font-bold ${getScoreColor(adviceData.spendingScore).split(" ")[0]}`}>
                  {adviceData.spendingScore}
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-sans font-medium uppercase mt-0.5">
                  Index Rating
                </span>
              </div>
            </div>

            <div className="mt-6 p-3.5 bg-slate-50 dark:bg-slate-950/45 rounded-xl text-[11px] text-slate-400 leading-normal max-w-xs font-sans">
              Score indices above <strong>80+</strong> indicate positive asset surplus accumulation rates. Maintain regular limit definitions.
            </div>
          </div>

          {/* Core recommendation text & advice */}
          <div className="md:col-span-2 space-y-6">
            {/* Advice paragraph */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl" />
              <h3 className="font-display font-semibold text-sm text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-indigo-500" />
                Tailored Advisory
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed font-sans">
                {adviceData.advice}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Savings Opportunity Blocks */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl">
                <h4 className="font-display font-semibold text-[11px] uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  Saving Opportunities
                </h4>
                <div className="space-y-2.5">
                  {adviceData.opportunities.map((opp, idx) => (
                    <div key={idx} className="p-2.5 bg-emerald-50/40 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 rounded-xl text-xs flex items-start gap-2 border border-emerald-100/30">
                      <span className="font-mono text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 px-1.5 py-0.5 rounded text-emerald-700">
                        0{idx + 1}
                      </span>
                      <span className="font-sans font-medium">{opp}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Subscription leaks warnings */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl">
                <h4 className="font-display font-semibold text-[11px] uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Subscription Audits
                </h4>
                <div className="space-y-2.5">
                  {adviceData.recurringAlerts.map((alert, idx) => (
                    <div key={idx} className="p-2.5 bg-amber-50/40 dark:bg-amber-950/20 text-amber-800 dark:text-amber-400 rounded-xl text-xs flex items-start gap-2 border border-amber-100/30">
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <span className="font-sans font-medium">{alert}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
