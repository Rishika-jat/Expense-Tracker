import React, { useState, useEffect } from "react";
import { User, Transaction, Budget, BankConnection } from "./types";
import LoginScreen from "./components/LoginScreen";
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
  Search,
  LogOut,
  Sun,
  Moon,
  User as UserIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Session Authentication state
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isSessionLoading, setIsSessionLoading] = useState(true);

  // Business entities state
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [bankConnections, setBankConnections] = useState<BankConnection[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(false);

  // UI layouts state
  const [activeTab, setActiveTab3] = useState("overview");
  const [isDarkMode, setIsDarkMode] = useState(false);

  // 1. Theme control effect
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

  // 2. Session refresh effect
  useEffect(() => {
    const checkLoggedSession = async () => {
      const savedToken = localStorage.getItem("ledgersphere_token");
      if (!savedToken) {
        setIsSessionLoading(false);
        return;
      }

      try {
        const response = await fetch("/api/auth/me", {
          headers: {
            "Authorization": `Bearer ${savedToken}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          setToken(savedToken);
        } else {
          localStorage.removeItem("ledgersphere_token");
        }
      } catch (e) {
        console.error("Session verification failure", e);
      } finally {
        setIsSessionLoading(false);
      }
    };

    checkLoggedSession();
  }, []);

  // 3. Financial data loader
  const fetchFinancialData = async (activeToken: string) => {
    setIsDataLoading(true);
    try {
      // Parallelize REST API GET requests
      const [txRes, budRes, bankRes] = await Promise.all([
        fetch("/api/transactions", { headers: { "Authorization": `Bearer ${activeToken}` } }),
        fetch("/api/budgets", { headers: { "Authorization": `Bearer ${activeToken}` } }),
        fetch("/api/bank/status", { headers: { "Authorization": `Bearer ${activeToken}` } }),
      ]);

      if (txRes.ok && budRes.ok && bankRes.ok) {
        const [txData, budData, bankData] = await Promise.all([
          txRes.json(),
          budRes.json(),
          bankRes.json(),
        ]);

        setTransactions(txData.transactions);
        setBudgets(budData.budgets);
        setBankConnections(bankData.bankConnections);
      }
    } catch (e) {
      console.error("Error loading finance entities", e);
    } finally {
      setIsDataLoading(false);
    }
  };

  // Fetch when token is loaded
  useEffect(() => {
    if (token) {
      fetchFinancialData(token);
    }
  }, [token]);

  // Auth helper callbacks
  const handleLoginSuccess = (loggedInUser: User, sessionToken: string) => {
    setUser(loggedInUser);
    setToken(sessionToken);
    localStorage.setItem("ledgersphere_token", sessionToken);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("ledgersphere_token");
    setTransactions([]);
    setBudgets([]);
    setBankConnections([]);
    setActiveTab3("overview");
  };

  // 4. REST Operations callbacks
  const handleAddTransaction = async (payload: Omit<Transaction, "id" | "userId">) => {
    if (!token) return;
    const response = await fetch("/api/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || "Failed Logging.");
    }

    // Refresh ledger
    await fetchFinancialData(token);
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!token) return;
    const response = await fetch(`/api/transactions/${id}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    });

    if (response.ok) {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const handleUpdateTransaction = async (id: string, payload: Partial<Transaction>) => {
    if (!token) return;
    const response = await fetch(`/api/transactions/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      await fetchFinancialData(token);
    }
  };

  const handleSetBudget = async (category: string, limit: number) => {
    if (!token) return;
    const response = await fetch("/api/budgets", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({ category, limit }),
    });

    if (response.ok) {
      await fetchFinancialData(token);
    }
  };

  const handleDeleteBudget = async (id: string) => {
    if (!token) return;
    const response = await fetch(`/api/budgets/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${token}` },
    });

    if (response.ok) {
      setBudgets((prev) => prev.filter((b) => b.id !== id));
    }
  };

  const handlePayRecurring = async (id: string) => {
    if (!token) return;
    const response = await fetch(`/api/transactions/pay-recurring/${id}`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}` },
    });

    if (response.ok) {
      await fetchFinancialData(token);
    }
  };

  const handleConnectBank = async (bankName: string) => {
    if (!token) throw new Error("Unauthorized");
    const response = await fetch("/api/bank/connect", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({ bankName }),
    });

    if (!response.ok) {
      throw new Error("Sync failed");
    }

    const data = await response.json();
    // Refresh connection status list
    await fetchFinancialData(token);
    return data.mockFeed;
  };

  const handleImportBankTransactions = async (importedRecords: Array<{ description: string; category: string; amount: number; type: "expense" | "income"; date: string }>) => {
    if (!token) return;

    // Post each transaction sequentially
    for (const record of importedRecords) {
      await fetch("/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...record,
          bankSynced: true,
        }),
      });
    }

    await fetchFinancialData(token);
  };

  if (isSessionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-mono">Loading authentication session...</p>
        </div>
      </div>
    );
  }

  if (!user || !token) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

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
            onClick={handleLogout}
            id="user_logout_profile_btn"
            className="w-full px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/10 rounded-xl flex items-center gap-3 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>Sign Out Account</span>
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
                  token={token}
                  transactionsLength={transactions.length}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
