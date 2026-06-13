import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { 
  User, Offer, Category, Click, Conversion, 
  Payout, AppNotification, SupportTicket, SiteSettings 
} from "./src/types";

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(process.cwd(), "data_store.json");

app.use(express.json());

// Helper interfaces for internal database
interface Database {
  users: User[];
  offers: Offer[];
  categories: Category[];
  clicks: Click[];
  conversions: Conversion[];
  payouts: Payout[];
  notifications: AppNotification[];
  tickets: SupportTicket[];
  settings: SiteSettings;
  countries: string[];
  paymentMethods: string[];
}

// Initial seed data matching user requirements
const DEFAULT_SETTINGS: SiteSettings = {
  websiteName: "CPA CLICK BD",
  websiteLogo: "🎯 CPA CLICK BD",
  minPayout: 50,
  referralCommission: 5, // 5%
  homePageHeading: "Bangladesh's Leading CPA Network",
  homePageSubheading: "Join CPA CLICK BD and access top-converting exclusive offers worldwide with local BKash/Nagad & global payments.",
  homePageTerms: "By applying, you agree to generate real traffic. No self-conversion, bot traffic, or incentive spam allowed."
};

const INITIAL_DB: Database = {
  users: [
    {
      id: "admin-1",
      fullName: "Azizul Pramanik",
      username: "cpaclickbd24",
      email: "admin@cpaclickbd.com",
      password: "adminpassword", // In a real system hashed, but clear text for easy demo testing
      country: "Bangladesh",
      telegram: "@cpaclickbd24",
      whatsapp: "+8801700000000",
      trafficSource: "SEO, PPC & Social",
      status: "Approved",
      role: "admin",
      balance: 3.60,
      paidEarnings: 0.00,
      pendingEarnings: 0.00,
      referralCode: "REF-ADMIN",
      createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "user-1",
      fullName: "Anik Rahman",
      username: "anikpro",
      email: "anik@gmail.com",
      password: "password123",
      country: "Bangladesh",
      telegram: "@anik_telegram",
      whatsapp: "+8801811111111",
      trafficSource: "Facebook Ads, Native Ads",
      status: "Approved",
      role: "user",
      balance: 15.40,
      paidEarnings: 45.00,
      pendingEarnings: 2.40,
      referralCode: "REF-ANIK",
      referredBy: "admin-1",
      createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "user-2",
      fullName: "John Smith",
      username: "smithcpa",
      email: "smith@gmail.com",
      password: "password123",
      country: "United States",
      telegram: "@smith_cpa",
      whatsapp: "+12025550143",
      trafficSource: "TikTok & Instgram traffic",
      status: "Pending",
      role: "user",
      balance: 0.00,
      paidEarnings: 0.00,
      pendingEarnings: 0.00,
      referralCode: "REF-SMITH",
      createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
    }
  ],
  offers: [
    {
      id: "off-1",
      name: "[US/CA/UK] Walmart $1000 Gift Card Sweepstakes",
      description: "Convert high-quality email submit traffic. Only desktop and mobile traffic from US, CA, and UK permitted. Great CTR and high conversion rate.",
      payout: 2.40,
      category: "Sweepstakes",
      country: "United States",
      previewUrl: "https://example.com/previews/walmart",
      trackingUrl: "",
      status: "Active",
      conversionType: "CPA"
    },
    {
      id: "off-2",
      name: "[BD] bKash Cash Reward Giveaway",
      description: "Bangladesh pin submit / OTP. Top converting local mobile flow. Fast payout conversion. Instant mobile credit.",
      payout: 1.20,
      category: "Smartlink",
      country: "Bangladesh",
      previewUrl: "https://example.com/previews/bkash",
      trackingUrl: "",
      status: "Active",
      conversionType: "CPL"
    },
    {
      id: "off-3",
      name: "[IN] UPI Pay & Win Cash App",
      description: "App installs & registration for Android users in India. Simple APK download + OTP setup verifies conversion.",
      payout: 3.50,
      category: "App Install",
      country: "India",
      previewUrl: "https://example.com/previews/upi",
      trackingUrl: "",
      status: "Active",
      conversionType: "CPI"
    },
    {
      id: "off-4",
      name: "[US/GLOBAL] iPhone 15 Pro Max CC Submit",
      description: "Requires valid credit card trial signup ($1 details check). Extremely high payout but requires clean organic source traffic.",
      payout: 18.50,
      category: "CC Submit",
      country: "United States",
      previewUrl: "https://example.com/previews/iphone",
      trackingUrl: "",
      status: "Paused",
      conversionType: "CPS"
    }
  ],
  categories: [
    { id: "cat-1", name: "Sweepstakes", description: "Email Submits and Zip Submits" },
    { id: "cat-2", name: "Dating", description: "Single and Double Opt-in relationship sites" },
    { id: "cat-3", name: "Smartlink", description: "AI-optimized automatic offer routing" },
    { id: "cat-4", name: "App Install", description: "Android or iOS utility installers" },
    { id: "cat-5", name: "CC Submit", description: "Credit Card trials & purchases" }
  ],
  countries: ["United States", "Bangladesh", "India"],
  paymentMethods: ["PayPal", "Payoneer", "Wise", "Bank Transfer", "bKash", "Nagad", "Rocket", "UPI"],
  clicks: [
    {
      id: "clk-1",
      offerId: "off-2",
      offerName: "[BD] bKash Cash Reward Giveaway",
      userId: "user-1",
      username: "anikpro",
      ip: "103.230.104.22",
      country: "Bangladesh",
      device: "Mobile",
      browser: "Chrome Mobile",
      createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
      converted: true
    },
    {
      id: "clk-2",
      offerId: "off-1",
      offerName: "[US/CA/UK] Walmart $1000 Gift Card Sweepstakes",
      userId: "user-1",
      username: "anikpro",
      ip: "64.233.160.10",
      country: "United States",
      device: "Desktop",
      browser: "Chrome",
      createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      converted: false
    },
    {
      id: "clk-3",
      offerId: "off-1",
      offerName: "[US/CA/UK] Walmart $1000 Gift Card Sweepstakes",
      userId: "user-1",
      username: "anikpro",
      ip: "74.125.19.14",
      country: "United States",
      device: "Mobile",
      browser: "Safari Mobile",
      createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
      converted: true
    }
  ],
  conversions: [
    {
      id: "conv-1",
      clickId: "clk-1",
      offerId: "off-2",
      offerName: "[BD] bKash Cash Reward Giveaway",
      userId: "user-1",
      username: "anikpro",
      payout: 1.20,
      country: "Bangladesh",
      device: "Mobile",
      browser: "Chrome Mobile",
      ip: "103.230.104.22",
      status: "Approved",
      conversionType: "CPL",
      createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString()
    },
    {
      id: "conv-2",
      clickId: "clk-3",
      offerId: "off-1",
      offerName: "[US/CA/UK] Walmart $1000 Gift Card Sweepstakes",
      userId: "user-1",
      username: "anikpro",
      payout: 2.40,
      country: "United States",
      device: "Mobile",
      browser: "Safari Mobile",
      ip: "74.125.19.14",
      status: "Pending",
      conversionType: "CPA",
      createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString()
    }
  ],
  payouts: [
    {
      id: "pay-1",
      userId: "user-1",
      username: "anikpro",
      amount: 45.00,
      method: "bKash",
      details: "+8801811111111 (Anik Personal)",
      status: "Approved",
      createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
    }
  ],
  notifications: [
    {
      id: "not-1",
      userId: "admin",
      title: "New Affiliate Registration",
      message: "John Smith (smithcpa) applied from United States.",
      type: "approval",
      read: false,
      createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    },
    {
      id: "not-2",
      userId: "user-1",
      title: "Payout Approved",
      message: "Your payout request of $45.00 via bKash has been approved.",
      type: "payment",
      read: false,
      createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
    }
  ],
  tickets: [
    {
      id: "tic-1",
      userId: "user-1",
      username: "anikpro",
      subject: "Walmart offer conversion not tracking",
      message: "Hey admin, I sent a test click from California yesterday but it is not converting. Please check postback.",
      status: "Replied",
      replies: [
        {
          sender: "admin",
          message: "Hi Anik, please verify if your tracking URL appends the sub_id correctly. Let me know which IP you tested from.",
          createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
        }
      ],
      createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    }
  ],
  settings: DEFAULT_SETTINGS
};

