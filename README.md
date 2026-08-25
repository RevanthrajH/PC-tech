# 🚀 PC Builder AI - Production-Ready Hardware Marketplace & AI Assembly Engine

PC Builder AI is an advanced, production-ready full-stack desktop and web application designed for PC enthusiasts, gamers, 3D artists, and AI developers. It features a premium Apple + Nvidia + MSI + Steam inspired glassmorphism dark aesthetic, an intelligent 10-rule hardware compatibility validator, a speech-to-text AI Voice Assistant, a budget-driven recommendation engine, live power calculations, side-by-side component comparison, an interactive RGB visualizer studio, order tracking, and an admin dashboard.

---

## 🌟 Key Features

1. **AI Recommendation System & Smart Advisor**:
   - Synthesizes optimal custom PC builds based on Budget (₹20k - ₹3L+), Purpose (Gaming, 3D Rendering, AI ML Dev, Programming), and Brand Locks (AMD, Intel, RTX, RX).
   - Predicts real-time AAA Game FPS (1080p, 1440p, 4K) for titles like *GTA 6*, *Cyberpunk 2077*, and *Valorant*.

2. **Intelligent Hardware Compatibility Checker**:
   - **Socket Verification**: Real-time alerts for CPU socket vs Motherboard mismatches (e.g., LGA1700 vs AM5).
   - **RAM Generation Matching**: DDR4 vs DDR5 standard validation.
   - **Power Wattage Calculator**: Calculates exact peak system wattage and recommends PSUs with 20%+ safety headroom.
   - **Clearance Verification**: Cabinet GPU length and CPU cooler height limits.

3. **AI Voice Assistant**:
   - Powered by Web Speech API (`SpeechRecognition` & `SpeechSynthesis`).
   - Accepts voice input like *"Build me a ₹75,000 gaming PC"* and responds verbally with instant build specs.

4. **Interactive PC Builder**:
   - Step-by-step 10-slot assembler (CPU, Mobo, GPU, RAM, Storage, PSU, Cabinet, Cooler, Monitor, Peripherals).
   - Live socket error banner, wattage meter, and total cost accumulator.

5. **RGB Studio Simulator**:
   - Interactive SVG canvas allowing users to customize fan RGB LED color profiles, fan speed (2400 RPM silent/performance), and chassis glass tinting.

6. **E-Commerce Suite**:
   - Cart drawer with GST (18%) and coupon handling (`PCBUILD5`, `NVIDIA10`).
   - Express Checkout supporting UPI, Credit/Debit Card, NetBanking, and COD.
   - Order Tracking timeline (Placed -> Packed -> Shipped -> Out for Delivery -> Delivered).

7. **Admin Dashboard**:
   - Revenue analytics, recent orders table, inventory counts, and order status updates.

---

## 🛠️ Technology Stack

- **Frontend**: Vite + React 18, Tailwind CSS v3, Framer Motion, Lucide Icons, Web Speech API, Canvas.
- **Backend**: Node.js, Express.js, Prisma ORM, SQLite database (seamlessly upgradeable to PostgreSQL via Prisma schema).
- **Authentication**: JWT, bcryptjs password hashing.

---

## 🚦 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- npm / npx

### 2. Backend Setup
```bash
cd server
npm install
npx prisma db push
npm run prisma:seed
npm start
```
*Backend runs at http://localhost:5000*

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
*Frontend runs at http://localhost:3000*

### 4. Admin Credentials
- **Email**: `admin@pcbuilder.ai`
- **Password**: `Admin@123`
