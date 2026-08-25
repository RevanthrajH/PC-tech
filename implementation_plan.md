# Implementation Plan - PC Builder AI

Build a high-performance, production-ready full-stack desktop & web application for **PC Builder AI** featuring a modern Apple + Nvidia + MSI + Steam inspired glassmorphic dark theme, AI build engine, live compatibility checker, smart voice assistant, interactive PC builder, cart/checkout flow, order tracking, admin dashboard, and RGB customization simulator.

## 1. System Architecture & Tech Stack

```mermaid
graph TD
    Client[React + Vite + Tailwind CSS + Framer Motion] -->|HTTP / REST API| Server[Node.js + Express REST Server]
    Client -->|Web Speech API| VoiceEngine[AI Voice & Speech Synthesizer]
    Server -->|ORM Queries| DB[(SQLite / Prisma Database)]
    Server -->|AI Heuristic Engine & LLM API| AIEngine[AI Build & FPS Recommendation Service]
    Server -->|Rules & Spec Verification| CompEngine[Hardware Compatibility & Power Calculator]
```

### Technology Stack
- **Frontend**: Vite + React 18, Tailwind CSS v3, Framer Motion (glassmorphism & dynamic animations), Lucide Icons, Web Speech API (Voice Assistant), Canvas (RGB/AR Visualizer).
- **Backend**: Node.js, Express.js, Prisma ORM, SQLite (local zero-config, seamlessly upgradeable to PostgreSQL via Prisma), JWT Authentication, bcryptjs.
- **AI & Logic Modules**: Custom Knowledge & Heuristic Recommendation Engine, Game FPS & TDP Estimator, Hardware Compatibility Matrix.

---

## 2. Directory Structure

```
PC Builder AI/
├── client/                      # React Frontend App
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/          # Navbar, Footer, GlassCard, Badge, Modal
│   │   │   ├── builder/         # Interactive Builder, Live Spec Bar, Power Meter
│   │   │   ├── ai/              # AI Smart Advisor, Voice Assistant Modal, Recommendation Cards
│   │   │   ├── products/        # Product Cards, Smart Filters, Compare Modal
│   │   │   ├── simulator/       # RGB & Component Visualizer
│   │   │   ├── cart/            # Cart Drawer, Coupon Code Input, Price Summary
│   │   │   └── admin/           # Analytics, Inventory Manager, Order Manager
│   │   ├── pages/               # Home, Builder, Products, ProductDetail, AIAdvisor, Wishlist, Cart, Checkout, OrderTracking, Profile, Admin, Support
│   │   ├── context/             # AuthContext, BuilderContext, CartContext, AIContext
│   │   ├── services/            # API Client (Axios/Fetch), Voice Speech Services
│   │   ├── data/                # Fallback mock components data & seed presets
│   │   ├── utils/               # Compatibility rules, formatting (₹ INR / $ USD), power math
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── package.json
├── server/                      # Node.js + Express Backend API
│   ├── prisma/
│   │   ├── schema.prisma        # Database Models (User, Product, Build, Order, Review)
│   │   └── seed.js              # Hardware Database Seeder (CPUs, GPUs, RAM, mobos, PSUs, etc.)
│   ├── src/
│   │   ├── controllers/         # Auth, Product, Builder, AI, Order, Admin
│   │   ├── routes/              # Express API Routes
│   │   ├── middleware/          # JWT Auth, Role Verification, Error Handler
│   │   ├── engine/              # Hardware Compatibility Engine & AI Builder Rules
│   │   └── index.js
│   └── package.json
└── README.md
```

---

## 3. Database Schema (Prisma)

