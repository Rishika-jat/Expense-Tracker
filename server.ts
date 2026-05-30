import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Gemini API Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

interface Transaction {
  id: string;
  userId: string;
  type: "expense" | "income";
  category: string;
  amount: number;
  date: string; // YYYY-MM-DD
  description: string;
  isRecurring: boolean;
  recurringFrequency?: "daily" | "weekly" | "monthly" | "yearly";
  nextRecurringDate?: string; // YYYY-MM-DD
  bankSynced?: boolean;
}

interface Budget {
  id: string;
  userId: string;
  category: string;
  limit: number;
}

interface BankConnection {
  id: string;
  userId: string;
  bankName: string;
  status: "connected" | "disconnected";
  lastSyncedAt: string;
}

interface DB {
  users: Array<{ id: string; email: string; name: string }>;
  transactions: Transaction[];
  budgets: Budget[];
  bankConnections: BankConnection[];
}

const DB_FILE = path.join(process.cwd(), "server_db.json");

// Helper to load/save database
function loadDB(): DB {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(content);
    }
  } catch (e) {
    console.error("Error loading JSON database, resetting...", e);
  }

  // Default initial DB setup
  const initialDB: DB = {
    users: [],
    transactions: [],
    budgets: [],
    bankConnections: [],
  };
  saveDB(initialDB);
  return initialDB;
}

function saveDB(db: DB) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (e) {
    console.error("Error saving JSON database", e);
  }
}

