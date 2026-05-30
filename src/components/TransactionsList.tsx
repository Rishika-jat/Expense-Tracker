import React, { useState, useMemo } from "react";
import { Transaction } from "../types";
import {
  FileUp,
  Search,
  Filter,
  Trash2,
  Edit2,
  Briefcase,
  Layers,
  Calendar,
  X,
  Plus,
  RefreshCcw,
  CheckCircle,
} from "lucide-react";
import { motion } from "motion/react";

interface TransactionsListProps {
  transactions: Transaction[];
  onAddTransaction: (payload: Omit<Transaction, "id" | "userId">) => Promise<void>;
  onDeleteTransaction: (id: string) => Promise<void>;
  onUpdateTransaction: (id: string, payload: Partial<Transaction>) => Promise<void>;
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

export default function TransactionsList({
  transactions,
  onAddTransaction,
  onDeleteTransaction,
  onUpdateTransaction,
}: TransactionsListProps) {
  // Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "expense" | "income">("all");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Form toggle states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Form parameters
  const [formType, setFormType] = useState<"expense" | "income">("expense");
  const [formCategory, setFormCategory] = useState("Food");
  const [formAmount, setFormAmount] = useState("");
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formDescription, setFormDescription] = useState("");
  const [formIsRecurring, setFormIsRecurring] = useState(false);
  const [formFrequency, setFormFrequency] = useState<"daily" | "weekly" | "monthly" | "yearly">("monthly");
  
  // Submit errors
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter computations
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchSearch =
        t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.amount.toString().includes(searchTerm);

      const matchType = typeFilter === "all" || t.type === typeFilter;
      const matchCategory = categoryFilter === "All" || t.category === categoryFilter;

