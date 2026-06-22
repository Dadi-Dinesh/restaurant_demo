import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: "starters" | "biryani" | "curries" | "tandoori" | "beverages" | "desserts";
  weight: string; // e.g. "400g"
  calories: number;
  serves: number; // e.g. 2
  isVeg: boolean;
  rating: number;
  image: string; // url or public asset path
  available: boolean;
  description: string;
  popular?: boolean;
  aiRecommended?: boolean;
}

export interface Table {
  id: number;
  status: "available" | "occupied";
  capacity: number;
  currentOrder?: string; // orderId if occupied
  occupiedSince?: string; // ISO string
  assignedWaiter?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
  status: "received" | "preparing" | "ready" | "served" | "cancel_requested" | "cancelled";
}

export interface Order {
  id: string;
  tableNumber: number;
  items: OrderItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  grandTotal: number;
  status: "received" | "preparing" | "ready" | "served";
  notes?: string;
  createdAt: string;
  updatedAt: string;
  reminderCount?: number;
  lastRemindedAt?: string;
  orderType?: "dine_in" | "takeaway";
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  code: string;
  discountPercentage: number;
  active: boolean;
  bannerImage?: string;
}

export interface Feedback {
  id: string;
  orderId?: string;
  tableNumber: number;
  overallRating: number; // 1-5
  comments?: string;
  dishRatings: { [dishId: string]: number }; // rating 0-5
  createdAt: string;
}

export interface WaitingCustomer {
  id: string;
  name: string;
  phone: string;
  guests: number;
  createdAt: string;
}

export interface ServiceAlert {
  id: string;
  tableNumber: number;
  requestType: "water" | "waiter" | "bill" | "cleanup" | "reminder" | "cancel_request";
  notes?: string;
  orderId?: string;
  itemId?: string; // Target item being requested for cancellation
  time: string; // ISO string
  resolved: boolean;
}

export interface DBData {
  menu: MenuItem[];
  tables: Table[];
  orders: Order[];
  offers: Offer[];
  feedback: Feedback[];
  waitingList: WaitingCustomer[];
  alerts: ServiceAlert[];
}

