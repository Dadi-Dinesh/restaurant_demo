import fs from "fs";
import path from "path";

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "db.json");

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
  status: i === 2 || i === 5 ? "occupied" : "available", // seed 3 and 6 as occupied
  capacity: i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 2,
  currentOrder: i === 2 ? "ord-seed-1" : i === 5 ? "ord-seed-2" : undefined,
  occupiedSince: i === 2 || i === 5 ? new Date(Date.now() - 3600000).toISOString() : undefined,
  assignedWaiter: i === 2 ? "Ramesh Kumar" : i === 5 ? "Suresh Singh" : undefined,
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

const DEFAULT_ORDERS: Order[] = [
  {
    id: "ord-seed-1",
    tableNumber: 3,
    items: [
      { id: "m2", name: "Special Chicken Biryani", price: 360, quantity: 1, isVeg: false, status: "preparing" },
      { id: "m8", name: "Sweet Lassi (Chilled)", price: 90, quantity: 2, isVeg: true, status: "preparing" },
    ],
    subtotal: 540,
    cgst: 27,
    sgst: 27,
    grandTotal: 594,
    status: "preparing",
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: "ord-seed-2",
    tableNumber: 6,
    items: [
      { id: "m1", name: "Kaju Paneer Tikka Masala", price: 320, quantity: 1, isVeg: true, status: "ready" },
      { id: "m3", name: "Butter Naan", price: 60, quantity: 3, isVeg: true, status: "ready" },
      { id: "m9", name: "Hot Gulab Jamun (2 Pcs)", price: 80, quantity: 1, isVeg: true, status: "ready" },
    ],
    subtotal: 580,
    cgst: 29,
    sgst: 29,
    grandTotal: 638,
    status: "ready",
    createdAt: new Date(Date.now() - 2400000).toISOString(),
    updatedAt: new Date(Date.now() - 1200000).toISOString(),
  }
];

const DEFAULT_FEEDBACK: Feedback[] = [
  {
    id: "f-seed-1",
    orderId: "ord-seed-past-1",
    tableNumber: 2,
    overallRating: 5,
    comments: "The Dum Biryani is highly recommended! Incredible smokey charcoal flavor, meat was super tender.",
    dishRatings: {
      "m2": 5,
      "m8": 5,
    },
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: "f-seed-2",
    orderId: "ord-seed-past-2",
    tableNumber: 7,
    overallRating: 4,
    comments: "Excellent service. Naan was hot and crispy, but the Butter Paneer was a bit too sweet for my taste.",
    dishRatings: {
      "m1": 4,
      "m3": 5,
    },
    createdAt: new Date(Date.now() - 14400000).toISOString(),
  }
];