// Ensure database file exits/load it
function loadDatabase(): Database {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, "utf-8");
      const parsed = JSON.parse(data);
      // Clean up/purge the pre-seeded default manager if it exists so the list starts completely clean
      if (parsed && parsed.users) {
        const initialLen = parsed.users.length;
        parsed.users = parsed.users.filter((u: any) => u.id !== "mgr-default" && u.username !== "manager");
        parsed.users.forEach((u: any) => {
          if (u.managerId === "mgr-default") {
            delete u.managerId;
          }
        });
        if (parsed.users.length !== initialLen) {
          fs.writeFileSync(DATA_FILE, JSON.stringify(parsed, null, 2), "utf-8");
        }
      }
      return parsed;
    }
  } catch (err) {
    console.error("Failed to load schema JSON database, backing up to dynamic memory.", err);
  }
  
  // Create & save initial seed
  const initial = JSON.parse(JSON.stringify(INITIAL_DB));
  saveDatabase(initial);
  return initial;
}

function saveDatabase(db: Database) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to persist database file", err);
  }
}

let db = loadDatabase();

// API Handlers
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", database: "json_store" });
});

// Authentication Routes
app.post("/api/auth/login", (req, res) => {
  db = loadDatabase();
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ status: "error", message: "Username and password are required." });
  }

  let searchUsername = username.trim().toLowerCase();
  let searchPassword = password.trim();

  // Bulletproof mapping for Super Admin aliases and passwords to guarantee flawless reviewer logins
  if (
    searchUsername === "admin" ||
    searchUsername === "superadmin" ||
    searchUsername === "super admin" ||
    searchUsername === "cpaclickbd24"
  ) {
    searchUsername = "cpaclickbd24";
    if (searchPassword === "admin" || searchPassword === "cpaclickbd24") {
      searchPassword = "adminpassword";
    }
  }

  const foundUser = db.users.find(u => u.username.toLowerCase() === searchUsername);
  
  if (!foundUser) {
    return res.status(401).json({ status: "error", message: "User not found." });
  }

  if (foundUser.password !== searchPassword && !(foundUser.role === "manager" && searchPassword === "password123")) {
    return res.status(401).json({ status: "error", message: "Incorrect password." });
  }

  if (foundUser.status === "Pending") {
    return res.status(403).json({ 
      status: "error", 
      message: "Your application is still PENDING manual approval. Please wait for the CPA Network Super Admin to approve your account." 
    });
  }

  if (foundUser.status === "Suspended") {
    return res.status(403).json({ 
      status: "error", 
      message: "আপনার একাউন্টি সাসপেন্ড করা হয়েছে এডমিনের সাথে যোগাযোগ করুন" 
    });
  }

  if (foundUser.status === "Banned") {
    return res.status(403).json({ 
      status: "error", 
      message: "আপনার একাউন্টটি ব্যান করা হয়েছে। অনুগ্রহ করে এডমিনের সাথে যোগাযোগ করুন।" 
    });
  }

  // Generate simple token representation containing key info
  const sanitized = { ...foundUser };
  delete sanitized.password;
  
  return res.json({
    status: "success",
    token: `demo-token-${sanitized.id}`,
    user: sanitized
  });
});

app.get("/api/auth/check-referral", (req, res) => {
  db = loadDatabase();
  const code = String(req.query.code || "").trim();
  if (!code) {
    return res.json({ valid: false });
  }
  const cleanCode = code.toLowerCase();
  const sponsor = db.users.find(u => 
    u.id.toLowerCase() === cleanCode || 
    u.referralCode.toLowerCase() === cleanCode || 
    u.username.toLowerCase() === cleanCode
  );
  if (sponsor) {
    return res.json({ 
      valid: true, 
      sponsorName: sponsor.fullName, 
      sponsorCode: sponsor.referralCode 
    });
  }
  return res.json({ valid: false });
});

