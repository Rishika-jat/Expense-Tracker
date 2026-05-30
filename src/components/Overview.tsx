import React, { useMemo } from "react";
import { Transaction, Budget } from "../types";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Percent,
  Wallet,
  AlertTriangle,
  ArrowUpRight,
} from "lucide-react";
import { motion } from "motion/react";

interface OverviewProps {
  transactions: Transaction[];
  budgets: Budget[];
  onTabChange: (tab: string) => void;
}

const COLORS = [
  "#6366f1", // Indigo
  "#10b981", // Emerald
  "#3b82f6", // Blue
  "#f59e0b", // Amber
  "#ef4444", // Red
  "#ec4899", // Pink
  "#8b5cf6", // Purple
  "#06b6d4", // Cyan
];

export default function Overview({ transactions, budgets, onTabChange }: OverviewProps) {
  // 1. Math formulas for general dashboard
  const math = useMemo(() => {
    let totalInflow = 0;
    let totalOutflow = 0;

    const categoryOutflowMap: Record<string, number> = {};

    transactions.forEach((t) => {
      if (t.type === "income") {
        totalInflow += t.amount;
      } else {
        totalOutflow += t.amount;
        categoryOutflowMap[t.category] = (categoryOutflowMap[t.category] || 0) + t.amount;
      }
    });

    const netSavings = totalInflow - totalOutflow;
    const savingsRate = totalInflow > 0 ? (netSavings / totalInflow) * 100 : 0;

    // Convert category map is for Pie Chart
    const pieData = Object.entries(categoryOutflowMap).map(([name, value]) => ({
      name,
      value: Math.round(value * 100) / 100,
    })).sort((a, b) => b.value - a.value);

    // Calculate dynamic temporal cash flow (line chart map grouped by Date)
    // Grouping by date or simplified simulated month distribution
    const sortedTxByDate = [...transactions].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const monthlyMap: Record<string, { month: string; Income: number; Expense: number }> = {};
    
    sortedTxByDate.forEach((t) => {
      let label = "Other";
      try {
        const d = new Date(t.date);
        label = d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
      } catch (e) {
        label = t.date;
      }

      if (!monthlyMap[label]) {
        monthlyMap[label] = { month: label, Income: 0, Expense: 0 };
      }

      if (t.type === "income") {
        monthlyMap[label].Income += t.amount;
      } else {
        monthlyMap[label].Expense += t.amount;
      }
    });

    // Take the last 10 entries for cleaner chart representation
    const chartData = Object.values(monthlyMap);

    return {
      totalInflow,
      totalOutflow,
      netSavings,
      savingsRate,
      pieData,
      chartData,
    };
  }, [transactions]);

  // 2. Determine budget risks
  const budgetTrackers = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      });

    return budgets.map((b) => {
      const currentSpent = categoryTotals[b.category] || 0;
      const percentage = b.limit > 0 ? (currentSpent / b.limit) * 100 : 0;
      const status: "ok" | "warning" | "exceeded" =
        percentage >= 100 ? "exceeded" : percentage >= 80 ? "warning" : "ok";

      return {
        ...b,
        currentSpent,
        percentage,
        status,
      };
    });
  }, [transactions, budgets]);

  const activeAlerts = useMemo(() => {
    return budgetTrackers.filter((b) => b.status !== "ok");
  }, [budgetTrackers]);

  return (
    <div className="space-y-6">
      {/* 4 Summary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Total Inflow
            </span>
            <h3 className="text-2xl font-mono font-bold text-slate-900 dark:text-white">
              ${math.totalInflow.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-500 font-medium">
              <TrendingUp className="w-3 h-3" />
              <span>Earnings & deposits</span>
            </div>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Total Outflow
            </span>
            <h3 className="text-2xl font-mono font-bold text-slate-900 dark:text-white">
              ${math.totalOutflow.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-rose-500 font-medium">
              <TrendingDown className="w-3 h-3" />
              <span>Expenses & bills</span>
            </div>
          </div>
          <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-xl">
            <TrendingDown className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Net Savings
            </span>
            <h3 className={`text-2xl font-mono font-bold ${math.netSavings >= 0 ? "text-slate-900 dark:text-white" : "text-rose-600"}`}>
              ${math.netSavings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
              <Wallet className="w-3 h-3" />
              <span>Account surplus balance</span>
            </div>
          </div>
          <div className={`p-3 rounded-xl ${math.netSavings >= 0 ? "bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400" : "bg-red-50 text-red-600"}`}>
            <Wallet className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Savings Rate
            </span>
            <h3 className="text-2xl font-mono font-bold text-slate-900 dark:text-white">
              {math.savingsRate.toFixed(1)}%
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-indigo-500 font-medium">
              <Percent className="w-3 h-3" />
              <span>Surplus percentage</span>
            </div>
          </div>
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Percent className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      {/* Budget alerts list */}
      {activeAlerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 bg-amber-50 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200 border border-amber-200/50 dark:border-amber-900/30 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-display font-semibold text-sm">Budget Alerts Active</p>
              <div className="text-xs text-amber-800 dark:text-amber-300 mt-0.5 space-y-1">
                {activeAlerts.map((act) => (
                  <div key={act.id}>
                    • <strong>{act.category}</strong>: Spent <strong>${act.currentSpent}</strong> of ${act.limit} ({act.percentage.toFixed(0)}% limit {act.status === "exceeded" ? "exceeded!" : "approaching!"})
                  </div>
                ))}
              </div>
            </div>
          </div>
          <button
            onClick={() => onTabChange("budgets")}
            className="text-xs font-medium px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl cursor-pointer self-start md:self-center transition-colors font-sans"
          >
            Adjust Limits
          </button>
        </motion.div>
      )}

      {/* Charts section Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cash Flow Line Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-100">
                Cash Flow Activity
              </h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-sans">
                Chronological deposits vs expense records layout
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-emerald-500">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" /> Inflow
              </span>
              <span className="flex items-center gap-1.5 text-indigo-500">
                <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full" /> Outflow
              </span>
            </div>
          </div>

          <div className="h-72 w-full font-mono text-xs">
            {math.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={math.chartData}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#64748b" }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748b" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.95)",
                      borderRadius: "12px",
                      color: "#fff",
                      border: "none",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="Income"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorIncome)"
                  />
                  <Area
                    type="monotone"
                    dataKey="Expense"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorExpense)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                No cashflow records recorded yet
              </div>
            )}
          </div>
        </div>

        {/* Category Expense Pie Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl flex flex-col">
          <div className="mb-4">
            <h2 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-100">
              Outflow Distribution
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-sans">
              Proportionate split across logged categories
            </p>
          </div>

          <div className="h-56 relative flex items-center justify-center font-mono text-xs">
            {math.pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={math.pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {math.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`$${value}`, "Spent"]}
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.95)",
                      borderRadius: "12px",
                      color: "#fff",
                      border: "none",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 font-sans">
                No expense transactions found
              </div>
            )}
          </div>

          {/* Color Indicators List */}
          <div className="mt-auto space-y-2 max-h-40 overflow-y-auto pr-1">
            {math.pieData.slice(0, 5).map((entry, index) => {
              const share = math.totalOutflow > 0 ? (entry.value / math.totalOutflow) * 100 : 0;
              return (
                <div key={entry.name} className="flex items-center justify-between text-xs font-sans">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-slate-600 dark:text-slate-300 font-medium">{entry.name}</span>
                  </div>
                  <div className="text-right text-slate-400 font-mono">
                    <span className="text-slate-900 dark:text-white font-semibold mr-1">
                      ${entry.value.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                    </span>
                    ({share.toFixed(0)}%)
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Extra helper card highlighting AI Integration */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-5 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-900/10 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">💡</span>
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 font-display">
              Interested in personalized saving milestones or expense predictions?
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-sans">
              Our artificial intelligence scanning modules query the system against secure benchmarks.
            </p>
          </div>
        </div>
        <button
          onClick={() => onTabChange("ai-advice")}
          className="text-xs font-semibold px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-600/10 transition-colors shrink-0 cursor-pointer"
        >
          Check AI Spending Advice
        </button>
      </motion.div>
    </div>
  );
}