```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String
  role      String   @default("USER") // USER, ADMIN
  phone     String?
  address   String?
  createdAt DateTime @default(now())
  
  savedBuilds CustomBuild[]
  orders      Order[]
  wishlist    WishlistItem[]
}

model Product {
  id           String   @id @default(uuid())
  name         String
  brand        String
  category     String   // CPU, GPU, Motherboard, RAM, Storage, PSU, Cabinet, Cooling, Monitor, Peripheral
  price        Float
  image        String
  rating       Float    @default(4.8)
  stock        Int      @default(50)
  isFeatured   Boolean  @default(false)
  isTrending   Boolean  @default(false)
  specs        String   // JSON formatted spec details (socket, wattage, formFactor, ddrType, memoryGb, lengthMm)
  createdAt    DateTime @default(now())
  
  cartItems    CartItem[]
  wishlist     WishlistItem[]
}

model CustomBuild {
  id           String   @id @default(uuid())
  userId       String?
  name         String
  purpose      String   // Gaming, Programming, 3D Rendering, AI Dev, Student
  totalPrice   Float
  totalWattage Int
  score        Int      // Performance Score (e.g. 94/100)
  components   String   // JSON map of category to productId
  createdAt    DateTime @default(now())

  user User? @relation(fields: [userId], references: [id])
}

model Order {
  id              String      @id @default(uuid())
  userId          String
  totalAmount     Float
  paymentStatus   String      @default("PENDING") // PENDING, PAID, FAILED
  paymentMethod   String      @default("UPI") // UPI, CARD, COD, NETBANKING
  shippingAddress String
  status          String      @default("PLACED") // PLACED, PACKED, SHIPPED, OUT_FOR_DELIVERY, DELIVERED
  items           String      // JSON array of item details
  createdAt       DateTime    @default(now())

  user User @relation(fields: [userId], references: [id])
}

model WishlistItem {
  id        String  @id @default(uuid())
  userId    String
  productId String
  
  user    User    @relation(fields: [userId], references: [id])
  product Product @relation(fields: [productId], references: [id])
}
```

---

## 4. Hardware Compatibility & Real-Time Warning Engine Logic

The engine checks all 10 hardware rules live as the user builds or when AI generates a configuration:

| Component Pair | Verification Rule | Warning Trigger Condition |
| :--- | :--- | :--- |
| **CPU + Motherboard** | Socket Match | `cpu.socket !== mobo.socket` (e.g., LGA1700 vs AM5) |
| **Motherboard + RAM** | DDR Generation | `mobo.ddrType !== ram.ddrType` (e.g., DDR4 vs DDR5) |
| **PSU + GPU/CPU** | Total Wattage Headroom | `psu.wattage < (cpu.tdp + gpu.tdp + 150)` |
| **Cabinet + Motherboard** | Form Factor Clearance | `cabinet.supportedForms` does not include `mobo.formFactor` (e.g., ATX in Mini-ITX case) |
| **Cabinet + GPU** | Maximum GPU Length | `gpu.lengthMm > cabinet.maxGpuLength` |
| **Cabinet + Cooler** | Maximum Cooler Height | `cooler.heightMm > cabinet.maxCoolerHeight` |
| **RAM Capacity + GPU** | RAM Bottleneck Alert | `gpu.tier >= "RTX 5070"` and `ram.totalGb < 16GB` |
| **M.2 Slots + Storage** | NVMe Slot Count | `storageCount > mobo.m2Slots` |
| **Motherboard BIOS** | BIOS Update Required | Next-gen CPU on previous gen chipset (e.g., Intel 14th gen on B660) |
| **PCIe Generation** | Bandwidth Degradation Warning | Gen4 GPU on Gen3 slot |

---

## 5. AI Recommendation Algorithm & Voice Intent Parser

1. **User Goal Analysis**:
   - Budget constraints (e.g. ₹60,000, ₹1 Lakh, ₹2 Lakhs+).
   - Primary Purpose (Gaming, Programming, 3D Rendering/Editing, AI ML Dev).
   - Brand lock filters (e.g., "Only AMD CPU", "RTX GPUs Only").
   - Target Game/Software (e.g., GTA 6, Cyberpunk 2077, Premiere Pro, Blender).
