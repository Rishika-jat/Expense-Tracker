import React, { useState, useEffect } from "react";
import { User, Transaction, Budget, BankConnection } from "./types";
import Overview from "./components/Overview";
import TransactionsList from "./components/TransactionsList";
import BudgetsList from "./components/BudgetsList";
import RecurringManager from "./components/RecurringManager";
import BankSync from "./components/BankSync";
import AISpendingAdvice from "./components/AISpendingAdvice";
import {
  Landmark,
  LayoutDashboard,
  Receipt,
  Target,
  RefreshCcw,
  Sparkles,
  LogOut,
  Sun,
  Moon,
  User as UserIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Prepopulated static seed data (Rishikajat03)
const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    "id": "t-usr-1780150500008-1",
    "userId": "usr-1780150500008",
    "type": "income",
    "category": "Salary",
    "amount": 4200,
    "date": "2026-05-05",
    "description": "Monthly Corporate Salary Transfer",
    "isRecurring": true,
    "recurringFrequency": "monthly",
    "nextRecurringDate": "2026-07-04"
  },
  {
    "id": "t-usr-1780150500008-2",
    "userId": "usr-1780150500008",
    "type": "income",
    "category": "Freelance",
    "amount": 850,
    "date": "2026-05-20",
    "description": "UI/UX Consult Milestone",
    "isRecurring": false
  },
  {
    "id": "t-usr-1780150500008-3",
    "userId": "usr-1780150500008",
    "type": "expense",
    "category": "Housing",
    "amount": 1200,
    "date": "2026-05-06",
    "description": "Apartment Monthly Rent",
    "isRecurring": true,
    "recurringFrequency": "monthly",
    "nextRecurringDate": "2026-07-05"
  },
  {
    "id": "t-usr-1780150500008-4",
    "userId": "usr-1780150500008",
    "type": "expense",
    "category": "Food",
    "amount": 84.5,
    "date": "2026-05-28",
    "description": "Whole Foods Premium Grocery Shopping",
    "isRecurring": false
  },
  {
    "id": "t-usr-1780150500008-5",
    "userId": "usr-1780150500008",
    "type": "expense",
    "category": "Food",
    "amount": 45.2,
    "date": "2026-05-25",
    "description": "Corner Bistro Dinner with Friends",
    "isRecurring": false
  },
  {
    "id": "t-usr-1780150500008-6",
    "userId": "usr-1780150500008",
    "type": "expense",
    "category": "Utilities",
    "amount": 110,
    "date": "2026-05-15",
    "description": "Fidelity Electric & Gas Bill",
    "isRecurring": true,
    "recurringFrequency": "monthly",
    "nextRecurringDate": "2026-06-14"
  },
  {
    "id": "t-usr-1780150500008-7",
    "userId": "usr-1780150500008",
    "type": "expense",
    "category": "Transport",
    "amount": 45,
    "date": "2026-05-22",
    "description": "Fuel Refill Gas Station",
    "isRecurring": false
  },
  {
    "id": "t-usr-1780150500008-8",
    "userId": "usr-1780150500008",
    "type": "expense",
    "category": "Entertainment",
    "amount": 14.99,
    "date": "2026-05-18",
    "description": "Netflix Premium HD Stream Plan",
    "isRecurring": true,
    "recurringFrequency": "monthly",
    "nextRecurringDate": "2026-06-17"
  },
  {
    "id": "t-hist-1780150633456",
    "userId": "usr-1780150500008",
    "type": "income",
    "category": "Salary",
    "amount": 4200,
    "date": "2026-06-04",
    "description": "[Paid] Monthly Corporate Salary Transfer",
    "isRecurring": false
  },
  {
    "id": "t-hist-1780150643911",
    "userId": "usr-1780150500008",
    "type": "expense",
    "category": "Housing",
    "amount": 1200,
    "date": "2026-06-05",
    "description": "[Paid] Apartment Monthly Rent",
    "isRecurring": false
  }
];