const DEFAULT_MENU: MenuItem[] = [
  {
    id: "m1",
    name: "Kaju Paneer Tikka Masala",
    price: 320,
    category: "curries",
    weight: "450g",
    calories: 420,
    serves: 2,
    isVeg: true,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80",
    available: true,
    description: "Creamy roasted cottage cheese cubes cooked with cashew nuts in a rich, spicy amber dhaba gravy.",
    popular: true,
    aiRecommended: true,
  },
  {
    id: "m2",
    name: "Special Chicken Biryani",
    price: 360,
    category: "biryani",
    weight: "650g",
    calories: 780,
    serves: 2,
    isVeg: false,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
    available: true,
    description: "Fragrant basmati rice layered with juicy, marinated chicken cooked on dum in authentic charcoal pots.",
    popular: true,
    aiRecommended: true,
  },
  {
    id: "m3",
    name: "Butter Naan",
    price: 60,
    category: "tandoori",
    weight: "120g",
    calories: 240,
    serves: 1,
    isVeg: true,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=600&q=80",
    available: true,
    description: "Soft, pillowy leavened flatbread baked in clay tandoor oven, generously brushed with melted butter.",
    popular: false,
    aiRecommended: true,
  },
  {
    id: "m4",
    name: "Tandoori Chicken (Half)",
    price: 280,
    category: "tandoori",
    weight: "350g",
    calories: 490,
    serves: 2,
    isVeg: false,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80",
    available: true,
    description: "Bone-in chicken marinated in yogurt, Kashmiri red chili, and a secret spice blend, roasted in a hot clay oven.",
    popular: true,
  },
  {
    id: "m5",
    name: "Special Dhaba Mutton Curry",
    price: 440,
    category: "curries",
    weight: "500g",
    calories: 680,
    serves: 2,
    isVeg: false,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
    available: true,
    description: "Slow-cooked tender goat meat in a traditional thick brown gravy, loaded with aromatic spices and coriander.",
    popular: true,
  },
  {
    id: "m6",
    name: "Crispy Veg Manchurian",
    price: 220,
    category: "starters",
    weight: "300g",
    calories: 310,
    serves: 2,
    isVeg: true,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80",
    available: true,
    description: "Fried vegetable balls tossed in a tangy, sweet, and spicy Indo-Chinese Manchurian sauce.",
    popular: false,
  },
  {
    id: "m7",
    name: "Paneer Majestic",
    price: 260,
    category: "starters",
    weight: "280g",
    calories: 390,
    serves: 2,
    isVeg: true,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80",
    available: true,
    description: "Strips of fried cottage cheese tossed in a rich yogurt sauce with green chilies, curry leaves, and garlic.",
    popular: true,
  },
  {
    id: "m8",
    name: "Sweet Lassi (Chilled)",
    price: 90,
    category: "beverages",
    weight: "350ml",
    calories: 180,
    serves: 1,
    isVeg: true,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80",
    available: true,
    description: "Classic Punjabi yogurt drink, thick and frothy, served chilled in a clay kulhad with fresh cream topper.",
    popular: true,
    aiRecommended: true,
  },
  {
    id: "m9",
    name: "Hot Gulab Jamun (2 Pcs)",
    price: 80,
    category: "desserts",
    weight: "150g",
    calories: 220,
    serves: 1,
    isVeg: true,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80",
    available: true,
    description: "Warm, golden-brown berry-sized milk solids dumplings soaked in a sticky, sweet cardamom-infused sugar syrup.",
    popular: false,
  },
  {
    id: "m10",
    name: "Dhaba Spiced Butter Milk",
    price: 60,
    category: "beverages",
    weight: "300ml",
    calories: 80,
    serves: 1,
    isVeg: true,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    available: true,
    description: "Light, refreshing yogurt beverage spiced with roasted cumin, black salt, fresh ginger, mint, and green chilies.",
    popular: false,
  }
];

const DEFAULT_TABLES: Table[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  status: "available",
  capacity: i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 2,
}));

const DEFAULT_OFFERS: Offer[] = [
  {
    id: "o1",
    title: "Flat 10% Off on Biryanis",
    description: "Savor our clay-pot dum biryanis with flat 10% off. Valid on orders above ₹300.",
    code: "BIRYANI10",
    discountPercentage: 10,
    active: true,
  },
  {
    id: "o2",
    title: "Dhaba Happy Hours (Free Drink)",
    description: "Get a complimentary Dhaba Spiced Butter Milk with any tandoori starter.",
    code: "HAPPYDRINK",
    discountPercentage: 0,
    active: true,
  },
  {
    id: "o3",
    title: "Welcome Coupon",
    description: "First time ordering via our smart QR system? Get ₹50 off on orders above ₹250.",
    code: "WELCOME50",
    discountPercentage: 5,
    active: true,
  }
];

let isInitialized = false;