      return matchSearch && matchType && matchCategory;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, searchTerm, typeFilter, categoryFilter]);

  // CSV Export Utility
  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) return;

    const headers = ["ID", "Type", "Category", "Amount ($)", "Date", "Description", "Recurring", "Frequency"];
    const rows = filteredTransactions.map((t) => [
      t.id,
      t.type,
      t.category,
      t.amount,
      t.date,
      `"${t.description.replace(/"/g, '""')}"`,
      t.isRecurring ? "Yes" : "No",
      t.recurringFrequency || "N/A",
    ]);

    const csvContent = [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `ledgersphere_transactions_export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Create Submit handler
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAmount || parseFloat(formAmount) <= 0) {
      setFormError("Amount must be a positive number.");
      return;
    }
    if (!formDescription.trim()) {
      setFormError("Description is required.");
      return;
    }

    setFormError("");
    setIsSubmitting(true);

    try {
      await onAddTransaction({
        type: formType,
        category: formCategory,
        amount: parseFloat(formAmount),
        date: formDate,
        description: formDescription.trim(),
        isRecurring: formIsRecurring,
        recurringFrequency: formIsRecurring ? formFrequency : undefined,
      });

      // Clear Form state
      setFormAmount("");
      setFormDescription("");
      setFormIsRecurring(false);
      setShowAddForm(false);
    } catch (err: any) {
      setFormError(err.message || "Could not insert record.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit setup
  const startEdit = (t: Transaction) => {
    setEditingTransaction(t);
    setFormType(t.type);
    setFormCategory(t.category);
    setFormAmount(t.amount.toString());
    setFormDate(t.date);
    setFormDescription(t.description);
    setFormIsRecurring(t.isRecurring);
    setFormFrequency(t.recurringFrequency || "monthly");
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTransaction) return;
    if (!formAmount || parseFloat(formAmount) <= 0) {
      setFormError("Amount must be positive.");
      return;
    }

    setFormError("");
    setIsSubmitting(true);

    try {
      await onUpdateTransaction(editingTransaction.id, {
        type: formType,
        category: formCategory,
        amount: parseFloat(formAmount),
        date: formDate,
        description: formDescription,
        isRecurring: formIsRecurring,
        recurringFrequency: formIsRecurring ? formFrequency : undefined,
      });
      setEditingTransaction(null);
    } catch (err: any) {
      setFormError(err.message || "Failed update.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Filter Header action bar */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="flex-1 flex flex-col sm:flex-row gap-3">
          {/* Text Filter Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              name="search_term"
              id="search_transactions_input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search description, tags, amount..."
              className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-sm outline-none text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-600 dark:focus:border-indigo-500 transition-all font-sans"
            />
          </div>

          {/* Category Dropdown Selector */}
          <div className="relative w-full sm:w-48">
            <Filter className="absolute left-3 top-3.5 w-3.5 h-3.5 text-slate-400" />
            <select
              name="category_filter"
              id="category_filter_dropdown"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full pl-8 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-xs font-sans outline-none text-slate-600 dark:text-slate-300 focus:border-indigo-500 appearance-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Type Select & CSV Exports & Plus Buttons */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-slate-100 dark:bg-slate-950 p-1 rounded-xl flex items-center">
            {(["all", "expense", "income"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                  typeFilter === t
                    ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-500 dark:text-slate-500 dark:hover:text-slate-400"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCSV}
            id="export_transactions_csv_btn"
            disabled={filteredTransactions.length === 0}
            className="p-2.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-350 border border-slate-100 dark:border-slate-800 rounded-xl cursor-pointer transition-colors disabled:opacity-40"
            title="Export CSV"
          >
            <FileUp className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setEditingTransaction(null);
              setShowAddForm(!showAddForm);
            }}
            id="add_new_transaction_btn"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/15 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Add / Edit Form Modal Container */}
      {(showAddForm || editingTransaction) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/60 p-6 rounded-2xl relative"
        >
          <button
            onClick={() => {
              setShowAddForm(false);
              setEditingTransaction(null);
            }}
            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <h3 className="font-display font-semibold text-base text-slate-800 dark:text-slate-100 mb-4">
            {editingTransaction ? "Edit Transaction Form" : "Log New Transaction Form"}
          </h3>

          <form onSubmit={editingTransaction ? handleEditSubmit : handleAddSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Type selection */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormType("expense")}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg text-center cursor-pointer border ${
                      formType === "expense"
                        ? "bg-rose-50 dark:bg-rose-950/20 text-rose-600 border-rose-200 dark:border-rose-900/30"
                        : "bg-white dark:bg-slate-950 text-slate-400 border-slate-100 dark:border-slate-800"
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormType("income")}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg text-center cursor-pointer border ${
                      formType === "income"
                        ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border-emerald-200 dark:border-emerald-900/30"
                        : "bg-white dark:bg-slate-950 text-slate-400 border-slate-100 dark:border-slate-800"
                    }`}
                  >
                    Income
                  </button>
                </div>
              </div>

              {/* Category Picker */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Category
                </label>
                <select
                  name="form_category"
                  id="form_category_select"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-lg text-xs font-sans outline-none text-slate-705 cursor-pointer focus:border-indigo-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Transaction Amount */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Amount ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  placeholder="Total (e.g. 14.99)"
                  id="form_amount_input"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-lg text-xs font-sans outline-none text-slate-800 dark:text-slate-100 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Date */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  id="form_date_input"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-lg text-xs font-sans outline-none text-slate-800 dark:text-slate-105 cursor-pointer focus:border-indigo-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Grocery haul, salary, freelancer fee, etc."
                  id="form_description_input"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-lg text-xs font-sans outline-none text-slate-800 dark:text-slate-105 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Recurring payment setup toggle */}
            <div className="p-4 bg-white dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="form_is_recurring_checkbox"
                  checked={formIsRecurring}
                  onChange={(e) => setFormIsRecurring(e.target.checked)}
                  className="mt-1 w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                />
                <div>
                  <label htmlFor="form_is_recurring_checkbox" className="font-display font-semibold text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                    Enable Recurring Schedule
                  </label>
                  <p className="text-[10px] text-slate-400 font-sans">
                    Log this template in your active subscription manager & projected forecast sheets
                  </p>
                </div>
              </div>

              {formIsRecurring && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-sans">Frequency:</span>
                  <select
                    value={formFrequency}
                    onChange={(e) => setFormFrequency(e.target.value as any)}
                    className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg text-xs font-sans outline-none text-slate-700 cursor-pointer"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              )}
            </div>

            {formError && (
              <p className="text-xs text-red-500 p-1 border border-red-200 bg-red-50 rounded-lg">
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingTransaction(null);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-250 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-650 dark:text-slate-300 font-medium text-xs rounded-xl cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="submit_transaction_form_btn"
                disabled={isSubmitting}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl cursor-pointer transition-colors"
              >
                {isSubmitting ? "Saving record..." : "Save Record"}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Transactions Data Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-50 dark:border-slate-800/65 flex items-center justify-between">
          <h4 className="font-display font-semibold text-sm text-slate-800 dark:text-slate-200">
            Ledger Audit ({filteredTransactions.length} records)
          </h4>
          <span className="text-[10px] font-mono text-slate-400">
            Filtered view items sorted chronological
          </span>
        </div>

        <div className="overflow-x-auto">
          {filteredTransactions.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-50 dark:border-slate-800/50 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider bg-slate-50/50 dark:bg-slate-950/20">
                  <th className="px-6 py-3.5">Details</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5 text-right">Amount</th>
                  <th className="px-6 py-3.5 text-center">Indicators</th>
                  <th className="px-6 py-3.5 text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50 text-xs">
                {filteredTransactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className="hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-sans font-medium text-slate-700 dark:text-slate-250">
                        {tx.description}
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                        Ref: {tx.id}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350">
                        {tx.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-sans">
                      {tx.date}
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-bold">
                      <span
                        className={tx.type === "income" ? "text-emerald-500" : "text-slate-705 dark:text-slate-205"}
                      >
                        {tx.type === "income" ? "+" : "-"}${tx.amount.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {tx.isRecurring && (
                          <span
                            className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-indigo-50 dark:bg-indigo-950/30 text-indigo-500 border border-indigo-100 dark:border-indigo-900/30 font-mono capitalize"
                            title={`Recurring: ${tx.recurringFrequency}`}
                          >
                            ♻️ {tx.recurringFrequency}
                          </span>
                        )}
                        {tx.bankSynced && (
                          <span
                            className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 border border-emerald-100 dark:border-emerald-900/10 font-mono"
                            title="Imported from synced Bank API Feed"
                          >
                            🏦 Synced
                          </span>
                        )}
                        {!tx.isRecurring && !tx.bankSynced && (
                          <span className="text-slate-300 dark:text-slate-600 text-[10px]">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 text-slate-400">
                        <button
                          onClick={() => startEdit(tx)}
                          className="p-1.5 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition-all cursor-pointer"
                          title="Modify"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          className="p-1.5 hover:text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition-all cursor-pointer"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 bg-slate-50/20">
              <span className="text-3xl mb-2">🔍</span>
              <p className="text-sm font-semibold">No records found matching current query</p>
              <p className="text-xs text-slate-400 mt-1">Try relaxing filters or search terms.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
