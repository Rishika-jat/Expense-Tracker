import React, { useState, useMemo } from "react";
import { Budget, Transaction } from "../types";
import { Plus, Trash2, AlertTriangle, PiggyBank, Target, HelpCircle } from "lucide-react";
import { motion } from "motion/react";

interface BudgetsListProps {
  budgets: Budget[];
  transactions: Transaction[];
  onSetBudget: (category: string, limit: number) => Promise<void>;
  onDeleteBudget: (id: string) => Promise<void>;
}

const CATEGORIES = [
  "Food",
  "Housing",
  "Transport",
  "Utilities",
  "Entertainment",
  "Freelance",
  "Salary",
  "Investment",
  "Healthcare",
  "Education",
  "Shopping",
  "Other",
];

export default function BudgetsList({ budgets, transactions, onSetBudget, onDeleteBudget }: BudgetsListProps) {
  const [formCategory, setFormCategory] = useState("Food");
  const [formLimit, setFormLimit] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Compute total spent per category
  const categoryTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        totals[t.category] = (totals[t.category] || 0) + t.amount;
      });
    return totals;
  }, [transactions]);

  // Aggregate stats
  const budgetTrackerList = useMemo(() => {
    return budgets.map((b) => {
      const spent = categoryTotals[b.category] || 0;
      const percentage = b.limit > 0 ? (spent / b.limit) * 100 : 0;
      const surplus = b.limit - spent;

      return {
        ...b,
        spent,
        percentage,
        surplus,
      };
    });
  }, [budgets, categoryTotals]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const parsedLimit = parseFloat(formLimit);
    if (isNaN(parsedLimit) || parsedLimit <= 0) {
      setError("Please specify a budget amount greater than zero.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSetBudget(formCategory, parsedLimit);
      setFormLimit("");
    } catch (err: any) {
      setError(err.message || "Could not update limit.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Set budgets form */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl h-fit">
        <div className="flex items-center gap-2 mb-4">
          <span className="p-1.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-lg">
            <Target className="w-5 h-5" />
          </span>
          <h3 className="font-display font-semibold text-base text-slate-800 dark:text-slate-100">
            Define Target Budget
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Select Category
            </label>
            <select
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-sans outline-none text-slate-705 cursor-pointer focus:border-indigo-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Limit Target Amount ($)
            </label>
            <input
              type="number"
              placeholder="e.g. 500.00"
              required
              value={formLimit}
              onChange={(e) => setFormLimit(e.target.value)}
              id="budget_limit_amount_input"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-sans outline-none text-slate-800 dark:text-slate-100 focus:border-indigo-500"
            />
          </div>

          {error && <p className="text-xs text-red-500 bg-red-50 p-2 rounded-lg">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            id="budget_saving_submit_btn"
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/10 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {isSubmitting ? "Updating Limit..." : "Establish Category Budget"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/60 p-1 flex items-start gap-2.5 text-[11px] text-slate-400 leading-snug">
          <HelpCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <p>
            When spending hits <strong>80%</strong>, we will trigger a yellow warning badge. Exceeding <strong>100%</strong> flashes a red alert bar.
          </p>
        </div>
      </div>

      {/* active alerts list */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl">
          <h2 className="font-display font-semibold text-base text-slate-800 dark:text-slate-100 mb-1">
            Active Expenditure Thresholds
          </h2>
          <p className="text-xs text-slate-400 mb-6">
            Compare monthly payouts against target limits
          </p>

          {budgetTrackerList.length > 0 ? (
            <div className="space-y-6">
              {budgetTrackerList.map((tracker) => {
                const isOver = tracker.percentage >= 100;
                const isWarning = tracker.percentage >= 80 && tracker.percentage < 100;

                let barColorClass = "bg-emerald-500";
                if (isOver) barColorClass = "bg-rose-500";
                else if (isWarning) barColorClass = "bg-amber-500";

                return (
                  <div key={tracker.id} className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {tracker.category}
                        </span>
                        {isOver ? (
                          <span className="px-1.5 py-0.5 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/10 text-[9px] font-bold rounded">
                            OVER BUDGET
                          </span>
                        ) : isWarning ? (
                          <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/10 text-[9px] font-bold rounded">
                            RISK REACHED
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/10 text-[9px] font-bold rounded">
                            SURPLUS OK
                          </span>
                        )}
                      </div>

                      <div className="text-slate-400 text-[11px] font-mono">
                        <span className="text-slate-800 dark:text-white font-bold">
                          ${tracker.spent.toFixed(0)}
                        </span>{" "}
                        / ${tracker.limit.toFixed(0)}
                      </div>
                    </div>

                    {/* Progress Bar background */}
                    <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(tracker.percentage, 100)}%` }}
                        transition={{ duration: 0.5 }}
                        className={`h-full rounded-full ${barColorClass}`}
                      />
                    </div>

                    {/* Meta indicator row */}
                    <div className="flex justify-between text-[10px] text-slate-400 font-sans">
                      <span>{tracker.percentage.toFixed(0)}% consumed</span>
                      <button
                        onClick={() => onDeleteBudget(tracker.id)}
                        className="text-rose-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer transition-colors"
                        title="Delete limit"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove limit
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl border border-dashed border-slate-200 dark:border-slate-800/80">
              <span className="text-3xl">🎯</span>
              <p className="text-sm font-semibold mt-1">No Budget Targets Established</p>
              <p className="text-xs text-slate-400 px-5 mt-1">
                Enter your category limits inside the left-hand form to begin monitoring risks.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
