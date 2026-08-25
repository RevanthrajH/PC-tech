const preBuiltPCs = [
  {
    name: "PC Tech Gaming Pro 1440p",
    category: "GAMING",
    description: "High-FPS competitive & AAA gaming powerhouse engineered for 1440p ultra settings, low latency streaming, and instant clip recording.",
    purpose: "Gaming & Streaming",
    totalPrice: 89999,
    discountPrice: 84999,
    warranty: "3 Years Onsite Replacement Warranty",
    stock: 15,
    status: "ACTIVE",
    images: [
      "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&auto=format&fit=crop"
    ],
    performanceTags: ["1440p Ultra", "165+ FPS", "Ray Tracing", "32GB DDR5", "1TB Gen4 NVMe"],
    recommendedWorkloads: ["AAA Gaming", "Esports Gaming", "Twitch/YouTube Streaming", "Discord Multitasking"],
    recommendedSoftware: ["Valorant", "Cyberpunk 2077", "GTA V", "Fortnite", "Call of Duty", "OBS Studio"],
    isFeatured: true,
    rating: 4.9,
    components: {
      CPU: { name: "AMD Ryzen 7 7800X3D", brand: "AMD", price: 36999, specs: { cores: "8C/16T", clock: "5.0 GHz" } },
      GPU: { name: "NVIDIA GeForce RTX 4070 Super 12GB", brand: "NVIDIA", price: 58999, specs: { vram: "12GB GDDR6X", tdp: 220 } },
      Motherboard: { name: "MSI MAG B650 TOMAHAWK WIFI", brand: "MSI", price: 18999, specs: { socket: "AM5", ddrType: "DDR5" } },
      RAM: { name: "Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz", brand: "Corsair", price: 9499, specs: { capacityGb: 32, ddrType: "DDR5" } },
      Storage: { name: "Samsung 990 Pro 1TB NVMe M.2 SSD", brand: "Samsung", price: 8999, specs: { speed: "7450 MB/s", capacity: "1TB" } },
      PSU: { name: "Corsair RM750e 750W Gold Fully Modular", brand: "Corsair", price: 7999, specs: { wattage: 750, rating: "80+ Gold" } },
      Cabinet: { name: "Lian Li Lancool 216 RGB Mid Tower", brand: "Lian Li", price: 7499, specs: { fans: "2x 160mm ARGB", formFactor: "ATX" } },
      Cooling: { name: "DeepCool AK620 Digital Dual Tower Cooler", brand: "DeepCool", price: 5499, specs: { tdp: 260, heightMm: 162 } }
    }
  },
  {
    name: "PC Tech Apex Predator 4K Extreme",
    category: "PERFORMANCE",
    description: "Ultimate enthusiast workstation equipped for uncompromised 4K 144Hz HDR gaming, full path tracing, and real-time 8K video rendering.",
    purpose: "Gaming & Extreme Workloads",
    totalPrice: 179999,
    discountPrice: 169999,
    warranty: "3 Years PC Tech VIP Concierge Warranty",
    stock: 8,
    status: "ACTIVE",
    images: [
      "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop"
    ],
    performanceTags: ["4K 120FPS+ Max", "Full Path Tracing", "64GB DDR5", "2TB Gen4 SSD", "AIO 360 Liquid"],
    recommendedWorkloads: ["4K Ray Tracing Gaming", "Simulators", "8K Raw Video", "Unreal Engine 5 Dev"],
    recommendedSoftware: ["Cyberpunk 2077", "Black Myth Wukong", "Flight Simulator 2024", "Unreal Engine 5", "DaVinci Resolve Studio"],
    isFeatured: true,
    rating: 5.0,
    components: {
      CPU: { name: "Intel Core i9-14900K 24-Core", brand: "Intel", price: 54999, specs: { cores: "24C/32T", clock: "6.0 GHz" } },
      GPU: { name: "NVIDIA GeForce RTX 4080 Super 16GB", brand: "NVIDIA", price: 98999, specs: { vram: "16GB GDDR6X", tdp: 320 } },
      Motherboard: { name: "ASUS ROG STRIX Z790-F GAMING WIFI II", brand: "ASUS", price: 34999, specs: { socket: "LGA1700", ddrType: "DDR5" } },
      RAM: { name: "G.Skill Trident Z5 RGB 64GB (2x32GB) DDR5 6400MHz", brand: "G.Skill", price: 18999, specs: { capacityGb: 64, ddrType: "DDR5" } },
      Storage: { name: "Kingston KC3000 2TB PCIe 4.0 NVMe M.2", brand: "Kingston", price: 13999, specs: { speed: "7000 MB/s", capacity: "2TB" } },
      PSU: { name: "Corsair RM1000x 1000W 80+ Gold Fully Modular", brand: "Corsair", price: 14999, specs: { wattage: 1000, rating: "80+ Gold" } },
      Cabinet: { name: "NZXT H9 Flow Dual-Chamber Mid-Tower", brand: "NZXT", price: 14499, specs: { fans: "4x 120mm", formFactor: "ATX" } },
      Cooling: { name: "NZXT Kraken 360 RGB Liquid Cooler", brand: "NZXT", price: 18499, specs: { radiator: "360mm", display: "LCD" } }
    }
  },
  {
    name: "PC Tech Engineering CAD Master",
    category: "ENGINEERING",
    description: "Certified hardware precision for engineering simulations, SolidWorks, AutoCAD 3D, FEA/CFD, MATLAB calculations, and multi-threaded compilation.",
    purpose: "Engineering & Study",
    totalPrice: 84999,
    discountPrice: 79999,
    warranty: "3 Years Comprehensive Hardware Warranty",
    stock: 20,
    status: "ACTIVE",
    images: [
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop"
    ],
    performanceTags: ["CAD Certified", "32GB DDR5", "ECC/Precision Ready", "Fast NVMe", "SolidWorks Optimized"],
    recommendedWorkloads: ["AutoCAD 3D", "SolidWorks Modeling", "MATLAB Computations", "ANSYS Simulation", "VS Code Programming"],
    recommendedSoftware: ["AutoCAD", "SolidWorks", "CATIA", "MATLAB", "ANSYS", "Revit", "Fusion 360", "Visual Studio"],
    isFeatured: true,
    rating: 4.8,
    components: {
      CPU: { name: "Intel Core i7-14700K 20-Core", brand: "Intel", price: 38999, specs: { cores: "20C/28T", clock: "5.6 GHz" } },
      GPU: { name: "NVIDIA GeForce RTX 4060 Ti 16GB", brand: "NVIDIA", price: 42999, specs: { vram: "16GB GDDR6", tdp: 165 } },
      Motherboard: { name: "GIGABYTE Z790 AORUS ELITE AX", brand: "GIGABYTE", price: 22999, specs: { socket: "LGA1700", ddrType: "DDR5" } },
      RAM: { name: "Kingston Fury Beast 32GB (2x16GB) DDR5 5600MHz", brand: "Kingston", price: 8499, specs: { capacityGb: 32, ddrType: "DDR5" } },
      Storage: { name: "Crucial T500 1TB Gen4 NVMe SSD", brand: "Crucial", price: 7499, specs: { speed: "7300 MB/s", capacity: "1TB" } },
      PSU: { name: "DeepCool PM750D 750W 80+ Gold", brand: "DeepCool", price: 6299, specs: { wattage: 750, rating: "80+ Gold" } },
      Cabinet: { name: "Ant Esports ICE-511MT Mid Tower", brand: "Ant Esports", price: 4299, specs: { fans: "4x ARGB", formFactor: "ATX" } },
      Cooling: { name: "DeepCool AG620 ARGB Dual Tower Cooler", brand: "DeepCool", price: 3999, specs: { tdp: 260 } }
    }
  },
  {
    name: "PC Tech Creator Studio Pro",
    category: "CREATOR",
    description: "Designed for video editors, 3D animators, motion designers, and VFX artists demanding high GPU VRAM, rapid playback timeline scrubbing, and whisper-quiet operation.",
    purpose: "Production & Creation",
    totalPrice: 149999,
    discountPrice: 139999,
    warranty: "3 Years Studio Pro Care",
    stock: 12,
    status: "ACTIVE",
    images: [
      "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&auto=format&fit=crop"
    ],
    performanceTags: ["4K/8K Editing", "Blender Cycles Fast", "64GB RAM", "2TB High Speed SSD", "NVENC Dual Encoders"],
    recommendedWorkloads: ["Premiere Pro 4K", "DaVinci Resolve Color Grading", "After Effects VFX", "Blender 3D", "Maya/C4D"],
    recommendedSoftware: ["Premiere Pro", "DaVinci Resolve", "After Effects", "Blender", "Photoshop", "Cinema 4D", "3ds Max"],
    isFeatured: true,
    rating: 4.9,
    components: {
      CPU: { name: "AMD Ryzen 9 7900X 12-Core", brand: "AMD", price: 39999, specs: { cores: "12C/24T", clock: "5.4 GHz" } },
      GPU: { name: "NVIDIA GeForce RTX 4070 Ti Super 16GB", brand: "NVIDIA", price: 79999, specs: { vram: "16GB GDDR6X", tdp: 285 } },
      Motherboard: { name: "ASUS ProArt B650-CREATOR", brand: "ASUS", price: 24999, specs: { socket: "AM5", ddrType: "DDR5" } },
      RAM: { name: "Corsair Vengeance 64GB (2x32GB) DDR5 5600MHz", brand: "Corsair", price: 17499, specs: { capacityGb: 64, ddrType: "DDR5" } },
      Storage: { name: "Samsung 990 Pro 2TB NVMe M.2 SSD", brand: "Samsung", price: 16499, specs: { speed: "7450 MB/s", capacity: "2TB" } },
      PSU: { name: "Corsair RM850x 850W 80+ Gold Modular", brand: "Corsair", price: 11499, specs: { wattage: 850, rating: "80+ Gold" } },
      Cabinet: { name: "Fractal Design Pop Silent Mid Tower", brand: "Fractal Design", price: 8499, specs: { soundDampening: true, formFactor: "ATX" } },
      Cooling: { name: "ARCTIC Liquid Freezer III 360", brand: "ARCTIC", price: 10499, specs: { radiator: "360mm" } }
    }
  },
  {
    name: "PC Tech AI & Data Science Workstation",
    category: "DATA_SCIENCE",
    description: "Built for machine learning researchers, LLM fine-tuning, PyTorch, TensorFlow, CUDA neural networks, Docker containerization, and data analytics.",
    purpose: "Data Science & Other",
    totalPrice: 189999,
    discountPrice: 179999,
    warranty: "3 Years Enterprise SLA Warranty",
    stock: 6,
    status: "ACTIVE",
    images: [
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop"
    ],
    performanceTags: ["CUDA Deep Learning", "16GB Tensor VRAM", "64GB DDR5 High Bandwidth", "2TB NVMe Gen4", "Linux / WSL Ready"],
    recommendedWorkloads: ["Local LLM Inference (Ollama/Llama 3)", "PyTorch & TensorFlow", "Jupyter Large Datasets", "Docker & VMs", "Kaggle Pipelines"],
    recommendedSoftware: ["Python", "Jupyter", "PyTorch", "TensorFlow", "Docker", "VS Code", "CUDA Toolkit", "Ollama"],
    isFeatured: true,
    rating: 5.0,
    components: {
      CPU: { name: "AMD Ryzen 9 7950X 16-Core", brand: "AMD", price: 51999, specs: { cores: "16C/32T", clock: "5.7 GHz" } },
      GPU: { name: "NVIDIA GeForce RTX 4080 Super 16GB", brand: "NVIDIA", price: 98999, specs: { vram: "16GB GDDR6X", cudaCores: 10240 } },
      Motherboard: { name: "MSI MEG X670E ACE", brand: "MSI", price: 44999, specs: { socket: "AM5", ddrType: "DDR5" } },
      RAM: { name: "G.Skill Ripjaws S5 64GB (2x32GB) DDR5 6000MHz", brand: "G.Skill", price: 18499, specs: { capacityGb: 64, ddrType: "DDR5" } },
      Storage: { name: "Samsung 990 Pro 2TB PCIe 4.0 NVMe", brand: "Samsung", price: 16499, specs: { speed: "7450 MB/s", capacity: "2TB" } },
      PSU: { name: "Seasonic Focus GX-1000 1000W 80+ Gold", brand: "Seasonic", price: 15499, specs: { wattage: 1000, rating: "80+ Gold" } },
      Cabinet: { name: "Lian Li O11 Dynamic EVO", brand: "Lian Li", price: 13999, specs: { dualChamber: true, formFactor: "E-ATX" } },
      Cooling: { name: "DeepCool LT720 360mm Liquid Cooler", brand: "DeepCool", price: 11999, specs: { radiator: "360mm" } }
    }
  },
  {
    name: "PC Tech Office & Business Executive",
    category: "OFFICE",
    description: "Reliable, ultra-quiet, energy-efficient workstation built for accounting, Excel heavy macros, dual/triple monitor office setups, and Zoom/Teams video conferencing.",
    purpose: "Office & Business",
    totalPrice: 44999,
    discountPrice: 39999,
    warranty: "3 Years Commercial Warranty",
    stock: 30,
    status: "ACTIVE",
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop"
    ],
    performanceTags: ["Multi-Monitor 4K Support", "16GB RAM", "500GB Fast NVMe", "Ultra Silent", "Low Power Draw"],
    recommendedWorkloads: ["Excel Heavy Sheets", "Accounting / Tally", "ERP / Web Apps", "Zoom / Teams HD Meetings", "Web Browsing 40+ Tabs"],
    recommendedSoftware: ["MS Office", "Excel", "Tally Prime", "Google Chrome", "Zoom", "Slack", "QuickBooks"],
    isFeatured: false,
    rating: 4.7,
    components: {
      CPU: { name: "Intel Core i5-13400 10-Core", brand: "Intel", price: 18999, specs: { cores: "10C/16T", graphics: "Intel UHD 730" } },
      GPU: { name: "Intel Integrated UHD 730 Graphics", brand: "Intel", price: 0, specs: { multiMonitor: "Up to 3 Displays" } },
      Motherboard: { name: "ASUS PRIME B760M-A WIFI D4", brand: "ASUS", price: 12999, specs: { socket: "LGA1700", ddrType: "DDR4" } },
      RAM: { name: "Corsair Vengeance LPX 16GB (2x8GB) DDR4 3200MHz", brand: "Corsair", price: 3499, specs: { capacityGb: 16, ddrType: "DDR4" } },
      Storage: { name: "Western Digital Blue SN580 500GB NVMe SSD", brand: "WD", price: 3699, specs: { speed: "4000 MB/s", capacity: "500GB" } },
      PSU: { name: "Corsair CV550 550W 80+ Bronze", brand: "Corsair", price: 3899, specs: { wattage: 550, rating: "80+ Bronze" } },
      Cabinet: { name: "DeepCool Matrexx 40 3FS Mini-Tower", brand: "DeepCool", price: 3499, specs: { formFactor: "Micro-ATX" } },
      Cooling: { name: "Intel Stock Cooler", brand: "Intel", price: 0, specs: { includedWithCpu: true } }
    }
  },
  {
    name: "PC Tech Esports Starter Edition",
    category: "BUDGET",
    description: "Budget-friendly gaming rig delivering solid 1080p 144FPS+ in competitive esports titles like Valorant, CS2, Fortnite, Apex Legends, and GTA V.",
    purpose: "Gaming & Streaming",
    totalPrice: 54999,
    discountPrice: 49999,
    warranty: "3 Years Full Coverage Warranty",
    stock: 25,
    status: "ACTIVE",
    images: [
      "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&auto=format&fit=crop"
    ],
    performanceTags: ["1080p Esports 144FPS+", "Valorant Ready", "16GB RAM", "500GB SSD", "Budget Champion"],
    recommendedWorkloads: ["Esports Competitive Gaming", "GTA V Online", "Casual Video Editing", "School / College Projects"],
    recommendedSoftware: ["Valorant", "CS2", "Fortnite", "GTA V", "Minecraft", "Apex Legends", "Discord"],
    isFeatured: false,
    rating: 4.8,
    components: {
      CPU: { name: "AMD Ryzen 5 5600 6-Core", brand: "AMD", price: 11499, specs: { cores: "6C/12T", clock: "4.4 GHz" } },
      GPU: { name: "AMD Radeon RX 6600 8GB GDDR6", brand: "AMD", price: 19999, specs: { vram: "8GB GDDR6", tdp: 132 } },
      Motherboard: { name: "MSI B550M PRO-VDH WIFI", brand: "MSI", price: 8999, specs: { socket: "AM4", ddrType: "DDR4" } },
      RAM: { name: "G.Skill Ripjaws V 16GB (2x8GB) DDR4 3200MHz", brand: "G.Skill", price: 3499, specs: { capacityGb: 16, ddrType: "DDR4" } },
      Storage: { name: "Kingston NV2 500GB PCIe 4.0 NVMe", brand: "Kingston", price: 3299, specs: { speed: "3500 MB/s", capacity: "500GB" } },
      PSU: { name: "DeepCool PK550D 550W 80+ Bronze", brand: "DeepCool", price: 3699, specs: { wattage: 550, rating: "80+ Bronze" } },
      Cabinet: { name: "Ant Esports Elite 1100 Mid Tower", brand: "Ant Esports", price: 2999, specs: { fans: "3x RGB", formFactor: "ATX" } },
      Cooling: { name: "AMD Wraith Stealth Cooler", brand: "AMD", price: 0, specs: { includedWithCpu: true } }
    }
  }
];

module.exports = preBuiltPCs;
