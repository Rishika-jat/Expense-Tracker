import React, { useState } from "react";
import { Landmark, Check, RefreshCw, KeyRound, ArrowRight, ShieldCheck, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BankSyncProps {
  onImportTransactions: (imported: Array<{ description: string; category: string; amount: number; type: "expense" | "income"; date: string }>) => Promise<void>;
  bankConnections: Array<{ bankName: string; lastSyncedAt: string; status: string }>;
  onConnectBank: (bankName: string) => Promise<Array<{ id: string; description: string; category: string; amount: number; type: "expense" | "income"; date: string }>>;
}

const BANKS = [
  { name: "Chase Corporate", id: "chase", color: "bg-blue-600", text: "text-blue-600 font-display font-medium" },
  { name: "Bank of America", id: "boa", color: "bg-red-650", text: "text-red-500 font-display font-medium" },
  { name: "Fidelity Investments", id: "fidelity", color: "bg-emerald-600", text: "text-emerald-600 font-display font-medium" },
  { name: "Capital One Spark", id: "capitalone", color: "bg-blue-900", text: "text-indigo-900 font-display font-medium" },
  { name: "Wells Fargo Bank", id: "wells", color: "bg-amber-600", text: "text-amber-600 font-display font-medium" },
];

export default function BankSync({ onImportTransactions, bankConnections, onConnectBank }: BankSyncProps) {
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [step, setStep] = useState<"choose" | "auth" | "loading" | "review">("choose");
  const [username, setUsername] = useState("");
  const [passcode, setPasscode] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState("");

  // Feed result returned from connection API
  const [mockFeed, setMockFeed] = useState<Array<{ id: string; description: string; category: string; amount: number; type: "expense" | "income"; date: string; checked?: boolean }>>([]);

  const handleBankSelect = (bank: string) => {
    setSelectedBank(bank);
    setStep("auth");
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !passcode) {
      setError("Please key in credential values.");
      return;
    }
    setError("");
    setStep("loading");

    // Reconstruct connection simulation trigger
    try {
      const feed = await onConnectBank(selectedBank!);
      setMockFeed(feed.map((itm) => ({ ...itm, checked: true })));
      // Delay fake connection loading for premium UX feel
      setTimeout(() => {
        setStep("review");
      }, 2500);
    } catch (err: any) {
      setError(err.message || "Failed bank synchronization flow.");
      setStep("auth");
    }
  };

  const handleCheckboxToggle = (id: string) => {
    setMockFeed((prev) =>
      prev.map((f) => (f.id === id ? { ...f, checked: !f.checked } : f))
    );
  };

  const handleImportSubmit = async () => {
    const recordsToImport = mockFeed.filter((x) => x.checked);
    if (recordsToImport.length === 0) return;

    setIsSyncing(true);
    try {
      await onImportTransactions(recordsToImport);
      setStep("choose");
      setSelectedBank(null);
      setUsername("");
      setPasscode("");
    } catch (err: any) {
      setError("Failed importing transactions.");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview status box */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl">
        <h2 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-100">
          Open Finance Sandbox Integration
        </h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-sans mb-4">
          Connect your checking accounts via secure sandbox channels to automatically catalog card swipes.
        </p>

        {bankConnections.length > 0 ? (
          <div className="p-4 bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 rounded-xl space-y-3">
            <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-500" /> Active API Integrations Linked
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {bankConnections.map((conn) => (
                <div key={conn.bankName} className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg flex items-center justify-between">
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200 block">{conn.bankName}</strong>
                    <span className="text-[10px] text-slate-400 font-mono">Linked: {conn.lastSyncedAt.split("T")[0]}</span>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-500 text-white font-bold text-[9px] rounded">
                    CONNECTED
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            No external banks verified in active workspace yet. Connect a mock account below.
          </p>
        )}
      </div>

      {step === "choose" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl">
          <h3 className="font-display font-semibold text-sm text-slate-800 dark:text-slate-200 mb-4">
            Select Sandbox Institution to Connect
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {BANKS.map((b) => (
              <motion.button
                key={b.id}
                whileHover={{ scale: 1.01, y: -2 }}
                onClick={() => handleBankSelect(b.name)}
                className="p-5 border border-slate-100 dark:border-slate-800 text-slate-650 hover:border-indigo-500 dark:hover:border-indigo-500 bg-white/50 dark:bg-slate-950 rounded-2xl flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-colors"
              >
                <Landmark className="w-8 h-8 text-indigo-500" />
                <span className="font-display font-semibold text-xs text-slate-705 dark:text-slate-250 leading-snug">
                  {b.name}
                </span>
                <span className="text-[10px] text-slate-400">Secure PSD2 API Channel</span>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {step === "auth" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl max-w-lg mx-auto"
        >
          <div className="flex items-center gap-3 mb-6">
            <span className="p-2.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 rounded-xl">
              <KeyRound className="w-5 h-5 text-indigo-500" />
            </span>
            <div>
              <h3 className="font-display font-semibold text-base text-slate-850 dark:text-slate-100 leading-snug">
                Connect {selectedBank}
              </h3>
              <p className="text-xs text-slate-400">Enter mock login token credentials</p>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Mock Username / client ID
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="chase_sandbox_user-03"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-sans outline-none text-slate-800 dark:text-slate-100 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Simulation Passcode
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="********"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-sans outline-none text-slate-100 focus:border-indigo-500"
              />
            </div>

            {error && <p className="text-xs text-red-500 bg-red-50 p-2 rounded-lg">{error}</p>}

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setStep("choose")}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-650 dark:text-slate-300 font-medium text-xs rounded-xl cursor-pointer"
              >
                Go Back
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl flex items-center gap-1 cursor-pointer"
              >
                Authenticate Token <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {step === "loading" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-12 rounded-2xl max-w-lg mx-auto text-center space-y-4">
          <RefreshCw className="w-10 h-10 text-indigo-500 animate-spin mx-auto" />
          <h3 className="font-display font-semibold text-base text-slate-800 dark:text-slate-100">
            Establishing Dynamic PSD2 Bridge...
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Validating keys and crawling remote endpoint accounts. Importing mock transaction ledgers shortly.
          </p>
        </div>
      )}

      {step === "review" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl"
        >
          <div className="flex items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-800/80 pb-4 mb-4">
            <div>
              <h3 className="font-display font-semibold text-base text-slate-850 dark:text-slate-100">
                Verify Synced Bank Records
              </h3>
              <p className="text-xs text-slate-400">
                Choose which card swipes to parse & insert into your database.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400 text-xs font-bold rounded-lg font-mono">
              3 items grabbed
            </span>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto mb-6 pr-1">
            {mockFeed.map((f) => (
              <div
                key={f.id}
                className={`p-3.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
                  f.checked
                    ? "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800"
                    : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-850 opacity-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={f.checked}
                    onChange={() => handleCheckboxToggle(f.id)}
                    className="w-4 h-4 text-indigo-500 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                  />
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-200">{f.description}</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">Date: {f.date} | Class: {f.category}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono font-bold text-slate-865 dark:text-slate-105">
                    {f.type === "income" ? "+" : "-"}${f.amount.toFixed(2)}
                  </span>
                  <p className="text-[9px] text-slate-400 uppercase font-semibold">{f.type}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => {
                setStep("choose");
                setSelectedBank(null);
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-250 dark:bg-slate-850 dark:hover:bg-slate-750 text-slate-650 dark:text-slate-300 font-medium text-xs rounded-xl cursor-pointer"
            >
              Cancel Linkage
            </button>
            <button
              onClick={handleImportSubmit}
              disabled={isSyncing || mockFeed.filter((x) => x.checked).length === 0}
              className="px-5 py-2 bg-emerald-650 hover:bg-emerald-700 text-white font-medium text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {isSyncing ? "Saving records..." : "Import Synced Records"}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