2. **Dynamic PC Assembler Heuristics**:
   - Allocates optimal budget percentages:
     - *Gaming*: ~40-45% GPU, ~20% CPU, ~12% Mobo, ~8% RAM, ~8% Storage, ~7% PSU/Cooler.
     - *Workstation/3D*: ~30% CPU, ~35% GPU, ~15% RAM (32GB+), ~10% High-speed NVMe, ~10% PSU.
   - Calculates estimated FPS for AAA games (1080p, 1440p, 4K) based on combined GPU + CPU benchmark scores.
   - Returns complete component breakdown, compatibility score, estimated lifespan, upgrade paths, pros & cons, plus an alternative build option.
3. **Voice & Text Intent Parser**:
   - Voice assistant uses `webkitSpeechRecognition` / native `SpeechRecognition` to process voice commands like "Build me a ₹75,000 gaming PC" or "Can I run Cyberpunk 2077?".
   - Speech synthesis provides voice feedback.

---

## 6. Proposed Changes & Implementation Strategy

### Phase 1: Setup Backend & Hardware Seeder
- Initialize Express server with Prisma ORM & SQLite database.
- Seed database with realistic PC hardware (Intel, AMD, Nvidia RTX 5080/4070, DDR4/DDR5 RAMs, Liquid Coolers, ATX cases, PSUs).
- Implement hardware compatibility & AI recommendation backend APIs (`/api/products`, `/api/builder/compatibility`, `/api/ai/recommend`, `/api/auth`).

### Phase 2: Frontend Core & Dark Glassmorphic Design System
- Setup React + Vite + Tailwind CSS with dark slate backdrop `#090d16`, glassmorphism panels `backdrop-blur-md bg-slate-900/60 border border-slate-800`, glowing neon accents (Nvidia Emerald `#10b981`, Cyber Blue `#38bdf8`, MSI Crimson `#f43f5e`).
- Build shared components: Navbar with search & AI voice button, Footer, Glass Cards, Badges, Modals.

### Phase 3: Main Modules Implementation
1. **Interactive PC Builder**: Step-by-step picker, real-time compatibility banner, live power meter, FPS score.
2. **AI Recommendation System & Smart Advisor**: Form & Voice-driven build generator with gaming benchmark predictions.
3. **AI Voice Assistant**: Interactive floating speech assistant with voice input & speech output.
4. **Products Catalog & Smart Filters**: Multi-faceted filter by budget, purpose, DDR type, GPU series, brands.
5. **Product Comparison**: Interactive side-by-side comparison modal for specs, benchmarks, power, and price.
6. **Cart, Checkout & Order Tracking**: Full workflow with GST calculation, coupon codes, mock payments (UPI/Card/COD), visual status timeline.
7. **RGB & Customization Simulator**: Dynamic interactive canvas to change RGB lighting, fan color schemes, and cabinet style preview.
8. **Admin Dashboard**: Revenue charts, product stock manager, order status manager, user manager.
9. **Authentication & Profile**: Login/Register modal, JWT storage, saved builds, wishlist, order history.

---

## 7. Verification Plan

### Automated Tests & Health Checks
- Verify Express API routes return standard JSON responses and 200 OK statuses.
- Verify Prisma database connection and hardware seeding.
- Verify compatibility rules (e.g. socket mismatch triggers error warning, wattage calculation adds headroom).

### Manual Verification
- Test interactive builder: Pick socket LGA1700 CPU + AM5 mobo -> Confirm real-time warning appears.
- Test AI Voice Assistant: Speak "Build me a ₹75,000 gaming PC" -> Verify AI generates appropriate specs with estimated FPS.
- Test Cart & Checkout: Add custom build to cart -> Apply coupon -> Proceed to Checkout -> Verify Order creation & tracking timeline.
- Test Admin Dashboard: Change product stock/price -> Confirm update reflects in store.
