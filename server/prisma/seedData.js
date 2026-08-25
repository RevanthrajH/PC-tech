const products = [
  // CPUs
  {
    name: "AMD Ryzen 7 7800X3D",
    brand: "AMD",
    category: "CPU",
    price: 36999,
    image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 25,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      socket: "AM5",
      cores: "8 Cores / 16 Threads",
      clockSpeed: "5.0 GHz Max Boost",
      tdp: 120,
      ddrType: "DDR5",
      pciVer: "PCIe 5.0",
      graphics: "AMD Radeon Graphics"
    })
  },
  {
    name: "Intel Core i9-14900K",
    brand: "Intel",
    category: "CPU",
    price: 54999,
    image: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=500&auto=format&fit=crop",
    rating: 4.8,
    stock: 15,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      socket: "LGA1700",
      cores: "24 Cores (8P + 16E)",
      clockSpeed: "6.0 GHz Max Boost",
      tdp: 253,
      ddrType: "DDR5",
      pciVer: "PCIe 5.0",
      graphics: "Intel UHD 770"
    })
  },
  {
    name: "AMD Ryzen 5 7600X",
    brand: "AMD",
    category: "CPU",
    price: 19999,
    image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500&auto=format&fit=crop",
    rating: 4.7,
    stock: 40,
    isFeatured: false,
    isTrending: true,
    specs: JSON.stringify({
      socket: "AM5",
      cores: "6 Cores / 12 Threads",
      clockSpeed: "5.3 GHz Max Boost",
      tdp: 105,
      ddrType: "DDR5",
      pciVer: "PCIe 5.0"
    })
  },
  {
    name: "Intel Core i5-13400F",
    brand: "Intel",
    category: "CPU",
    price: 18499,
    image: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=500&auto=format&fit=crop",
    rating: 4.6,
    stock: 30,
    isFeatured: false,
    isTrending: false,
    specs: JSON.stringify({
      socket: "LGA1700",
      cores: "10 Cores (6P + 4E)",
      clockSpeed: "4.6 GHz Max Boost",
      tdp: 65,
      ddrType: "DDR4",
      pciVer: "PCIe 4.0"
    })
  },

  // GPUs
  {
    name: "NVIDIA GeForce RTX 5080 16GB",
    brand: "NVIDIA",
    category: "GPU",
    price: 119999,
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500&auto=format&fit=crop",
    rating: 5.0,
    stock: 8,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      vram: "16GB GDDR7",
      tdp: 360,
      lengthMm: 310,
      tier: "RTX 5080",
      recommendedPsu: 850,
      cudaCores: "10752",
      boostClock: "2.65 GHz"
    })
  },
  {
    name: "MSI GeForce RTX 4070 Ti Super 16GB Gaming X",
    brand: "NVIDIA",
    category: "GPU",
    price: 78999,
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500&auto=format&fit=crop",
    rating: 4.8,
    stock: 20,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      vram: "16GB GDDR6X",
      tdp: 285,
      lengthMm: 307,
      tier: "RTX 4070 Ti",
      recommendedPsu: 750,
      cudaCores: "8448",
      boostClock: "2.67 GHz"
    })
  },
  {
    name: "ASUS ROG Strix AMD Radeon RX 7900 XTX 24GB",
    brand: "AMD",
    category: "GPU",
    price: 94999,
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 12,
    isFeatured: false,
    isTrending: true,
    specs: JSON.stringify({
      vram: "24GB GDDR6",
      tdp: 355,
      lengthMm: 352,
      tier: "RX 7900 XTX",
      recommendedPsu: 850,
      streamProcessors: "6144",
      boostClock: "2.61 GHz"
    })
  },
  {
    name: "Gigabyte GeForce RTX 4060 Eagle OC 8GB",
    brand: "NVIDIA",
    category: "GPU",
    price: 28999,
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500&auto=format&fit=crop",
    rating: 4.6,
    stock: 50,
    isFeatured: false,
    isTrending: true,
    specs: JSON.stringify({
      vram: "8GB GDDR6",
      tdp: 115,
      lengthMm: 272,
      tier: "RTX 4060",
      recommendedPsu: 550,
      cudaCores: "3072",
      boostClock: "2.50 GHz"
    })
  },

  // Motherboards
  {
    name: "ASUS ROG STRIX X670E-E GAMING WIFI",
    brand: "ASUS",
    category: "Motherboard",
    price: 45999,
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 15,
    isFeatured: true,
    isTrending: false,
    specs: JSON.stringify({
      socket: "AM5",
      formFactor: "ATX",
      ddrType: "DDR5",
      maxRamGb: 192,
      m2Slots: 4,
      wifi: true,
      bluetooth: true,
      pcieSlots: "PCIe 5.0 x16"
    })
  },
  {
    name: "MSI MAG B650 TOMAHAWK WIFI",
    brand: "MSI",
    category: "Motherboard",
    price: 21999,
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop",
    rating: 4.8,
    stock: 35,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      socket: "AM5",
      formFactor: "ATX",
      ddrType: "DDR5",
      maxRamGb: 192,
      m2Slots: 3,
      wifi: true,
      bluetooth: true,
      pcieSlots: "PCIe 4.0 x16"
    })
  },
  {
    name: "Gigabyte Z790 AORUS ELITE AX",
    brand: "Gigabyte",
    category: "Motherboard",
    price: 26999,
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop",
    rating: 4.7,
    stock: 25,
    isFeatured: false,
    isTrending: true,
    specs: JSON.stringify({
      socket: "LGA1700",
      formFactor: "ATX",
      ddrType: "DDR5",
      maxRamGb: 192,
      m2Slots: 4,
      wifi: true,
      bluetooth: true,
      pcieSlots: "PCIe 5.0 x16"
    })
  },
  {
    name: "ASRock B760M PRO RS/D4",
    brand: "ASRock",
    category: "Motherboard",
    price: 12499,
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop",
    rating: 4.5,
    stock: 40,
    isFeatured: false,
    isTrending: false,
    specs: JSON.stringify({
      socket: "LGA1700",
      formFactor: "Micro ATX",
      ddrType: "DDR4",
      maxRamGb: 128,
      m2Slots: 2,
      wifi: false,
      bluetooth: false,
      pcieSlots: "PCIe 4.0 x16"
    })
  },

  // RAM
  {
    name: "G.Skill Trident Z5 RGB 32GB (2x16GB) DDR5 6000MHz",
    brand: "G.Skill",
    category: "RAM",
    price: 12999,
    image: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 60,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      ddrType: "DDR5",
      capacityGb: 32,
      speedMHz: 6000,
      rgb: true,
      latency: "CL30"
    })
  },
  {
    name: "Corsair Vengeance RGB 64GB (2x32GB) DDR5 6000MHz",
    brand: "Corsair",
    category: "RAM",
    price: 22999,
    image: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 25,
    isFeatured: false,
    isTrending: true,
    specs: JSON.stringify({
      ddrType: "DDR5",
      capacityGb: 64,
      speedMHz: 6000,
      rgb: true,
      latency: "CL30"
    })
  },
  {
    name: "Kingston Fury Beast 16GB (2x8GB) DDR4 3200MHz",
    brand: "Kingston",
    category: "RAM",
    price: 3999,
    image: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=500&auto=format&fit=crop",
    rating: 4.7,
    stock: 80,
    isFeatured: false,
    isTrending: false,
    specs: JSON.stringify({
      ddrType: "DDR4",
      capacityGb: 16,
      speedMHz: 3200,
      rgb: false,
      latency: "CL16"
    })
  },

  // Storage
  {
    name: "Samsung 990 PRO 2TB PCIe 4.0 NVMe M.2 SSD",
    brand: "Samsung",
    category: "Storage",
    price: 17999,
    image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 45,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      type: "NVMe SSD",
      capacityGb: 2000,
      readSpeedMBs: 7450,
      writeSpeedMBs: 6900,
      formFactor: "M.2 2280"
    })
  },
  {
    name: "WD Black SN850X 1TB PCIe 4.0 NVMe SSD",
    brand: "WD",
    category: "Storage",
    price: 9499,
    image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500&auto=format&fit=crop",
    rating: 4.8,
    stock: 50,
    isFeatured: false,
    isTrending: true,
    specs: JSON.stringify({
      type: "NVMe SSD",
      capacityGb: 1000,
      readSpeedMBs: 7300,
      writeSpeedMBs: 6300,
      formFactor: "M.2 2280"
    })
  },

  // Power Supplies
  {
    name: "Corsair RM850x 850W 80+ Gold Fully Modular PSU",
    brand: "Corsair",
    category: "PSU",
    price: 11999,
    image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 40,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      wattage: 850,
      efficiency: "80 Plus Gold",
      modularity: "Fully Modular",
      atx30: true
    })
  },
  {
    name: "Cooler Master MWE 650W 80+ Bronze V2",
    brand: "Cooler Master",
    category: "PSU",
    price: 5299,
    image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500&auto=format&fit=crop",
    rating: 4.6,
    stock: 60,
    isFeatured: false,
    isTrending: false,
    specs: JSON.stringify({
      wattage: 650,
      efficiency: "80 Plus Bronze",
      modularity: "Non-Modular",
      atx30: false
    })
  },

  // Cabinets
  {
    name: "NZXT H9 Flow Dual-Chamber Mid-Tower ATX Case",
    brand: "NZXT",
    category: "Cabinet",
    price: 14999,
    image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 20,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      supportedForms: ["ATX", "Micro ATX", "Mini ITX"],
      maxGpuLength: 435,
      maxCoolerHeight: 165,
      rgb: true,
      sidePanel: "Tempered Glass"
    })
  },
  {
    name: "Lian Li O11 Dynamic EVO Black ATX Mid Tower",
    brand: "Lian Li",
    category: "Cabinet",
    price: 15499,
    image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 18,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      supportedForms: ["E-ATX", "ATX", "Micro ATX", "Mini ITX"],
      maxGpuLength: 422,
      maxCoolerHeight: 167,
      rgb: true,
      sidePanel: "Dual Tempered Glass"
    })
  },

  // Cooling
  {
    name: "Arctic Liquid Freezer III 360 ARGB AIO Liquid Cooler",
    brand: "Arctic",
    category: "Cooling",
    price: 10999,
    image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 30,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      type: "AIO Liquid Cooler",
      radiatorSize: "360mm",
      heightMm: 65,
      rgb: true,
      socketSupport: ["AM5", "LGA1700"]
    })
  },
  {
    name: "DeepCool AK620 Dual-Tower CPU Air Cooler",
    brand: "DeepCool",
    category: "Cooling",
    price: 5499,
    image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500&auto=format&fit=crop",
    rating: 4.8,
    stock: 45,
    isFeatured: false,
    isTrending: true,
    specs: JSON.stringify({
      type: "Air Cooler",
      heightMm: 160,
      rgb: false,
      socketSupport: ["AM5", "LGA1700"]
    })
  },

  // Monitors & Peripherals
  {
    name: "LG Ultragear 27-inch 4K UHD OLED 240Hz Gaming Monitor",
    brand: "LG",
    category: "Monitor",
    price: 79999,
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 10,
    isFeatured: true,
    isTrending: true,
    specs: JSON.stringify({
      screenSize: "27 inch",
      resolution: "3840 x 2160 (4K)",
      refreshRate: "240Hz",
      panelType: "OLED",
      responseTime: "0.03ms"
    })
  },
  {
    name: "Razer BlackWidow V4 Pro Mechanical Gaming Keyboard",
    brand: "Razer",
    category: "Peripheral",
    price: 18999,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop",
    rating: 4.8,
    stock: 35,
    isFeatured: false,
    isTrending: true,
    specs: JSON.stringify({
      connectivity: "Wired / Wireless",
      switchType: "Green Clicky Mechanical",
      rgb: true
    })
  },
  {
    name: "Logitech G Pro X Superlight 2 Wireless Gaming Mouse",
    brand: "Logitech",
    category: "Peripheral",
    price: 13999,
    image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&auto=format&fit=crop",
    rating: 4.9,
    stock: 40,
    isFeatured: false,
    isTrending: true,
    specs: JSON.stringify({
      weight: "60g",
      sensor: "HERO 2 32K DPI",
      batteryLife: "95 hours"
    })
  }
];

module.exports = products;