async function initDB() {
  if (isInitialized) return;

  const client = await pool.connect();
  try {
    // 1. Create tables if they do not exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS menu (
        "id" VARCHAR(50) PRIMARY KEY,
        "name" VARCHAR(255) NOT NULL,
        "price" NUMERIC NOT NULL,
        "category" VARCHAR(50) NOT NULL,
        "weight" VARCHAR(50) NOT NULL,
        "calories" INTEGER NOT NULL,
        "serves" INTEGER NOT NULL,
        "isVeg" BOOLEAN NOT NULL,
        "rating" NUMERIC NOT NULL,
        "image" TEXT NOT NULL,
        "available" BOOLEAN NOT NULL,
        "description" TEXT NOT NULL,
        "popular" BOOLEAN DEFAULT FALSE,
        "aiRecommended" BOOLEAN DEFAULT FALSE
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS tables (
        "id" INTEGER PRIMARY KEY,
        "status" VARCHAR(50) NOT NULL DEFAULT 'available',
        "capacity" INTEGER NOT NULL,
        "currentOrder" VARCHAR(50),
        "occupiedSince" VARCHAR(50),
        "assignedWaiter" VARCHAR(255)
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        "id" VARCHAR(50) PRIMARY KEY,
        "tableNumber" INTEGER NOT NULL,
        "orderType" VARCHAR(50) NOT NULL DEFAULT 'dine_in',
        "items" JSONB NOT NULL,
        "subtotal" NUMERIC NOT NULL,
        "cgst" NUMERIC NOT NULL,
        "sgst" NUMERIC NOT NULL,
        "grandTotal" NUMERIC NOT NULL,
        "status" VARCHAR(50) NOT NULL DEFAULT 'received',
        "notes" TEXT,
        "createdAt" VARCHAR(50) NOT NULL,
        "updatedAt" VARCHAR(50) NOT NULL,
        "reminderCount" INTEGER DEFAULT 0,
        "lastRemindedAt" VARCHAR(50)
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS offers (
        "id" VARCHAR(50) PRIMARY KEY,
        "title" VARCHAR(255) NOT NULL,
        "description" TEXT NOT NULL,
        "code" VARCHAR(50) UNIQUE NOT NULL,
        "discountPercentage" NUMERIC NOT NULL,
        "active" BOOLEAN NOT NULL DEFAULT TRUE,
        "bannerImage" TEXT
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS feedback (
        "id" VARCHAR(50) PRIMARY KEY,
        "orderId" VARCHAR(50),
        "tableNumber" INTEGER NOT NULL,
        "overallRating" INTEGER NOT NULL,
        "comments" TEXT,
        "dishRatings" JSONB NOT NULL,
        "createdAt" VARCHAR(50) NOT NULL
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS waiting_list (
        "id" VARCHAR(50) PRIMARY KEY,
        "name" VARCHAR(255) NOT NULL,
        "phone" VARCHAR(50) NOT NULL,
        "guests" INTEGER NOT NULL,
        "createdAt" VARCHAR(50) NOT NULL
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS alerts (
        "id" VARCHAR(50) PRIMARY KEY,
        "tableNumber" INTEGER NOT NULL,
        "requestType" VARCHAR(50) NOT NULL,
        "notes" TEXT,
        "orderId" VARCHAR(50),
        "itemId" VARCHAR(50),
        "time" VARCHAR(50) NOT NULL,
        "resolved" BOOLEAN NOT NULL DEFAULT FALSE
      );
    `);

    // 2. Check if menu is empty, and seed default menu and tables
    const menuCount = await client.query("SELECT COUNT(*) FROM menu");
    if (parseInt(menuCount.rows[0].count, 10) === 0) {
      console.log("Database tables are empty. Seeding initial restaurant data...");
      
      // Seed menu
      for (const m of DEFAULT_MENU) {
        await client.query(
          `INSERT INTO menu ("id", "name", "price", "category", "weight", "calories", "serves", "isVeg", "rating", "image", "available", "description", "popular", "aiRecommended")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
          [
            m.id,
            m.name,
            m.price,
            m.category,
            m.weight,
            m.calories,
            m.serves,
            m.isVeg,
            m.rating,
            m.image,
            m.available,
            m.description,
            m.popular || false,
            m.aiRecommended || false,
          ]
        );
      }

      // Seed tables
      for (const t of DEFAULT_TABLES) {
        await client.query(
          `INSERT INTO tables ("id", "status", "capacity", "currentOrder", "occupiedSince", "assignedWaiter")
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [t.id, t.status, t.capacity, t.currentOrder || null, t.occupiedSince || null, t.assignedWaiter || null]
        );
      }

      // Seed offers
      for (const o of DEFAULT_OFFERS) {
        await client.query(
          `INSERT INTO offers ("id", "title", "description", "code", "discountPercentage", "active", "bannerImage")
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [o.id, o.title, o.description, o.code, o.discountPercentage, o.active, o.bannerImage || null]
        );
      }
      
      console.log("Database seeding completed.");
    }

    isInitialized = true;
  } catch (error) {
    console.error("Failed to initialize database tables", error);
    throw error;
  } finally {
    client.release();
  }
}

export async function getDB(): Promise<DBData> {
  // Ensure tables exist and seed if needed
  await initDB();

  const menuRes = await pool.query("SELECT * FROM menu");
  const tablesRes = await pool.query("SELECT * FROM tables ORDER BY id");
  const ordersRes = await pool.query('SELECT * FROM orders ORDER BY "createdAt" DESC');
  const offersRes = await pool.query("SELECT * FROM offers");
  const feedbackRes = await pool.query('SELECT * FROM feedback ORDER BY "createdAt" DESC');
  const waitingListRes = await pool.query('SELECT * FROM waiting_list ORDER BY "createdAt"');
  const alertsRes = await pool.query('SELECT * FROM alerts ORDER BY "time" DESC');

  return {
    menu: menuRes.rows.map((m) => ({
      ...m,
      price: parseFloat(m.price),
      rating: parseFloat(m.rating),
      calories: parseInt(m.calories, 10),
      serves: parseInt(m.serves, 10),
      isVeg: !!m.isVeg,
      available: !!m.available,
      popular: !!m.popular,
      aiRecommended: !!m.aiRecommended,
    })),
    tables: tablesRes.rows.map((t) => ({
      ...t,
      capacity: parseInt(t.capacity, 10),
    })),
    orders: ordersRes.rows.map((o) => ({
      ...o,
      subtotal: parseFloat(o.subtotal),
      cgst: parseFloat(o.cgst),
      sgst: parseFloat(o.sgst),
      grandTotal: parseFloat(o.grandTotal),
      reminderCount: o.reminderCount ? parseInt(o.reminderCount, 10) : undefined,
    })),
    offers: offersRes.rows.map((o) => ({
      ...o,
      discountPercentage: parseFloat(o.discountPercentage),
      active: !!o.active,
    })),
    feedback: feedbackRes.rows.map((f) => ({
      ...f,
      overallRating: parseInt(f.overallRating, 10),
    })),
    waitingList: waitingListRes.rows.map((w) => ({
      ...w,
      guests: parseInt(w.guests, 10),
    })),
    alerts: alertsRes.rows.map((a) => ({
      ...a,
      resolved: !!a.resolved,
    })),
  };
}

export async function saveDB(data: DBData): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 1. Sync Menu
    const currentMenuIdsRes = await client.query("SELECT id FROM menu");
    const currentMenuIds = currentMenuIdsRes.rows.map((r) => r.id);
    const clientMenuIds = data.menu.map((m) => m.id);
    const menuToDelete = currentMenuIds.filter((id) => !clientMenuIds.includes(id));

    if (menuToDelete.length > 0) {
      await client.query("DELETE FROM menu WHERE id = ANY($1)", [menuToDelete]);
    }
    for (const m of data.menu) {
      await client.query(
        `INSERT INTO menu ("id", "name", "price", "category", "weight", "calories", "serves", "isVeg", "rating", "image", "available", "description", "popular", "aiRecommended")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         ON CONFLICT ("id") DO UPDATE SET
           "name" = EXCLUDED."name",
           "price" = EXCLUDED."price",
           "category" = EXCLUDED."category",
           "weight" = EXCLUDED."weight",
           "calories" = EXCLUDED."calories",
           "serves" = EXCLUDED."serves",
           "isVeg" = EXCLUDED."isVeg",
           "rating" = EXCLUDED."rating",
           "image" = EXCLUDED."image",
           "available" = EXCLUDED."available",
           "description" = EXCLUDED."description",
           "popular" = EXCLUDED."popular",
           "aiRecommended" = EXCLUDED."aiRecommended"`,
        [
          m.id,
          m.name,
          m.price,
          m.category,
          m.weight,
          m.calories,
          m.serves,
          m.isVeg,
          m.rating,
          m.image,
          m.available,
          m.description,
          m.popular || false,
          m.aiRecommended || false,
        ]
      );
    }

    // 2. Sync Tables
    const currentTableIdsRes = await client.query("SELECT id FROM tables");
    const currentTableIds = currentTableIdsRes.rows.map((r) => r.id);
    const clientTableIds = data.tables.map((t) => t.id);
    const tablesToDelete = currentTableIds.filter((id) => !clientTableIds.includes(id));

    if (tablesToDelete.length > 0) {
      await client.query("DELETE FROM tables WHERE id = ANY($1)", [tablesToDelete]);
    }
    for (const t of data.tables) {
      await client.query(
        `INSERT INTO tables ("id", "status", "capacity", "currentOrder", "occupiedSince", "assignedWaiter")
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT ("id") DO UPDATE SET
           "status" = EXCLUDED."status",
           "capacity" = EXCLUDED."capacity",
           "currentOrder" = EXCLUDED."currentOrder",
           "occupiedSince" = EXCLUDED."occupiedSince",
           "assignedWaiter" = EXCLUDED."assignedWaiter"`,
        [t.id, t.status, t.capacity, t.currentOrder || null, t.occupiedSince || null, t.assignedWaiter || null]
      );
    }

    // 3. Sync Orders
    const currentOrderIdsRes = await client.query("SELECT id FROM orders");
    const currentOrderIds = currentOrderIdsRes.rows.map((r) => r.id);
    const clientOrderIds = data.orders.map((o) => o.id);
    const ordersToDelete = currentOrderIds.filter((id) => !clientOrderIds.includes(id));

    if (ordersToDelete.length > 0) {
      await client.query("DELETE FROM orders WHERE id = ANY($1)", [ordersToDelete]);
    }
    for (const o of data.orders) {
      await client.query(
        `INSERT INTO orders ("id", "tableNumber", "orderType", "items", "subtotal", "cgst", "sgst", "grandTotal", "status", "notes", "createdAt", "updatedAt", "reminderCount", "lastRemindedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         ON CONFLICT ("id") DO UPDATE SET
           "tableNumber" = EXCLUDED."tableNumber",
           "orderType" = EXCLUDED."orderType",
           "items" = EXCLUDED."items",
           "subtotal" = EXCLUDED."subtotal",
           "cgst" = EXCLUDED."cgst",
           "sgst" = EXCLUDED."sgst",
           "grandTotal" = EXCLUDED."grandTotal",
           "status" = EXCLUDED."status",
           "notes" = EXCLUDED."notes",
           "createdAt" = EXCLUDED."createdAt",
           "updatedAt" = EXCLUDED."updatedAt",
           "reminderCount" = EXCLUDED."reminderCount",
           "lastRemindedAt" = EXCLUDED."lastRemindedAt"`,
        [
          o.id,
          o.tableNumber,
          o.orderType || "dine_in",
          JSON.stringify(o.items),
          o.subtotal,
          o.cgst,
          o.sgst,
          o.grandTotal,
          o.status,
          o.notes || null,
          o.createdAt,
          o.updatedAt,
          o.reminderCount || 0,
          o.lastRemindedAt || null,
        ]
      );
    }

    // 4. Sync Offers
    const currentOfferIdsRes = await client.query("SELECT id FROM offers");
    const currentOfferIds = currentOfferIdsRes.rows.map((r) => r.id);
    const clientOfferIds = data.offers.map((o) => o.id);
    const offersToDelete = currentOfferIds.filter((id) => !clientOfferIds.includes(id));

    if (offersToDelete.length > 0) {
      await client.query("DELETE FROM offers WHERE id = ANY($1)", [offersToDelete]);
    }
    for (const o of data.offers) {
      await client.query(
        `INSERT INTO offers ("id", "title", "description", "code", "discountPercentage", "active", "bannerImage")
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT ("id") DO UPDATE SET
           "title" = EXCLUDED."title",
           "description" = EXCLUDED."description",
           "code" = EXCLUDED."code",
           "discountPercentage" = EXCLUDED."discountPercentage",
           "active" = EXCLUDED."active",
           "bannerImage" = EXCLUDED."bannerImage"`,
        [o.id, o.title, o.description, o.code, o.discountPercentage, o.active, o.bannerImage || null]
      );
    }

    // 5. Sync Feedback
    const currentFeedbackIdsRes = await client.query("SELECT id FROM feedback");
    const currentFeedbackIds = currentFeedbackIdsRes.rows.map((r) => r.id);
    const clientFeedbackIds = data.feedback.map((f) => f.id);
    const feedbackToDelete = currentFeedbackIds.filter((id) => !clientFeedbackIds.includes(id));

    if (feedbackToDelete.length > 0) {
      await client.query("DELETE FROM feedback WHERE id = ANY($1)", [feedbackToDelete]);
    }
    for (const f of data.feedback) {
      await client.query(
        `INSERT INTO feedback ("id", "orderId", "tableNumber", "overallRating", "comments", "dishRatings", "createdAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT ("id") DO UPDATE SET
           "orderId" = EXCLUDED."orderId",
           "tableNumber" = EXCLUDED."tableNumber",
           "overallRating" = EXCLUDED."overallRating",
           "comments" = EXCLUDED."comments",
           "dishRatings" = EXCLUDED."dishRatings",
           "createdAt" = EXCLUDED."createdAt"`,
        [
          f.id,
          f.orderId || null,
          f.tableNumber,
          f.overallRating,
          f.comments || null,
          JSON.stringify(f.dishRatings),
          f.createdAt,
        ]
      );
    }

    // 6. Sync Waiting List
    const currentWaitingIdsRes = await client.query("SELECT id FROM waiting_list");
    const currentWaitingIds = currentWaitingIdsRes.rows.map((r) => r.id);
    const clientWaitingIds = data.waitingList.map((w) => w.id);
    const waitingToDelete = currentWaitingIds.filter((id) => !clientWaitingIds.includes(id));

    if (waitingToDelete.length > 0) {
      await client.query("DELETE FROM waiting_list WHERE id = ANY($1)", [waitingToDelete]);
    }
    for (const w of data.waitingList) {
      await client.query(
        `INSERT INTO waiting_list ("id", "name", "phone", "guests", "createdAt")
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT ("id") DO UPDATE SET
           "name" = EXCLUDED."name",
           "phone" = EXCLUDED."phone",
           "guests" = EXCLUDED."guests",
           "createdAt" = EXCLUDED."createdAt"`,
        [w.id, w.name, w.phone, w.guests, w.createdAt]
      );
    }

    // 7. Sync Alerts
    const currentAlertIdsRes = await client.query("SELECT id FROM alerts");
    const currentAlertIds = currentAlertIdsRes.rows.map((r) => r.id);
    const clientAlertIds = data.alerts.map((a) => a.id);
    const alertsToDelete = currentAlertIds.filter((id) => !clientAlertIds.includes(id));

    if (alertsToDelete.length > 0) {
      await client.query("DELETE FROM alerts WHERE id = ANY($1)", [alertsToDelete]);
    }
    for (const a of data.alerts) {
      await client.query(
        `INSERT INTO alerts ("id", "tableNumber", "requestType", "notes", "orderId", "itemId", "time", "resolved")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT ("id") DO UPDATE SET
           "tableNumber" = EXCLUDED."tableNumber",
           "requestType" = EXCLUDED."requestType",
           "notes" = EXCLUDED."notes",
           "orderId" = EXCLUDED."orderId",
           "itemId" = EXCLUDED."itemId",
           "time" = EXCLUDED."time",
           "resolved" = EXCLUDED."resolved"`,
        [a.id, a.tableNumber, a.requestType, a.notes || null, a.orderId || null, a.itemId || null, a.time, a.resolved]
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Failed to save to PostgreSQL database", error);
    throw error;
  } finally {
    client.release();
  }
}
