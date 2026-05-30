import React, { useState } from "react";
import { Landmark, ArrowRight, ShieldCheck, TrendingUp, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface LoginScreenProps {
  onLoginSuccess: (user: { id: string; email: string; name: string }, token: string) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-radial from-slate-50 to-slate-200 dark:from-slate-900 dark:to-slate-950 p-4 transition-colors duration-300">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white dark:bg-slate-900 shadow-2xl rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden"
        >
          {/* Top visual graphic accent */}
          <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 dark:from-indigo-950 dark:to-violet-950 p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-8 -mt-8" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-violet-500/20 rounded-full blur-xl -ml-6 -mb-6" />
            
            <div className="flex items-center gap-3 relative z-10 mb-4">
              <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md">
                <Landmark className="w-6 h-6 text-white" />
              </div>
              <span className="font-display font-medium tracking-tight text-xl">LedgerSphere</span>
            </div>

            <h2 className="text-2xl font-display font-bold relative z-10 leading-tight">
              Polished Personal Finance Dashboard
            </h2>
            <p className="text-slate-100/80 text-sm mt-1 font-sans">
              Take complete, secure control of your spending habits and recurring contracts.
            </p>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Verify or Create Account
                </label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    id="login_email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email (e.g. you@example.com)"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-500 text-sm font-sans outline-none text-slate-900 dark:text-white transition-all"
                  />
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2">
                  Enter your email to sign in. New emails will instantly create an account pre-populated with realistic mock records to preview!
                </p>
              </div>

              {error && (
                <div id="login_error_box" className="p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-xs rounded-xl border border-red-100 dark:border-red-900/30">
                  {error}
                </div>
              )}

              <button
                type="submit"
                id="login_btn_submit"
                disabled={loading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-medium text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 dark:shadow-none transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Authenticating Account..." : "Continue to Personal Dashboard"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/60 grid grid-cols-3 gap-3 text-center text-[10px] text-slate-400 dark:text-slate-500">
              <div className="flex flex-col items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                <span>Secure Storage</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-slate-400" />
                <span>Rich Analytics</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-slate-400" />
                <span>AI Insights</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
