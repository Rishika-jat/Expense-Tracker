export interface Transaction {
  id: string;
  userId: string;
  type: "expense" | "income";
  category: string;
  amount: number;
  date: string;
  description: string;
  isRecurring: boolean;
  recurringFrequency?: "daily" | "weekly" | "monthly" | "yearly";
  nextRecurringDate?: string;
  bankSynced?: boolean;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  limit: number;
}

export interface BankConnection {
  id: string;
  userId: string;
  bankName: string;
  status: "connected" | "disconnected";
  lastSyncedAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AIAdvice {
  advice: string;
  spendingScore: number;
  opportunities: string[];
  recurringAlerts: string[];
}