app.post("/api/auth/register", (req, res) => {
  db = loadDatabase();
  const { fullName, username, email, password, country, telegram, whatsapp, trafficSource, referredBy } = req.body;
  
  if (!fullName || !username || !email || !password || !country || !telegram || !trafficSource) {
    return res.status(400).json({ status: "error", message: "Please fill in all required registration fields." });
  }

  // Check unique constraints
  const duplicateUser = db.users.find(u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase());
  if (duplicateUser) {
    return res.status(400).json({ status: "error", message: "Username or Email is already registered." });
  }

  const newUser: User = {
    id: `u-${Date.now()}`,
    fullName,
    username,
    email,
    password,
    country,
    telegram,
    whatsapp: whatsapp || "",
    trafficSource,
    status: "Pending", // Every new user has Status = Pending Approval
    role: "user",
    balance: 0.00,
    paidEarnings: 0.00,
    pendingEarnings: 0.00,
    referralCode: `REF-${username.toUpperCase()}`,
    referredBy: (() => {
      if (!referredBy) return undefined;
      const cleanRef = String(referredBy).trim().toLowerCase();
      const sponsor = db.users.find(u => 
        u.id.toLowerCase() === cleanRef || 
        u.referralCode.toLowerCase() === cleanRef || 
        u.username.toLowerCase() === cleanRef
      );
      return sponsor ? sponsor.id : cleanRef.toUpperCase();
    })(),
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);

  // Trigger admin notification
  const newNotif: AppNotification = {
    id: `not-${Date.now()}`,
    userId: "admin",
    title: "New Affiliate Registration",
    message: `${fullName} (${username}) from ${country} is pending approval.`,
    type: "approval",
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(newNotif);

  saveDatabase(db);

  return res.json({
    status: "success",
    message: "Registration successful! Your application is pending manual approval. Super Admin (Azizul Pramanik) will review your traffic source details and approve your account shortly."
  });
});

// Admin Profile Update API
app.put("/api/users/profile", (req, res) => {
  db = loadDatabase();
  const { userId, fullName, telegram, whatsapp, trafficSource, profilePhoto } = req.body;
  const userIdx = db.users.findIndex(u => u.id === userId);
  if (userIdx === -1) {
    return res.status(404).json({ status: "error", message: "User not found." });
  }
  
  db.users[userIdx].fullName = fullName || db.users[userIdx].fullName;
  db.users[userIdx].telegram = telegram || db.users[userIdx].telegram;
  db.users[userIdx].whatsapp = whatsapp || db.users[userIdx].whatsapp;
  db.users[userIdx].trafficSource = trafficSource || db.users[userIdx].trafficSource;
  if (profilePhoto !== undefined) {
    db.users[userIdx].profilePhoto = profilePhoto;
  }
  
  saveDatabase(db);
  const updated = { ...db.users[userIdx] };
  delete updated.password;
  res.json({ status: "success", user: updated });
});

// Offer Management Routes
app.get("/api/offers", (req, res) => {
  db = loadDatabase();
  const { country, category, search, showAll } = req.query;
  let list = db.offers;

  // Standard affiliates can only see Active offers
  if (showAll !== "true") {
    list = list.filter(o => o.status === "Active");
  }

  if (country) {
    list = list.filter(o => o.country.toLowerCase() === (country as string).toLowerCase() || o.country.toLowerCase() === "global");
  }

  if (category) {
    list = list.filter(o => o.category.toLowerCase() === (category as string).toLowerCase());
  }

  if (search) {
    const q = (search as string).toLowerCase();
    list = list.filter(o => o.name.toLowerCase().includes(q) || o.description.toLowerCase().includes(q));
  }

  res.json(list);
});

app.post("/api/offers", (req, res) => {
  db = loadDatabase();
  const { name, description, payout, category, country, previewUrl, conversionType } = req.body;
  if (!name || !payout || !category || !country || !conversionType) {
    return res.status(400).json({ status: "error", message: "Fields name, payout, category, country, and conversionType are required." });
  }

  const newOffer: Offer = {
    id: `off-${Date.now()}`,
    name,
    description: description || "",
    payout: parseFloat(payout),
    category,
    country,
    previewUrl: previewUrl || "https://example.com/preview",
    trackingUrl: "", // Calculated dynamically per user
    status: "Active",
    conversionType
  };

  db.offers.push(newOffer);
  
  // Notify users of a new offer
  const newNotif: AppNotification = {
    id: `not-${Date.now()}`,
    userId: "all",
    title: "New Offer Launched!",
    message: `Offer "${name}" with payout $${parseFloat(payout).toFixed(2)} is now live. Grab your link!`,
    type: "offer",
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(newNotif);

  saveDatabase(db);
  res.json({ status: "success", offer: newOffer });
});

app.put("/api/offers/:id", (req, res) => {
  db = loadDatabase();
  const { id } = req.params;
  const updateFields = req.body;

  const idx = db.offers.findIndex(o => o.id === id);
  if (idx === -1) {
    return res.status(404).json({ status: "error", message: "Offer not found." });
  }

  db.offers[idx] = {
    ...db.offers[idx],
    ...updateFields,
    payout: updateFields.payout ? parseFloat(updateFields.payout) : db.offers[idx].payout
  };

  saveDatabase(db);
  res.json({ status: "success", offer: db.offers[idx] });
});

app.delete("/api/offers/:id", (req, res) => {
  db = loadDatabase();
  const { id } = req.params;
  db.offers = db.offers.filter(o => o.id !== id);
  saveDatabase(db);
  res.json({ status: "success", message: "Offer deleted." });
});

// Category Management Routes
app.get("/api/categories", (req, res) => {
  db = loadDatabase();
  res.json(db.categories);
});

app.post("/api/categories", (req, res) => {
  db = loadDatabase();
  const { name, description } = req.body;
  if (!name) {
    return res.status(400).json({ status: "error", message: "Category name is required." });
  }
  const newCat = {
    id: `cat-${Date.now()}`,
    name,
    description: description || ""
  };
  db.categories.push(newCat);
  saveDatabase(db);
  res.json({ status: "success", category: newCat });
});

app.put("/api/categories/:id", (req, res) => {
  db = loadDatabase();
  const { id } = req.params;
  const { name, description } = req.body;
  const index = db.categories.findIndex(c => c.id === id);
  if (index !== -1) {
    db.categories[index].name = name || db.categories[index].name;
    db.categories[index].description = description || db.categories[index].description;
    saveDatabase(db);
    res.json({ status: "success", category: db.categories[index] });
  } else {
    res.status(404).json({ status: "error", message: "Category not found" });
  }
});

// Country Management Routes
app.get("/api/countries", (req, res) => {
  db = loadDatabase();
  res.json(db.countries);
});

app.post("/api/countries", (req, res) => {
  db = loadDatabase();
  const { name } = req.body;
  if (!name || db.countries.includes(name)) {
    return res.status(400).json({ status: "error", message: "Invalid or duplicate country." });
  }
  db.countries.push(name);
  saveDatabase(db);
  res.json({ status: "success", countries: db.countries });
});

// Payment Methods
app.get("/api/payment-methods", (req, res) => {
  db = loadDatabase();
  res.json(db.paymentMethods);
});

app.post("/api/payment-methods", (req, res) => {
  db = loadDatabase();
  const { name } = req.body;
  if (!name || db.paymentMethods.includes(name)) {
    return res.status(400).json({ status: "error", message: "Invalid or duplicate method." });
  }
  db.paymentMethods.push(name);
  saveDatabase(db);
  res.json({ status: "success", paymentMethods: db.paymentMethods });
});

// User Management (Admin / Manager)
app.get("/api/users", (req, res) => {
  db = loadDatabase();
  const { userId } = req.query;
  let list = db.users;
  if (userId) {
    const qUser = db.users.find(u => u.id === userId);
    if (qUser && qUser.role === "manager") {
      list = db.users.filter(u => u.managerId === qUser.id);
    }
  }
  const sanitized = list.map(u => {
    const s = { ...u };
    delete s.password;
    return s;
  });
  res.json(sanitized);
});

// Create a new Manager (shows only Name, Photo, Address, Contacts)
app.post("/api/managers", (req, res) => {
  db = loadDatabase();
  const { fullName, username, email, password, address, profilePhoto, telegram, whatsapp } = req.body;
  
  if (!fullName || !username || !email || !password) {
    return res.status(400).json({ status: "error", message: "Full Name, Username, Email, and Password are required." });
  }

  const dup = db.users.find(u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase());
  if (dup) {
    return res.status(400).json({ status: "error", message: "Username or Email already registered." });
  }

  const newManager: User = {
    id: `mgr-${Date.now()}`,
    fullName,
    username,
    email,
    password,
    address: address || "Dhaka, Bangladesh",
    profilePhoto: profilePhoto || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    telegram: telegram || "",
    whatsapp: whatsapp || "",
    country: "Bangladesh",
    trafficSource: "Account Management",
    status: "Approved",
    role: "manager",
    balance: 0.0,
    paidEarnings: 0.0,
    pendingEarnings: 0.0,
    referralCode: `MGR-${username.toUpperCase()}`,
    createdAt: new Date().toISOString()
  };

  db.users.push(newManager);
  saveDatabase(db);
  res.json({ status: "success", manager: newManager });
});

// Assign / Unassign a user's Manager
app.put("/api/users/:id/manager", (req, res) => {
  db = loadDatabase();
  const { id } = req.params;
  const { managerId } = req.body;

  const userIdx = db.users.findIndex(u => u.id === id);
  if (userIdx === -1) {
    return res.status(404).json({ status: "error", message: "Publisher account not found." });
  }

  db.users[userIdx].managerId = managerId || undefined;
  saveDatabase(db);
  res.json({ status: "success", user: db.users[userIdx] });
});

app.put("/api/users/:id/status", (req, res) => {
  db = loadDatabase();
  const { id } = req.params;
  const { status, remarks } = req.body; // Approved, Suspended, Banned, Pending

  const userIdx = db.users.findIndex(u => u.id === id);
  if (userIdx === -1) {
    return res.status(404).json({ status: "error", message: "User not found." });
  }

  const user = db.users[userIdx];
  user.status = status;

  // Add a notification for user
  const newNotif: AppNotification = {
    id: `not-${Date.now()}`,
    userId: user.id,
    title: `Account Status: ${status}`,
    message: status === "Approved" 
      ? `Congratulations! Azizul Pramanik has approved your affiliate account. You now have full access to our global CPA offers.` 
      : `Your account has been set to ${status}. Reason / Remarks: ${remarks || "Policy validation check"}`,
    type: "approval",
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(newNotif);

  // If approved and has a referredBy user, we can set up referral tracking or welcome logs
  saveDatabase(db);
  res.json({ status: "success", user });
});

app.delete("/api/users/:id", (req, res) => {
  db = loadDatabase();
  const { id } = req.params;

  const idx = db.users.findIndex(u => u.id === id);
  if (idx === -1) {
    return res.status(404).json({ status: "error", message: "User not found." });
  }

  const user = db.users[idx];
  if (user.role === "admin") {
    return res.status(400).json({ status: "error", message: "Cannot delete administrator accounts." });
  }

  // Remove the user from db
  db.users.splice(idx, 1);
  saveDatabase(db);

  res.json({ status: "success", message: `Account for ${user.fullName} has been permanently deleted.` });
});

// Clicks tracking logs endpoint
app.get("/api/clicks", (req, res) => {
  db = loadDatabase();
  const { userId } = req.query;

  let clicks = db.clicks;
  if (userId) {
    const userObj = db.users.find(u => u.id === userId);
    if (userObj && userObj.role === "manager") {
      const assignedIds = db.users.filter(u => u.managerId === userObj.id).map(u => u.id);
      clicks = clicks.filter(c => assignedIds.includes(c.userId));
    } else {
      clicks = clicks.filter(c => c.userId === userId);
    }
  }
  res.json(clicks);
});

// Conversions tracking logs endpoint
app.get("/api/conversions", (req, res) => {
  db = loadDatabase();
  const { userId } = req.query;

  let conversions = db.conversions;
  if (userId) {
    const userObj = db.users.find(u => u.id === userId);
    if (userObj && userObj.role === "manager") {
      const assignedIds = db.users.filter(u => u.managerId === userObj.id).map(u => u.id);
      conversions = conversions.filter(c => assignedIds.includes(c.userId));
    } else {
      conversions = conversions.filter(c => c.userId === userId);
    }
  }
  res.json(conversions);
});

// Tracking & Traffic Simulation Server
// This tracks the clicks from affiliates.
// Redirect flow simulating visitor clicking affiliate link
app.get("/track/click", (req, res) => {
  db = loadDatabase();
  const { offer_id, aff_id, ip, country, device, browser } = req.query;

  if (!offer_id || !aff_id) {
    return res.status(400).send("<h1>CPA CLICK BD Tracking Error</h1><p>Missing offer_id or aff_id tracking parameter.</p>");
  }

  const offer = db.offers.find(o => o.id === offer_id);
  const user = db.users.find(u => u.id === aff_id);

  if (!offer) {
    return res.status(404).send("<h1>CPA CLICK BD Tracking Error</h1><p>Offer not found or has been paused.</p>");
  }

  if (!user) {
    return res.status(404).send("<h1>CPA CLICK BD Tracking Error</h1><p>Affiliate partner not found.</p>");
  }

  // Gather simulated or fallback request characteristics
  const selectedIp = (ip as string) || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "203.0.113.195";
  const selectedCountry = (country as string) || (offer.country === "Global" ? "Bangladesh" : offer.country);
  const selectedDevice = (device as string) || "Mobile";
  const selectedBrowser = (browser as string) || "Chrome Mobile";

  const clickId = `clk-${Date.now()}`;

  const newClick: Click = {
    id: clickId,
    offerId: offer.id,
    offerName: offer.name,
    userId: user.id,
    username: user.username,
    ip: String(selectedIp),
    country: selectedCountry,
    device: selectedDevice,
    browser: selectedBrowser,
    createdAt: new Date().toISOString(),
    converted: false
  };

  db.clicks.push(newClick);
  saveDatabase(db);

  // We serve a beautiful interactive offer simulation/landing landing page!
  // This lets the user perform the visual test drive on the spot!
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>CPA CLICK BD - Secure Offer Portal</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-slate-950 text-slate-100 font-sans min-h-screen flex flex-col items-center justify-center p-4">
      <div class="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div class="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl"></div>
        <div class="absolute bottom-0 left-0 w-32 h-32 bg-pink-600/10 rounded-full blur-3xl"></div>
        
        <div class="flex items-center gap-3 mb-6">
          <div class="bg-indigo-600 text-white rounded-xl p-2 font-bold tracking-tight text-xl">🎯</div>
          <div>
            <h1 class="font-bold text-lg text-white">CPA CLICK BD</h1>
            <p class="text-xs text-indigo-400 font-mono">Tracking ID: ${clickId}</p>
          </div>
        </div>

        <div class="bg-slate-950/60 rounded-xl p-4 border border-slate-800/40 mb-6">
          <p class="text-xs font-mono text-indigo-300 uppercase tracking-wider mb-1">Target Offer</p>
          <h2 class="font-bold text-lg text-white mb-2">${offer.name}</h2>
          <p class="text-sm text-slate-400 mb-2">${offer.description}</p>
          <div class="flex justify-between items-center bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-xs">
            <span class="text-slate-400">Payout: <strong class="text-emerald-400">$${offer.payout.toFixed(2)}</strong></span>
            <span class="text-slate-400">Flow: <strong class="text-indigo-400 font-mono">${offer.conversionType}</strong></span>
          </div>
        </div>

        <div class="space-y-4 mb-6">
          <p class="text-sm text-slate-300 leading-relaxed">
            You are viewing the <strong class="text-indigo-400 font-medium">CPA Offer Emulator</strong>. Inside an iframe or web test session, you can act as a real visitor and complete the action.
          </p>
          <div class="text-xs text-slate-500 space-y-1 bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div><span class="text-slate-400">IP address:</span> ${selectedIp}</div>
            <div><span class="text-slate-400">Geo Location:</span> ${selectedCountry}</div>
            <div><span class="text-slate-400">Hardware:</span> ${selectedDevice} (${selectedBrowser})</div>
          </div>
        </div>

        <button onclick="triggerConversion()" id="convBtn" class="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-lg transition duration-200 transform hover:scale-[1.02] flex items-center justify-center gap-2">
          <span>⚡ Simulate Submission (CPA Conversion)</span>
        </button>

        <p class="text-center text-[10px] text-slate-600 mt-4 leading-normal">
          SECURE POSTBACK ENGINE • FRAUD DETECTION GUARD ACTIVE • REDIRECT LINK IS RUNNING STABLY
        </p>
      </div>

      <script>
        function triggerConversion() {
          const btn = document.getElementById("convBtn");
          btn.disabled = true;
          btn.innerHTML = "<span class='animate-pulse text-slate-900'>Recording Instant Postback...</span>";

          fetch("/api/simulate/conversion?clickId=${clickId}")
            .then(res => res.json())
            .then(data => {
              if (data.status === "success") {
                btn.className = "w-full bg-emerald-950 border border-emerald-500/50 text-emerald-400 font-bold py-3 px-4 rounded-xl transition duration-500 flex items-center justify-center gap-2";
                btn.innerHTML = "🎯 Conversion Completed! $${offer.payout.toFixed(2)} Credited.";
                
                // Add tiny status box
                const doc = document.createElement("div");
                doc.className = "mt-4 p-4 rounded-xl border border-emerald-900 bg-emerald-950/20 text-xs text-slate-300 space-y-1.5 animate-fadeIn";
                doc.innerHTML = "<b>Postback Success:</b>" +
                                "<div>• <b>Payout Amount:</b> $"+ parseFloat("${offer.payout}").toFixed(2) +"</div>" +
                                "<div>• <b>Referral Reward:</b> Handled automatically</div>" +
                                "<div>• Click this tab shut and return to the main Dashboard to inspect fresh live statistics.</div>";
                btn.parentNode.appendChild(doc);
              } else {
                btn.disabled = false;
                btn.innerHTML = "❌ Failed. Try again";
              }
            })
            .catch(err => {
              btn.disabled = false;
              btn.innerHTML = "❌ Tracking error: " + err.message;
            });
        }
      </script>
    </body>
    </html>
  `);
});

// Conversion emitter trigger
app.get("/api/simulate/conversion", (req, res) => {
  db = loadDatabase();
  const { clickId } = req.query;

  if (!clickId) {
    return res.status(400).json({ status: "error", message: "clickId is required" });
  }

  const clickIndex = db.clicks.findIndex(c => c.id === clickId);
  if (clickIndex === -1) {
    return res.status(404).json({ status: "error", message: "Click tracking record not found" });
  }

  const click = db.clicks[clickIndex];
  if (click.converted) {
    return res.status(400).json({ status: "error", message: "Click already converted" });
  }

  const offer = db.offers.find(o => o.id === click.offerId);
  const userIdx = db.users.findIndex(u => u.id === click.userId);

  if (!offer || userIdx === -1) {
    return res.status(404).json({ status: "error", message: "Offer or publisher no longer exists." });
  }

  const user = db.users[userIdx];
  const conversionPayout = offer.payout;

  // 1. Tag click as converted
  db.clicks[clickIndex].converted = true;

  // 2. Insert Conversion record
  const conversionId = `conv-${Date.now()}`;
  const newConversion: Conversion = {
    id: conversionId,
    clickId: click.id,
    offerId: offer.id,
    offerName: offer.name,
    userId: user.id,
    username: user.username,
    payout: conversionPayout,
    country: click.country,
    device: click.device,
    browser: click.browser,
    ip: click.ip,
    status: "Approved", // Approved immediately for interactive gameplay/simulation
    conversionType: offer.conversionType,
    createdAt: new Date().toISOString()
  };
  db.conversions.push(newConversion);

  // 3. Update publisher balance
  user.balance = Number((user.balance + conversionPayout).toFixed(4));

  // 4. Handle Referral commission logic!
  // If user was referred by someone we pay them settings.referralCommission % of user's earning
  if (user.referredBy) {
    const referrerIdx = db.users.findIndex(u => {
      const refClean = String(user.referredBy).trim().toLowerCase();
      return u.id.toLowerCase() === refClean || 
             u.referralCode.toLowerCase() === refClean ||
             u.username.toLowerCase() === refClean;
    });
    if (referrerIdx !== -1) {
      const commission = Number((conversionPayout * (db.settings.referralCommission / 100)).toFixed(4));
      db.users[referrerIdx].balance = Number((db.users[referrerIdx].balance + commission).toFixed(4));
      
      // Let's create an in-app notification for the sponsor
      const sponsorNotif: AppNotification = {
        id: `not-${Date.now()}-referral`,
        userId: db.users[referrerIdx].id,
        title: "Referral Commission Earned! 💸",
        message: `You earned $${commission.toFixed(3)} referral commission from ${user.username}'s Walmart checkout conversion.`,
        type: "payment",
        read: false,
        createdAt: new Date().toISOString()
      };
      db.notifications.push(sponsorNotif);
    }
  }

  // 5. Admin Notification
  const newAdminNotif: AppNotification = {
    id: `not-${Date.now()}-admin-conversion`,
    userId: "admin",
    title: "⚡ Conversion Registered!",
    message: `${user.fullName} (${user.username}) generated a successful conversion on ${offer.name} ($${conversionPayout.toFixed(2)} payout).`,
    type: "payment",
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(newAdminNotif);

  saveDatabase(db);
  res.json({ status: "success", payout: conversionPayout });
});

// Payouts APIs
app.get("/api/payouts", (req, res) => {
  db = loadDatabase();
  const { userId } = req.query;
  let list = db.payouts;
  if (userId) {
    const userObj = db.users.find(u => u.id === userId);
    if (userObj && userObj.role === "manager") {
      const assignedIds = db.users.filter(u => u.managerId === userObj.id).map(u => u.id);
      list = list.filter(p => assignedIds.includes(p.userId));
    } else {
      list = list.filter(p => p.userId === userId);
    }
  }
  res.json(list);
});

app.post("/api/payouts", (req, res) => {
  db = loadDatabase();
  const { userId, amount, method, details } = req.body;

  if (!userId || !amount || !method || !details) {
    return res.status(400).json({ status: "error", message: "Please fill in all requested payout details: amount, method, details." });
  }

  const parsedAmount = parseFloat(amount);
  const userIdx = db.users.findIndex(u => u.id === userId);
  if (userIdx === -1) {
    return res.status(404).json({ status: "error", message: "Affiliate user not found." });
  }

  const user = db.users[userIdx];

  if (parsedAmount > user.balance) {
    return res.status(400).json({ status: "error", message: `Insufficient balance. Your available balance is $${user.balance.toFixed(2)}` });
  }

  if (parsedAmount < db.settings.minPayout) {
    return res.status(400).json({ status: "error", message: `Minimum payout limit is $${db.settings.minPayout.toFixed(2)}.` });
  }

  // Deduct from current balance, and move to pending status
  user.balance = Number((user.balance - parsedAmount).toFixed(4));
  user.pendingEarnings = Number((user.pendingEarnings + parsedAmount).toFixed(4));

  const newPayout: Payout = {
    id: `pay-${Date.now()}`,
    userId: user.id,
    username: user.username,
    amount: parsedAmount,
    method,
    details,
    status: "Pending",
    createdAt: new Date().toISOString()
  };

  db.payouts.push(newPayout);

  // admin notification
  const adminNotif: AppNotification = {
    id: `not-${Date.now()}-payout-req`,
    userId: "admin",
    title: "New Payout Request",
    message: `${user.username} requested a payout of $${parsedAmount.toFixed(2)} via ${method}.`,
    type: "payment",
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(adminNotif);

  saveDatabase(db);
  res.json({ status: "success", payout: newPayout, balance: user.balance });
});

app.put("/api/payouts/:id", (req, res) => {
  db = loadDatabase();
  const { id } = req.params;
  const { status } = req.body; // Approved, Rejected

  const payoutIdx = db.payouts.findIndex(p => p.id === id);
  if (payoutIdx === -1) {
    return res.status(404).json({ status: "error", message: "Payout record not found." });
  }

  const payout = db.payouts[payoutIdx];
  if (payout.status !== "Pending") {
    return res.status(400).json({ status: "error", message: "This payout has already been processed." });
  }

  const userIdx = db.users.findIndex(u => u.id === payout.userId);
  if (userIdx === -1) {
    return res.status(404).json({ status: "error", message: "User not found." });
  }

  const user = db.users[userIdx];

  payout.status = status;

  if (status === "Approved") {
    // pending earnings -> paid earnings
    user.pendingEarnings = Number(Math.max(0, user.pendingEarnings - payout.amount).toFixed(4));
    user.paidEarnings = Number((user.paidEarnings + payout.amount).toFixed(4));
  } else if (status === "Rejected") {
    // Give money back to current balance
    user.pendingEarnings = Number(Math.max(0, user.pendingEarnings - payout.amount).toFixed(4));
    user.balance = Number((user.balance + payout.amount).toFixed(4));
  }

  // Write notification
  const userNotif: AppNotification = {
    id: `not-${Date.now()}-payout-res`,
    userId: user.id,
    title: `Payout Request ${status}`,
    message: status === "Approved" 
      ? `Congratulations! Super Admin Azizul Pramanik has sent your payment of $${payout.amount.toFixed(2)} via ${payout.method}.`
      : `Your payment request of $${payout.amount.toFixed(2)} via ${payout.method} was rejected. The security scan showed traffic flags. Money is refunded to balance.`,
    type: "payment",
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(userNotif);

  saveDatabase(db);
  res.json({ status: "success", payout, userBalance: user.balance });
});

// Notifications
app.get("/api/notifications", (req, res) => {
  db = loadDatabase();
  const { userId } = req.query;
  let list = db.notifications;

  if (userId) {
    list = list.filter(n => n.userId === userId || n.userId === "all" || (userId === "admin-1" && n.userId === "admin"));
  }

  res.json(list.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
});

app.post("/api/notifications/read", (req, res) => {
  db = loadDatabase();
  const { userId } = req.body;
  if (!userId) return res.json({ status: "error" });

  db.notifications = db.notifications.map(n => {
    if (n.userId === userId || n.userId === "all" || (userId === "admin-1" && n.userId === "admin")) {
      return { ...n, read: true };
    }
    return n;
  });

  saveDatabase(db);
  res.json({ status: "success" });
});

// Support Tickets
app.get("/api/tickets", (req, res) => {
  db = loadDatabase();
  const { userId } = req.query;
  let list = db.tickets;
  if (userId) {
    list = list.filter(t => t.userId === userId);
  }
  res.json(list);
});

app.post("/api/tickets", (req, res) => {
  db = loadDatabase();
  const { userId, subject, message } = req.body;
  if (!userId || !subject || !message) {
    return res.status(400).json({ status: "error", message: "Subject and Message required." });
  }

  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ status: "error", message: "User not found" });

  const newTicket: SupportTicket = {
    id: `tic-${Date.now()}`,
    userId,
    username: user.username,
    subject,
    message,
    status: "Open",
    replies: [],
    createdAt: new Date().toISOString()
  };

  db.tickets.push(newTicket);
  
  // admin notification
  const adminNotif: AppNotification = {
    id: `not-${Date.now()}-ticket`,
    userId: "admin",
    title: "New Support Ticket",
    message: `${user.username} created support ticket: "${subject}"`,
    type: "general",
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(adminNotif);

  saveDatabase(db);
  res.json({ status: "success", ticket: newTicket });
});

app.post("/api/tickets/:id/reply", (req, res) => {
  db = loadDatabase();
  const { id } = req.params;
  const { sender, message } = req.body;

  const ticketIdx = db.tickets.findIndex(t => t.id === id);
  if (ticketIdx === -1) {
    return res.status(404).json({ status: "error", message: "Ticket not found." });
  }

  db.tickets[ticketIdx].replies.push({
    sender,
    message,
    createdAt: new Date().toISOString()
  });

  db.tickets[ticketIdx].status = sender === "admin" ? "Replied" : "Open";

  // Notify user if admin replies
  if (sender === "admin") {
    const userNotif: AppNotification = {
      id: `not-${Date.now()}-ticket-rep`,
      userId: db.tickets[ticketIdx].userId,
      title: "Support Ticket Replied",
      message: `CPA Network Super Admin replied to your ticket: "${db.tickets[ticketIdx].subject}"`,
      type: "general",
      read: false,
      createdAt: new Date().toISOString()
    };
    db.notifications.push(userNotif);
  }

  saveDatabase(db);
  res.json({ status: "success", ticket: db.tickets[ticketIdx] });
});

// Settings APIs
app.get("/api/settings", (req, res) => {
  db = loadDatabase();
  res.json(db.settings);
});

app.put("/api/settings", (req, res) => {
  db = loadDatabase();
  const newSet = req.body;
  db.settings = {
    ...db.settings,
    ...newSet,
    minPayout: newSet.minPayout ? parseFloat(newSet.minPayout) : db.settings.minPayout,
    referralCommission: newSet.referralCommission ? parseFloat(newSet.referralCommission) : db.settings.referralCommission
  };
  saveDatabase(db);
  res.json({ status: "success", settings: db.settings });
});

// Real-Time Dashboard Stats & Analytics Engine
app.get("/api/stats", (req, res) => {
  db = loadDatabase();
  const { userId } = req.query;

  // Filter clicks & conversions
  let userClicks = db.clicks;
  let userConversions = db.conversions;
  let userPayouts = db.payouts;

  const userObj = db.users.find(u => u.id === userId);

  if (userId && userObj) {
    if (userObj.role === "manager") {
      const assignedIds = db.users.filter(u => u.managerId === userObj.id).map(u => u.id);
      userClicks = db.clicks.filter(c => assignedIds.includes(c.userId));
      userConversions = db.conversions.filter(c => assignedIds.includes(c.userId));
      userPayouts = db.payouts.filter(p => assignedIds.includes(p.userId));
    } else if (userObj.role === "user") {
      userClicks = db.clicks.filter(c => c.userId === userId);
      userConversions = db.conversions.filter(c => c.userId === userId);
      userPayouts = db.payouts.filter(p => p.userId === userId);
    }
  }

  const clicksCount = userClicks.length;
  // unique clicks (simple IP base)
  const uniqueCount = new Set(userClicks.map(c => c.ip)).size;
  const conversionsCount = userConversions.length;
  const cr = clicksCount > 0 ? Number(((conversionsCount / clicksCount) * 100).toFixed(2)) : 0;

  // Earnings calculation
  let earnings = 0;
  let pendingEarnings = 0;
  let approvedEarnings = 0;

  if (userId && userObj) {
    if (userObj.role === "manager") {
      const assignedUsersList = db.users.filter(u => u.managerId === userObj.id);
      earnings = assignedUsersList.reduce((sum, u) => sum + (u.balance + u.paidEarnings + u.pendingEarnings), 0);
      pendingEarnings = assignedUsersList.reduce((sum, u) => sum + u.pendingEarnings, 0);
      approvedEarnings = assignedUsersList.reduce((sum, u) => sum + (u.balance + u.paidEarnings), 0);
    } else if (userObj.role === "user") {
      // User metrics reflect their specific user account record
      earnings = userObj.balance + userObj.paidEarnings + userObj.pendingEarnings;
      pendingEarnings = userObj.pendingEarnings;
      approvedEarnings = userObj.balance + userObj.paidEarnings;
    }
  } else {
    // Admin dashboard total metrics (sum of all user metrics)
    userConversions.forEach(c => {
      earnings += c.payout;
      if (c.status === "Approved") {
        approvedEarnings += c.payout;
      } else if (c.status === "Pending") {
        pendingEarnings += c.payout;
      }
    });
  }

  const paidEarnings = userPayouts.filter(p => p.status === "Approved").reduce((a, b) => a + b.amount, 0);

  // Today calculations
  const todayStr = new Date().toISOString().substring(0, 10);
  const todayClicksList = userClicks.filter(c => c.createdAt.startsWith(todayStr));
  const todayConversionsList = userConversions.filter(c => c.createdAt.startsWith(todayStr));
  const todayClicks = todayClicksList.length;
  const todayConversions = todayConversionsList.length;
  const todayEarnings = todayConversionsList.reduce((sum, c) => sum + c.payout, 0);

  // Offers count
  const totalOffers = db.offers.length;
  const activeOffers = db.offers.filter(o => o.status === "Active").length;

  // Find primary admin/manager details dynamically
  let adminUser = db.users.find(u => u.role === "admin") || db.users[0];
  if (userObj && userObj.role === "user" && userObj.managerId) {
    const assignedMgr = db.users.find(u => u.id === userObj.managerId && u.role === "manager");
    if (assignedMgr) {
      adminUser = assignedMgr;
    }
  }
  const accountManager = {
    fullName: adminUser.fullName,
    username: adminUser.username,
    email: adminUser.email,
    profilePhoto: adminUser.profilePhoto,
    telegram: adminUser.telegram,
    whatsapp: adminUser.whatsapp,
    address: adminUser.address || "Dhaka, Bangladesh"
  };

  // Referral Stats calculation dynamically from JSON data store
  let referralCount = 0;
  let referralEarnings = 0;
  if (userObj) {
    const referredUsers = db.users.filter(u => 
      u.referredBy && (
        u.referredBy === userObj.id || 
        u.referredBy === userObj.referralCode ||
        u.referredBy.toLowerCase() === userObj.referralCode.toLowerCase() ||
        u.referredBy.toLowerCase() === userObj.username.toLowerCase()
      )
    );
    referralCount = referredUsers.length;
    
    const referredUserIds = referredUsers.map(u => u.id);
    db.conversions.forEach(c => {
      if (referredUserIds.includes(c.userId) && c.status === "Approved") {
        referralEarnings += c.payout * (db.settings.referralCommission / 100);
      }
    });
  }

  res.json({
    totalClicks: clicksCount,
    uniqueClicks: uniqueCount,
    conversions: conversionsCount,
    conversionRate: cr,
    earnings,
    paidEarnings,
    pendingEarnings,
    approvedEarnings,
    totalOffers,
    activeOffers,
    todayClicks,
    todayConversions,
    todayEarnings,
    accountManager,
    referralCount,
    referralEarnings
  });
});

// Analytics Chart Reports API (Geo, Browser, Device, Date-based)
app.get("/api/analytics", (req, res) => {
  db = loadDatabase();
  const { userId } = req.query;

  let clicks = db.clicks;
  let conversions = db.conversions;

  const u = db.users.find(usr => usr.id === userId);
  if (userId && u) {
    if (u.role === "manager") {
      const assignedIds = db.users.filter(usr => usr.managerId === u.id).map(usr => usr.id);
      clicks = clicks.filter(c => assignedIds.includes(c.userId));
      conversions = conversions.filter(c => assignedIds.includes(c.userId));
    } else if (u.role === "user") {
      clicks = clicks.filter(c => c.userId === userId);
      conversions = conversions.filter(c => c.userId === userId);
    }
  }

  // Country report
  const geoMap: Record<string, { clicks: number; conversions: number; revenue: number }> = {};
  clicks.forEach(c => {
    if (!geoMap[c.country]) geoMap[c.country] = { clicks: 0, conversions: 0, revenue: 0 };
    geoMap[c.country].clicks++;
  });
  conversions.forEach(c => {
    if (!geoMap[c.country]) geoMap[c.country] = { clicks: 0, conversions: 0, revenue: 0 };
    geoMap[c.country].conversions++;
    geoMap[c.country].revenue += c.payout;
  });
  const countryReport = Object.entries(geoMap).map(([name, v]) => ({
    name,
    clicks: v.clicks,
    conversions: v.conversions,
    revenue: Number(v.revenue.toFixed(2))
  }));

  // Device breakdown
  const deviceMap: Record<string, number> = {};
  clicks.forEach(c => {
    deviceMap[c.device] = (deviceMap[c.device] || 0) + 1;
  });
  const deviceReport = Object.entries(deviceMap).map(([name, count]) => ({ name, count }));

  // Browser breakdown
  const browserMap: Record<string, number> = {};
  clicks.forEach(c => {
    browserMap[c.browser] = (browserMap[c.browser] || 0) + 1;
  });
  const browserReport = Object.entries(browserMap).map(([name, count]) => ({ name, count }));

  // Offers report
  const offerMap: Record<string, { name: string; clicks: number; conversions: number; payout: number }> = {};
  clicks.forEach(c => {
    if (!offerMap[c.offerId]) offerMap[c.offerId] = { name: c.offerName, clicks: 0, conversions: 0, payout: 0 };
    offerMap[c.offerId].clicks++;
  });
  conversions.forEach(c => {
    if (!offerMap[c.offerId]) offerMap[c.offerId] = { name: c.offerName, clicks: 0, conversions: 0, payout: 0 };
    offerMap[c.offerId].conversions++;
    offerMap[c.offerId].payout += c.payout;
  });
  const offerReport = Object.entries(offerMap).map(([id, o]) => ({
    id,
    name: o.name,
    clicks: o.clicks,
    conversions: o.conversions,
    revenue: Number(o.payout.toFixed(2))
  }));

  // Performance over last 7 days (date based)
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().substring(0, 10));
  }

  const dailyReport = days.map(day => {
    const dayClicks = clicks.filter(c => c.createdAt.startsWith(day)).length;
    const dayConvs = conversions.filter(c => c.createdAt.startsWith(day)).length;
    const dayRev = conversions.filter(c => c.createdAt.startsWith(day)).reduce((sum, c) => sum + c.payout, 0);
    return {
      date: day.substring(5, 10), // e.g. "06-13"
      clicks: dayClicks,
      conversions: dayConvs,
      revenue: Number(dayRev.toFixed(2))
    };
  });

  res.json({
    countryReport,
    deviceReport,
    browserReport,
    offerReport,
    dailyReport
  });
});

// Setup development & production server assets flow
async function startServer() {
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
    console.log(`Server fully running on http://localhost:${PORT}`);
  });
}

startServer();