// Function to seed initial simulated data for a new user
function seedUserData(userId: string, db: DB) {
  const categories = ["Housing", "Food", "Transport", "Utilities", "Entertainment", "Freelance", "Salary", "Investment"];
  
  // Seed Budgets
  db.budgets.push(
    { id: `b-${userId}-1`, userId, category: "Food", limit: 500 },
    { id: `b-${userId}-2`, userId, category: "Utilities", limit: 300 },
    { id: `b-${userId}-3`, userId, category: "Transport", limit: 200 },
    { id: `b-${userId}-4`, userId, category: "Entertainment", limit: 150 }
  );

  const today = new Date();
  
  // Create dates relative to today
  const getRelativeDate = (offsetDays: number) => {
    const d = new Date();
    d.setDate(today.getDate() - offsetDays);
    return d.toISOString().split("T")[0];
  };

  // Seed Transactions
  db.transactions.push(
    // Incomes
    {
      id: `t-${userId}-1`,
      userId,
      type: "income",
      category: "Salary",
      amount: 4200,
      date: getRelativeDate(25),
      description: "Monthly Corporate Salary Transfer",
      isRecurring: true,
      recurringFrequency: "monthly",
      nextRecurringDate: getRelativeDate(-5), // Due soon / already passed
    },
    {
      id: `t-${userId}-2`,
      userId,
      type: "income",
      category: "Freelance",
      amount: 850,
      date: getRelativeDate(10),
      description: "UI/UX Consult Milestone",
      isRecurring: false,
    },
    // General Expenses
    {
      id: `t-${userId}-3`,
      userId,
      type: "expense",
      category: "Housing",
      amount: 1200,
      date: getRelativeDate(24),
      description: "Apartment Monthly Rent",
      isRecurring: true,
      recurringFrequency: "monthly",
      nextRecurringDate: getRelativeDate(-6),
    },
    {
      id: `t-${userId}-4`,
      userId,
      type: "expense",
      category: "Food",
      amount: 84.50,
      date: getRelativeDate(2),
      description: "Whole Foods Premium Grocery Shopping",
      isRecurring: false,
    },
    {
      id: `t-${userId}-5`,
      userId,
      type: "expense",
      category: "Food",
      amount: 45.20,
      date: getRelativeDate(5),
      description: "Corner Bistro Dinner with Friends",
      isRecurring: false,
    },
    {
      id: `t-${userId}-6`,
      userId,
      type: "expense",
      category: "Utilities",
      amount: 110.00,
      date: getRelativeDate(15),
      description: "Fidelity Electric & Gas Bill",
      isRecurring: true,
      recurringFrequency: "monthly",
      nextRecurringDate: getRelativeDate(-15),
    },
    {
      id: `t-${userId}-7`,
      userId,
      type: "expense",
      category: "Transport",
      amount: 45.00,
      date: getRelativeDate(8),
      description: "Fuel Refill Gas Station",
      isRecurring: false,
    },
    {
      id: `t-${userId}-8`,
      userId,
      type: "expense",
      category: "Entertainment",
      amount: 14.99,
      date: getRelativeDate(12),
      description: "Netflix Premium HD Stream Plan",
      isRecurring: true,
      recurringFrequency: "monthly",
      nextRecurringDate: getRelativeDate(-18),
    },
    {
      id: `t-${userId}-9`,
      userId,
      type: "expense",
      category: "Entertainment",
      amount: 48.00,
      date: getRelativeDate(1),
      description: "Live Concert Ticket Subtitle",
      isRecurring: false,
    }
  );
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route - Authorization System
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const db = loadDB();
    let user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // Auto register for seamless quick play
      const name = email.split("@")[0];
      const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1);
      user = {
        id: `usr-${Date.now()}`,
        email: email.toLowerCase(),
        name: capitalizedName,
      };
      db.users.push(user);
      seedUserData(user.id, db);
      saveDB(db);
    }

    res.json({ user, token: `tok-${user.id}` });
  });

  // Verify auth header
  const getUserIdFromRequest = (req: express.Request): string | null => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer tok-")) {
      return authHeader.replace("Bearer tok-", "");
    }
    return null;
  };

  // Auth me endpoint
  app.get("/api/auth/me", (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized access" });
    }
    const db = loadDB();
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ user });
  });

  // Transaction API: GET All transactions for user
  app.get("/api/transactions", (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const db = loadDB();
    const userTransactions = db.transactions.filter((t) => t.userId === userId);
    res.json({ transactions: userTransactions });
  });

  // Transaction API: Create Transaction
  app.post("/api/transactions", (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { type, category, amount, date, description, isRecurring, recurringFrequency } = req.body;
    
    if (!type || !category || amount === undefined || !date || !description) {
      return res.status(400).json({ error: "Missing required transaction details" });
    }

    const db = loadDB();
    const newTransaction: Transaction = {
      id: `t-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId,
      type: type as "expense" | "income",
      category,
      amount: parseFloat(amount),
      date,
      description,
      isRecurring: !!isRecurring,
      recurringFrequency,
    };

    if (newTransaction.isRecurring && newTransaction.recurringFrequency) {
      // Calculate original next occurrence target
      const transactionDate = new Date(date);
      if (recurringFrequency === "daily") {
        transactionDate.setDate(transactionDate.getDate() + 1);
      } else if (recurringFrequency === "weekly") {
        transactionDate.setDate(transactionDate.getDate() + 7);
      } else if (recurringFrequency === "monthly") {
        transactionDate.setMonth(transactionDate.getMonth() + 1);
      } else if (recurringFrequency === "yearly") {
        transactionDate.setFullYear(transactionDate.getFullYear() + 1);
      }
      newTransaction.nextRecurringDate = transactionDate.toISOString().split("T")[0];
    }

    db.transactions.push(newTransaction);
    saveDB(db);
    res.status(201).json({ transaction: newTransaction });
  });

  // Transaction API: Delete
  app.delete("/api/transactions/:id", (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const db = loadDB();
    const originalLength = db.transactions.length;
    db.transactions = db.transactions.filter((t) => !(t.id === id && t.userId === userId));

    if (db.transactions.length === originalLength) {
      return res.status(404).json({ error: "Transaction not found or unauthorized" });
    }

    saveDB(db);
    res.json({ success: true, message: "Transaction deleted successfully" });
  });

  // Transaction API: PUT Update
  app.put("/api/transactions/:id", (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const { type, category, amount, date, description, isRecurring, recurringFrequency, nextRecurringDate } = req.body;

    const db = loadDB();
    const index = db.transactions.findIndex((t) => t.id === id && t.userId === userId);

    if (index === -1) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    db.transactions[index] = {
      ...db.transactions[index],
      type: type || db.transactions[index].type,
      category: category || db.transactions[index].category,
      amount: amount !== undefined ? parseFloat(amount) : db.transactions[index].amount,
      date: date || db.transactions[index].date,
      description: description || db.transactions[index].description,
      isRecurring: isRecurring !== undefined ? !!isRecurring : db.transactions[index].isRecurring,
      recurringFrequency: recurringFrequency || db.transactions[index].recurringFrequency,
      nextRecurringDate: nextRecurringDate || db.transactions[index].nextRecurringDate,
    };

    saveDB(db);
    res.json({ transaction: db.transactions[index] });
  });

  // Budgets GET
  app.get("/api/budgets", (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const db = loadDB();
    const userBudgets = db.budgets.filter((b) => b.userId === userId);
    res.json({ budgets: userBudgets });
  });

  // Budgets Update/Set POST
  app.post("/api/budgets", (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { category, limit } = req.body;
    if (!category || limit === undefined) {
      return res.status(400).json({ error: "Missing category or limit" });
    }

    const db = loadDB();
    const existingIndex = db.budgets.findIndex((b) => b.userId === userId && b.category.toLowerCase() === category.toLowerCase());

    if (existingIndex !== -1) {
      db.budgets[existingIndex].limit = parseFloat(limit);
      saveDB(db);
      return res.json({ budget: db.budgets[existingIndex] });
    }

    const newBudget: Budget = {
      id: `b-${Date.now()}`,
      userId,
      category,
      limit: parseFloat(limit),
    };
    db.budgets.push(newBudget);
    saveDB(db);
    res.status(201).json({ budget: newBudget });
  });

  // Budget Delete API
  app.delete("/api/budgets/:id", (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const db = loadDB();
    db.budgets = db.budgets.filter((b) => !(b.id === id && b.userId === userId));
    saveDB(db);
    res.json({ success: true });
  });

  // Bank connection GET status
  app.get("/api/bank/status", (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const db = loadDB();
    const userConns = db.bankConnections.filter((c) => c.userId === userId);
    res.json({ bankConnections: userConns });
  });

  // Connect Bank API POST (creates linkage, pulls mock bank transactions available for review)
  app.post("/api/bank/connect", (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { bankName } = req.body;
    if (!bankName) {
      return res.status(400).json({ error: "Bank name required" });
    }

    const db = loadDB();
    const connection: BankConnection = {
      id: `conn-${Date.now()}`,
      userId,
      bankName,
      status: "connected",
      lastSyncedAt: new Date().toISOString(),
    };

    db.bankConnections = db.bankConnections.filter((c) => !(c.userId === userId && c.bankName === bankName));
    db.bankConnections.push(connection);
    saveDB(db);

    // Mock bank ledger data ready to be reviewed & imported by client!
    const mockFeed = [
      { id: `mfeed-${Date.now()}-1`, description: `${bankName} POS Gas Refuel`, category: "Transport", amount: 35.80, type: "expense", date: new Date().toISOString().split("T")[0] },
      { id: `mfeed-${Date.now()}-2`, description: `${bankName} Uber Eats Grub`, category: "Food", amount: 42.50, type: "expense", date: new Date().toISOString().split("T")[0] },
      { id: `mfeed-${Date.now()}-3`, description: "Refund Credit Merchant Corp", category: "Freelance", amount: 150.00, type: "income", date: new Date().toISOString().split("T")[0] },
    ];

    res.json({ connection, mockFeed });
  });

  // Process / Pay / Confirm a Recurring transaction
  app.post("/api/transactions/pay-recurring/:id", (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const db = loadDB();
    const index = db.transactions.findIndex((t) => t.id === id && t.userId === userId);

    if (index === -1) {
      return res.status(404).json({ error: "Recurring transaction template not found" });
    }

    const template = db.transactions[index];
    const triggerDate = template.nextRecurringDate || new Date().toISOString().split("T")[0];

    // 1. Create the materialized actual transaction from template for auditing
    const historicalTx: Transaction = {
      id: `t-hist-${Date.now()}`,
      userId,
      type: template.type,
      category: template.category,
      amount: template.amount,
      date: triggerDate,
      description: `[Paid] ${template.description}`,
      isRecurring: false,
    };

    db.transactions.push(historicalTx);

    // 2. Advance the template's nextRecurringDate to the future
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
    template.nextRecurringDate = originalNext.toISOString().split("T")[0];

    saveDB(db);
    res.json({ historicalTx, updatedTemplate: template });
  });

  // AI Advice Route via Server-Side Gemini API
  app.post("/api/ai-advice", async (req, res) => {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized access" });
    }

    const db = loadDB();
    const userTransactions = db.transactions.filter((t) => t.userId === userId);
    const userBudgets = db.budgets.filter((b) => b.userId === userId);

    if (userTransactions.length === 0) {
      return res.json({
        advice: "You haven't recorded any transactions yet! Start logging your daily expenses and income to unlock customized AI financial advice.",
        spendingScore: 100,
        opportunities: ["Begin logging transactions to find opportunities."],
        recurringAlerts: ["No active recurring tracking detected."],
      });
    }

    // Format financial data context for Gemini model
    const transactionsSerialized = userTransactions.map(
      (t) => `[${t.type}] Date: ${t.date}, Cat: ${t.category}, Amt: $${t.amount}, Desc: ${t.description}${t.isRecurring ? ` (Recurring: ${t.recurringFrequency})` : ""}`
    ).join("\n");

    const budgetsSerialized = userBudgets.map(
      (b) => `Cat: ${b.category}, Budget: $${b.limit}`
    ).join("\n");

    const systemPrompt = `You are a certified CFP (Certified Financial Planner) and professional wealth adviser.
Analyze the user's recent transactions and budget goals, and generate an incredibly helpful, friendly financial analysis.
You MUST reply with JSON matching this typescript schema:
{
  "advice": string (a comprehensive, warm, 3-4 sentence paragraph highlighting saving recommendations, trends, or spending habits based on their transactions),
  "spendingScore": number (calculated on a scale of 0-100 indicating financial wellness. Be realistic!),
  "opportunities": string[] (list of 2-3 specific saving opportunities based on high expenditure or budget targets),
  "recurringAlerts": string[] (any alerts on unnecessary subscriptions or upcoming renewals that look heavy)
}`;

    const userPrompt = `Here is my financial activity data.
## Recent Transactions:
${transactionsSerialized || "None"}

## Set Monthly Budgets:
${budgetsSerialized || "None"}

Please provide tailored spending advice and calculate my spending score based on this data. Make it encouraging yet actionable!`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              advice: { type: Type.STRING },
              spendingScore: { type: Type.INTEGER },
              opportunities: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recurringAlerts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["advice", "spendingScore", "opportunities", "recurringAlerts"],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response from AI engine");
      }

      const parsedJSON = JSON.parse(responseText.trim());
      res.json(parsedJSON);
    } catch (e: any) {
      console.error("Gemini advice generate failure:", e);
      // Fallback safe advice
      res.status(500).json({
        error: "Failed to generate AI advice",
        advice: "We had a slight issue parsing your financial profile with the AI helper, but generally, utilities and groceries constitute your core expenses. Minimize subscription leaks!",
        spendingScore: 78,
        opportunities: ["Review subscription frequency.", "Identify food leakages."],
        recurringAlerts: ["Ensure Netflix setup is fully optimized."],
      });
    }
  });

  // Client SPA middleware handles loading index.html
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express application server listening on http://localhost:${PORT}`);
  });
}

startServer();
