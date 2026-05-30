import React, { useMemo, useState } from "react";
import { Transaction } from "../types";
import { CalendarCheck, AlertCircle, Sparkles, CheckSquare, Plus, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";

interface RecurringManagerProps {
  transactions: Transaction[];
  onPayRecurring: (id: string) => Promise<void>;
}

export default function RecurringManager({ transactions, onPayRecurring }: RecurringManagerProps) {
  const [successMsg, setSuccessMsg] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Filter templates
  const recurringTemplates = useMemo(() => {
    return transactions.filter((t) => t.isRecurring);
  }, [transactions]);

  // Check which are due
  const evaluatedTemplates = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    const today = new Date(todayStr);

    return recurringTemplates.map((t) => {
      let status: "due" | "future" = "future";
      if (t.nextRecurringDate) {
        const nextDate = new Date(t.nextRecurringDate);
        if (nextDate <= today) {
          status = "due";
        }
      }
      return {
        ...t,
        status,
      };
    });
  }, [recurringTemplates]);

  // Aggregate paid historical lists
  const payLogs = useMemo(() => {
    return transactions.filter((t) => t.description.startsWith("[Paid]"));
  }, [transactions]);

  const handlePay = async (id: string, description: string) => {
    setLoadingId(id);
    try {
      await onPayRecurring(id);
      setSuccessMsg(`Cleared transaction: "${description}" successfully logged in ledger!`);
      setTimeout(() => setSuccessMsg(""), 4500);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-100">
              Contract & Subscription Manager
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-sans">
              Evaluate fixed interval spending liabilities and processing timelines
            </p>
          </div>
          <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold font-mono rounded-xl">
            {recurringTemplates.length} templates registered
          </span>
        </div>

        {successMsg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-xs flex items-center gap-2 mb-4"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{successMsg}</span>
          </motion.div>
        )}

        {evaluatedTemplates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {evaluatedTemplates.map((item) => {
              const isDue = item.status === "due";
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -2 }}
                  className={`p-5 rounded-2xl border transition-all ${
                    isDue
                      ? "bg-amber-50/25 dark:bg-amber-950/10 border-amber-200/50 dark:border-amber-900/10 shadow-sm"
                      : "bg-white dark:bg-slate-950 border-slate-100 dark:border-slate-850"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-semibold text-sm text-slate-800 dark:text-slate-200">
                          {item.description}
                        </span>
                        {isDue && (
                          <span className="px-2 py-0.5 bg-amber-500 text-white text-[9px] font-bold rounded">
                            DUE
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-400 font-mono">
                        <span className="uppercase font-semibold">{item.recurringFrequency}</span>
                        <span>•</span>
                        <span>Next Date: {item.nextRecurringDate || "N/A"}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-md font-mono font-bold text-slate-900 dark:text-white">
                        ${item.amount.toFixed(2)}
                      </span>
                      <p className="text-[10px] text-slate-400 capitalize">{item.type}</p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-400 font-sans">
                      Category: <strong>{item.category}</strong>
                    </span>

                    <button
                      onClick={() => handlePay(item.id, item.description)}
                      disabled={loadingId === item.id}
                      className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg flex items-center gap-1 cursor-pointer transition-colors ${
                        isDue
                          ? "bg-amber-500 hover:bg-amber-600 text-white"
                          : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <CalendarCheck className="w-3.5 h-3.5" />
                      {loadingId === item.id ? "Processing..." : "Log Occurrence"}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-slate-400 bg-slate-50/20 dark:bg-slate-950/20 rounded-xl border border-dashed border-slate-200 dark:border-slate-850">
            <span className="text-3xl">♻️</span>
            <p className="text-sm font-semibold mt-1">No Recurring Payments Registered</p>
            <p className="text-xs text-slate-450 mt-1 max-w-sm mx-auto px-5">
              Check "Enable Recurring Schedule" checkbox inside the <strong>Transactions Tab</strong> while saving records to monitor contracts here.
            </p>
          </div>
        )}
      </div>

      {/* historically paid logs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl">
        <h3 className="font-display font-semibold text-sm text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-emerald-500" />
          Occurrence Process Audits
        </h3>

        {payLogs.length > 0 ? (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {payLogs.map((log) => (
              <div key={log.id} className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl flex items-center justify-between text-xs border border-slate-100/50 dark:border-slate-850">
                <div className="space-y-0.5">
                  <p className="font-medium text-slate-700 dark:text-slate-200">{log.description}</p>
                  <p className="text-[10px] text-slate-450 font-mono">Paid on: {log.date}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-700 dark:text-slate-200 font-mono">${log.amount.toFixed(2)}</span>
                  <p className="text-[10px] text-slate-400 capitalize">{log.category}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-6">
            No historical occurrences processed yet. Use "Log Occurrence" on your due templates above to clear bills!
          </p>
        )}
      </div>
    </div>
  );
}