function seedHistoricalDataIfNeeded(db: DBData): void {
  // If we already have a good amount of orders (e.g. > 20), do not re-seed
  if (db.orders && db.orders.length > 20) return;

  const menu = db.menu.length > 0 ? db.menu : DEFAULT_MENU;
  const orders: Order[] = db.orders ? [...db.orders] : [];
  const feedback: Feedback[] = db.feedback ? [...db.feedback] : [];

  const now = new Date();
  
  // Real feedback comments templates for high fidelity reviews
  const feedbackComments = [
    "Amazing clay-pot cooking! The Biryani has that authentic charcoal aroma. Will order again!",
    "Kaju Paneer was super rich and creamy. Loved the Butter Naans, they were hot and soft.",
    "Very convenient ordering system. Scanned the QR, ordered, and got served in 12 minutes.",
    "The Dhaba Mutton Curry is spicy and cooked to perfection. Best in town!",
    "Great family experience. Spiced butter milk was refreshing. Gulab Jamun was melting in the mouth.",
    "Fast service, nice ambience. Paneer Majestic is a must-try starter.",
    "The chicken was juicy, naan was great. A bit crowded during dinner hours but worth the wait.",
    "Overall 5 stars! The digitized menu and live tracking are super helpful. Good food.",
    "Loved the Sweet Lassi in clay kulhad! Chicken Biryani was aromatic and delicious.",
    "Dhaba styled food at its best. Authentic taste, quick delivery to table."
  ];

  // Generate orders for the last 10 days (from day -10 to day -1)
  for (let d = 10; d >= 1; d--) {
    const targetDate = new Date();
    targetDate.setDate(now.getDate() - d);
    
    // Number of orders for this day (between 6 and 14)
    const ordersCount = 6 + Math.floor(Math.random() * 9);
    
    for (let o = 0; o < ordersCount; o++) {
      const tableNumber = 1 + Math.floor(Math.random() * 12);
      const orderDate = new Date(targetDate);
      const isLunch = Math.random() > 0.4;
      const hour = isLunch 
        ? 12 + Math.floor(Math.random() * 3) // 12 PM - 3 PM
        : 19 + Math.floor(Math.random() * 4); // 7 PM - 11 PM
      const minute = Math.floor(Math.random() * 60);
      orderDate.setHours(hour, minute, 0, 0);

      // Select 1 to 4 random menu items
      const itemsCount = 1 + Math.floor(Math.random() * 4);
      const shuffledMenu = [...menu].sort(() => 0.5 - Math.random());
      const selectedItems = shuffledMenu.slice(0, itemsCount);
      
      const orderItems = selectedItems.map(item => {
        const quantity = 1 + Math.floor(Math.random() * 2); // 1 or 2
        return {
          id: item.id,
          name: item.name,
          price: item.price,
          quantity,
          isVeg: item.isVeg,
          status: "served" as const
        };
      });

      const subtotal = orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
      const cgst = Math.round(subtotal * 0.05 * 100) / 100;
      const sgst = Math.round(subtotal * 0.05 * 100) / 100;
      const grandTotal = subtotal + cgst + sgst;

      const orderId = `ord-hist-${d}-${o}-${Math.floor(1000 + Math.random() * 9000)}`;
      const orderCreatedAt = orderDate.toISOString();

      const newOrder: Order = {
        id: orderId,
        tableNumber,
        items: orderItems,
        subtotal,
        cgst,
        sgst,
        grandTotal,
        status: "served",
        createdAt: orderCreatedAt,
        updatedAt: orderCreatedAt,
      };

      orders.push(newOrder);

      // Generate feedback for some orders (say, 30% chance)
      if (Math.random() < 0.35) {
        const overallRating = 4 + Math.floor(Math.random() * 2); // 4 or 5 stars
        const comment = feedbackComments[Math.floor(Math.random() * feedbackComments.length)];
        
        const dishRatings: { [dishId: string]: number } = {};
        orderItems.forEach(item => {
          dishRatings[item.id] = overallRating;
        });

        const feedbackId = `f-hist-${d}-${o}-${Math.floor(1000 + Math.random() * 9000)}`;
        feedback.push({
          id: feedbackId,
          orderId,
          tableNumber,
          overallRating,
          comments: comment,
          dishRatings,
          createdAt: orderCreatedAt
        });
      }
    }
  }

  db.orders = orders;
  db.feedback = feedback;
  saveDB(db);
}

export function getDB(): DBData {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const initialData: DBData = {
      menu: DEFAULT_MENU,
      tables: DEFAULT_TABLES,
      orders: DEFAULT_ORDERS,
      offers: DEFAULT_OFFERS,
      feedback: DEFAULT_FEEDBACK,
      waitingList: [],
      alerts: [],
    };
    saveDB(initialData);
    seedHistoricalDataIfNeeded(initialData);
    return initialData;
  }

  try {
    const dataStr = fs.readFileSync(DB_FILE, "utf-8");
    const db = JSON.parse(dataStr) as DBData;
    if (!db.alerts) {
      db.alerts = [];
    }
    
    // Migrate old database items to have status and orderType
    let changed = false;
    if (db.orders) {
      db.orders.forEach((order) => {
        if (!order.orderType) {
          order.orderType = "dine_in";
          changed = true;
        }
        order.items.forEach((item) => {
          if (!item.status) {
            item.status = order.status;
            changed = true;
          }
        });
      });
    }
    if (changed) {
      saveDB(db);
    }
    
    seedHistoricalDataIfNeeded(db);
    return db;
  } catch (error) {
    console.error("Failed to read db.json, returning empty structure", error);
    return {
      menu: [],
      tables: [],
      orders: [],
      offers: [],
      feedback: [],
      waitingList: [],
      alerts: [],
    };
  }
}

export function saveDB(data: DBData): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}