const INITIAL_BUDGETS: Budget[] = [
  {
    "id": "b-usr-1780150500008-2",
    "userId": "usr-1780150500008",
    "category": "Utilities",
    "limit": 300
  },
  {
    "id": "b-usr-1780150500008-3",
    "userId": "usr-1780150500008",
    "category": "Transport",
    "limit": 200
  },
  {
    "id": "b-usr-1780150500008-4",
    "userId": "usr-1780150500008",
    "category": "Entertainment",
    "limit": 150
  },
  {
    "id": "b-1780150663622",
    "userId": "usr-1780150500008",
    "category": "Food",
    "limit": 500
  }
];

export default function App() {
  // Directly initialized user settings
  const [user] = useState<User>({
    id: "usr-1780150500008",
    email: "rishikajat03@gmail.com",
    name: "Rishikajat03"
  });
  const [token] = useState<string>("tok-usr-1780150500008");

  // Local state initialized securely with presets
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem("ledgersphere_transactions");
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem("ledgersphere_budgets");
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  });

  const [bankConnections, setBankConnections] = useState<BankConnection[]>(() => {
    const saved = localStorage.getItem("ledgersphere_bank_connections");
    return saved ? JSON.parse(saved) : [];
  });

  const [isDataLoading, setIsDataLoading] = useState(false);
  const [activeTab, setActiveTab3] = useState("overview");
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Sync states to local storage
  useEffect(() => {
    localStorage.setItem("ledgersphere_transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("ledgersphere_budgets", JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem("ledgersphere_bank_connections", JSON.stringify(bankConnections));
  }, [bankConnections]);

  // Theme control effect
  useEffect(() => {
    const savedTheme = localStorage.getItem("ledgersphere_theme");
    const preferDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const shouldBeDark = savedTheme === "dark" || (!savedTheme && preferDark);
    
    setIsDarkMode(shouldBeDark);
    if (shouldBeDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("ledgersphere_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("ledgersphere_theme", "light");
    }
  };

  // REST and Memory Operations callbacks
  const handleAddTransaction = async (payload: Omit<Transaction, "id" | "userId">) => {
    const newTx: Transaction = {
      ...payload,
      id: `t-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: user.id
    };

    if (newTx.isRecurring && newTx.recurringFrequency) {
      const transactionDate = new Date(newTx.date);
      if (newTx.recurringFrequency === "daily") {
        transactionDate.setDate(transactionDate.getDate() + 1);
      } else if (newTx.recurringFrequency === "weekly") {
        transactionDate.setDate(transactionDate.getDate() + 7);
      } else if (newTx.recurringFrequency === "monthly") {
        transactionDate.setMonth(transactionDate.getMonth() + 1);
      } else if (newTx.recurringFrequency === "yearly") {
        transactionDate.setFullYear(transactionDate.getFullYear() + 1);
      }
      newTx.nextRecurringDate = transactionDate.toISOString().split("T")[0];
    }

    setTransactions(prev => [newTx, ...prev]);

    // Optional background REST post sync (falls back silently)
    fetch("/api/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    }).catch(() => {});
  };

  const handleDeleteTransaction = async (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));

    // Optional background REST sync (falls back silently)
    fetch(`/api/transactions/${id}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    }).catch(() => {});
  };

  const handleUpdateTransaction = async (id: string, payload: Partial<Transaction>) => {
    setTransactions((prev) => prev.map((t) => t.id === id ? { ...t, ...payload } : t));

    // Optional background REST sync (falls back silently)
    fetch(`/api/transactions/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    }).catch(() => {});
  };

  const handleSetBudget = async (category: string, limit: number) => {
    setBudgets((prev) => {
      const existingIndex = prev.findIndex((b) => b.category.toLowerCase() === category.toLowerCase());
      if (existingIndex !== -1) {
        return prev.map((b, idx) => idx === existingIndex ? { ...b, limit } : b);
      }
      return [...prev, { id: `b-${Date.now()}`, userId: user.id, category, limit }];
    });

    // Optional background REST sync (falls back silently)
    fetch("/api/budgets", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({ category, limit }),
    }).catch(() => {});
  };

  const handleDeleteBudget = async (id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));

    // Optional background REST sync (falls back silently)
    fetch(`/api/budgets/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${token}` },
    }).catch(() => {});
  };

  const handlePayRecurring = async (id: string) => {
    const templateIdx = transactions.findIndex(t => t.id === id);
    if (templateIdx === -1) return;

    const template = transactions[templateIdx];
    const triggerDate = template.nextRecurringDate || new Date().toISOString().split("T")[0];

    const historicalTx: Transaction = {
      id: `t-hist-${Date.now()}`,
      userId: user.id,
      type: template.type,
      category: template.category,
      amount: template.amount,
      date: triggerDate,
      description: `[Paid] ${template.description}`,
      isRecurring: false,
    };

    const originalNext = new Date(triggerDate);
    if (template.recurringFrequency === "daily") {
      originalNext.setDate(originalNext.getDate() + 1);
    } else if (template.recurringFrequency === "weekly") {
      originalNext.setDate(originalNext.getDate() + 7);
    } else if (template.recurringFrequency === "monthly") {
      originalNext.setMonth(originalNext.getMonth() + 1);
    } else if (template.recurringFrequency === "yearly") {
      originalNext.setFullYear(originalNext.getFullYear() + 1);
    }
    const nextRecurringDate = originalNext.toISOString().split("T")[0];

    setTransactions((prev) => {
      const updated = prev.map((t) => t.id === id ? { ...t, nextRecurringDate } : t);
      return [historicalTx, ...updated];
    });

    // Optional background REST sync (falls back silently)
    fetch(`/api/transactions/pay-recurring/${id}`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}` },
    }).catch(() => {});
  };

  const handleConnectBank = async (bankName: string) => {
    const newConn: BankConnection = {
      id: `conn-${Date.now()}`,
      userId: user.id,
      bankName,
      status: "connected",
      lastSyncedAt: new Date().toISOString()
    };

    setBankConnections((prev) => {
      const filtered = prev.filter((c) => c.bankName !== bankName);
      return [...filtered, newConn];
    });

    const mockFeed = [
      { id: `mfeed-${Date.now()}-1`, description: `${bankName} POS Gas Refuel`, category: "Transport", amount: 35.80, type: "expense" as const, date: new Date().toISOString().split("T")[0] },
      { id: `mfeed-${Date.now()}-2`, description: `${bankName} Uber Eats Grub`, category: "Food", amount: 42.50, type: "expense" as const, date: new Date().toISOString().split("T")[0] },
      { id: `mfeed-${Date.now()}-3`, description: "Refund Credit Merchant Corp", category: "Freelance", amount: 150.00, type: "income" as const, date: new Date().toISOString().split("T")[0] },
    ];

    // Optional background REST sync (falls back silently)
    fetch("/api/bank/connect", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({ bankName }),
    }).catch(() => {});

    return mockFeed;
  };

  const handleImportBankTransactions = async (importedRecords: Array<{ description: string; category: string; amount: number; type: "expense" | "income"; date: string }>) => {
    const newTxs = importedRecords.map((record) => ({
      ...record,
      id: `t-bank-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: user.id,
      isRecurring: false,
      bankSynced: true
    }));

    setTransactions((prev) => [...newTxs, ...prev]);

    // Optional background REST sync (falls back silently)
    for (const record of importedRecords) {
      fetch("/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...record,
          bankSynced: true,
        }),
      }).catch(() => {});
    }
  };

  const handleResetData = () => {
    if (window.confirm("Are you sure you want to restore the workspace sandbox to default seed records?")) {
      setTransactions(INITIAL_TRANSACTIONS);
      setBudgets(INITIAL_BUDGETS);
      setBankConnections([]);
      localStorage.setItem("ledgersphere_transactions", JSON.stringify(INITIAL_TRANSACTIONS));
      localStorage.setItem("ledgersphere_budgets", JSON.stringify(INITIAL_BUDGETS));
      localStorage.setItem("ledgersphere_bank_connections", JSON.stringify([]));
      setActiveTab3("overview");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 flex flex-col md:flex-row transition-colors duration-300">
      {/* Dynamic Left Navigation Bar */}
      <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800/80 p-5 shrink-0 flex flex-col">
        {/* Logo Branding */}
        <div className="flex items-center gap-3 pb-6 mb-4 border-b border-slate-50 dark:border-slate-800/60">
          <div className="p-2 bg-indigo-650 dark:bg-indigo-950 text-white rounded-xl">
            <Landmark className="w-5 h-5 text-indigo-100" />
          </div>
          <div>
            <h1 className="font-display font-bold text-sm tracking-tight text-slate-800 dark:text-white">
              LedgerSphere
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">Full Stack Wealth Suite</p>
          </div>
        </div>

        {/* Tab triggers */}
        <nav className="space-y-1 flex-1">
          {[
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "transactions", label: "Ledger Accounts", icon: Receipt },
            { id: "budgets", label: "Monthly Targets", icon: Target },
            { id: "recurring", label: "Bills & Schedules", icon: RefreshCcw },
            { id: "bank_sync", label: "Bank Integrations", icon: Landmark },
            { id: "ai-advice", label: "AI Advisor Expert", icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab3(tab.id)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-3 cursor-pointer transition-all ${
                  isActive
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400"
                    : "text-slate-505 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-indigo-500" : "text-slate-400"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Dark Mode toggle & logout block */}
        <div className="pt-4 mt-auto border-t border-slate-50 dark:border-slate-800/60 space-y-2">
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950/40">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 pl-1.5">
              UI Aspect mode
            </span>
            <button
              onClick={toggleDarkMode}
              className="p-1.5 bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-lg hover:text-slate-700 cursor-pointer transition-colors"
              title="Toggle theme mode"
            >
              {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>

          <button
            onClick={handleResetData}
            id="user_logout_profile_btn"
            className="w-full px-3 py-2 text-xs font-semibold text-amber-650 hover:bg-amber-50 dark:hover:bg-amber-950/10 rounded-xl flex items-center gap-3 cursor-pointer transition-colors"
          >
            <RefreshCcw className="w-4 h-4 text-amber-500" />
            <span>Reset Sandbox Data</span>
          </button>
        </div>
      </aside>

      {/* Main Core UI stage */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Upper Top Navbar */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/80 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">👋</span>
            <div>
              <p className="text-xs text-slate-400 font-sans">Verify balance, {user.name}</p>
              <h2 className="font-display font-bold text-sm text-slate-800 dark:text-white leading-tight">
                Live Portfolio Ledger
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isDataLoading && (
              <span className="text-[10px] text-indigo-500 font-mono animate-pulse flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-950/30 px-2 py-1 rounded">
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping" /> Syncing DB...
              </span>
            )}
            
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100/50 dark:border-slate-800 text-xs">
              <UserIcon className="w-3.5 h-3.5 text-slate-405" />
              <span className="font-semibold text-slate-700 dark:text-slate-350">{user.email}</span>
            </div>
          </div>
        </header>

        {/* Dynamic Inner Tab Stage */}
        <div className="p-6 flex-1 overflow-y-auto max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === "overview" && (
                <Overview
                  transactions={transactions}
                  budgets={budgets}
                  onTabChange={(t) => setActiveTab3(t)}
                />
              )}

              {activeTab === "transactions" && (
                <TransactionsList
                  transactions={transactions}
                  onAddTransaction={handleAddTransaction}
                  onDeleteTransaction={handleDeleteTransaction}
                  onUpdateTransaction={handleUpdateTransaction}
                />
              )}

              {activeTab === "budgets" && (
                <BudgetsList
                  budgets={budgets}
                  transactions={transactions}
                  onSetBudget={handleSetBudget}
                  onDeleteBudget={handleDeleteBudget}
                />
              )}

              {activeTab === "recurring" && (
                <RecurringManager
                  transactions={transactions}
                  onPayRecurring={handlePayRecurring}
                />
              )}

              {activeTab === "bank_sync" && (
                <BankSync
                  onImportTransactions={handleImportBankTransactions}
                  bankConnections={bankConnections}
                  onConnectBank={handleConnectBank}
                />
              )}

              {activeTab === "ai-advice" && (
                <AISpendingAdvice
                  transactions={transactions}
                  budgets={budgets}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
