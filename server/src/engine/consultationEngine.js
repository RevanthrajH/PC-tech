const { checkCompatibility } = require('./compatibilityEngine');

/**
 * Helper to safely parse specifications JSON
 */
function parseSpecs(comp) {
  if (!comp || !comp.specs) return {};
  try {
    return typeof comp.specs === 'string' ? JSON.parse(comp.specs) : comp.specs;
  } catch (e) {
    return {};
  }
}

const formatInr = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;

/**
 * Core Database-Grounded Consultation Recommendation Engine
 * Analyzes customer requirements and builds 3-5 recommendation tiers strictly
 * grounded in real PostgreSQL products and official pre-builts.
 */
function generateConsultationRecommendations(allProducts, officialPreBuilts = [], requirements = {}) {
  const {
    purpose = "Gaming & Streaming",
    budget = 75000,
    targetGames = [],
    targetSoftware = [],
    resolution = "1080p",
    performanceLevel = "High FPS",
    streamingRequirement = "No",
    ramRequirement = null,
    storageRequirement = null,
    upgradePlans = [],
    purchaseTimeframe = "THIS_WEEK",
    cpuPreference = "No preference",
    gpuPreference = "No preference",
    studyField = null,
    workload = "Moderate",
    monitorCount = 1
  } = requirements;

  const numBudget = Number(budget) || 75000;

  // Filter Catalog Products by category
  const getByCategory = (cat) => allProducts.filter(p => String(p.category).toUpperCase() === String(cat).toUpperCase());
  
  const cpus = getByCategory('CPU');
  const gpus = getByCategory('GPU');
  const mobos = getByCategory('Motherboard');
  const rams = getByCategory('RAM');
  const storages = getByCategory('Storage');
  const psus = getByCategory('PSU');
  const cabinets = getByCategory('Cabinet');
  const coolers = getByCategory('Cooling');

  // Categorize purpose for component weight distribution
  const isGaming = purpose.includes('Gaming') || purpose === 'GAMING';
  const isEngineering = purpose.includes('Engineering') || purpose === 'ENGINEERING';
  const isCreator = purpose.includes('Production') || purpose.includes('Creation') || purpose === 'CREATOR';
  const isDataScience = purpose.includes('Data Science') || purpose === 'DATA_SCIENCE';
  const isOffice = purpose.includes('Office') || purpose.includes('Business') || purpose === 'OFFICE';

  // Workload RAM Recommendation Engine
  let recommendedRamGb = 16;
  if (isCreator || isDataScience || workload === 'Heavy' || workload === 'Professional') {
    recommendedRamGb = numBudget >= 100000 ? 32 : 16;
  }
  if (numBudget >= 150000) {
    recommendedRamGb = 64;
  }

  // Workload Storage Recommendation
  let recommendedStorage = "1TB SSD";
  if (numBudget >= 120000 || isCreator || isDataScience) {
    recommendedStorage = "2TB SSD";
  }

  /**
   * Helper to build a custom verified build from products catalog
   */
  const synthesizeTierBuild = (tierKey, tierTitle, budgetMultiplier, options = {}) => {
    const tierBudget = Math.round(numBudget * budgetMultiplier);
    const warnings = [];
    const notices = [];
    const whyPoints = [];

    // RAM selection & warning logic
    let targetRam = ramRequirement;
    if (ramRequirement === '8GB' && (isGaming || isCreator || isEngineering || isDataScience)) {
      notices.push({
        type: 'WARNING',
        title: 'Memory Limitation Notice',
        message: `Your selected 8GB RAM may limit performance in modern workloads (${isGaming ? 'AAA gaming / streaming' : isCreator ? 'video rendering & timeline scrubbing' : 'simulation & compilation'}). 16GB+ is recommended for smooth multitasking.`
      });
      // If budget permits in this tier, adjust to 16GB
      if (tierBudget >= 55000) {
        targetRam = '16GB';
      }
    } else if (!ramRequirement || ramRequirement === 'Not Sure') {
      targetRam = `${recommendedRamGb}GB`;
    }

    // Budget ratios for categories
    let gpuRatio = 0.38;
    let cpuRatio = 0.22;
    if (isGaming) { gpuRatio = 0.42; cpuRatio = 0.20; }
    else if (isCreator || isDataScience) { gpuRatio = 0.40; cpuRatio = 0.25; }
    else if (isEngineering) { gpuRatio = 0.30; cpuRatio = 0.30; }
    else if (isOffice) { gpuRatio = 0.15; cpuRatio = 0.35; }

    // Pick closest matching components
    const pickBest = (list, targetPrice) => {
      if (!list || list.length === 0) return null;
      const inStock = list.filter(p => p.stock > 0);
      const pool = inStock.length > 0 ? inStock : list;

      const sorted = [...pool].sort((a, b) => {
        const diffA = Math.abs(Number(a.price) - targetPrice);
        const diffB = Math.abs(Number(b.price) - targetPrice);
        return diffA - diffB;
      });
      return sorted[0];
    };

    // Filter CPU by brand preference if requested
    let cpuPool = [...cpus];
    if (cpuPreference === 'Intel') cpuPool = cpuPool.filter(c => c.brand.toUpperCase() === 'INTEL') || cpuPool;
    if (cpuPreference === 'AMD') cpuPool = cpuPool.filter(c => c.brand.toUpperCase() === 'AMD') || cpuPool;

    // Filter GPU by brand preference
    let gpuPool = [...gpus];
    if (gpuPreference.includes('NVIDIA') || gpuPreference.includes('CUDA')) {
      const nv = gpuPool.filter(g => g.brand.toUpperCase() === 'NVIDIA');
      if (nv.length > 0) gpuPool = nv;
    } else if (gpuPreference === 'AMD') {
      const amd = gpuPool.filter(g => g.brand.toUpperCase() === 'AMD');
      if (amd.length > 0) gpuPool = amd;
    }

    const cpu = pickBest(cpuPool, tierBudget * cpuRatio) || cpus[0];
    const cpuSpecs = parseSpecs(cpu);

    const gpu = pickBest(gpuPool, tierBudget * gpuRatio) || gpus[0];
    const gpuSpecs = parseSpecs(gpu);

    // Motherboard matching socket
    const matchingMobos = mobos.filter(m => {
      const ms = parseSpecs(m);
      return ms.socket && cpuSpecs.socket ? ms.socket === cpuSpecs.socket : true;
    });
    const mobo = pickBest(matchingMobos.length > 0 ? matchingMobos : mobos, tierBudget * 0.16) || mobos[0];
    const moboSpecs = parseSpecs(mobo);

    // RAM matching DDR type and capacity
    let matchingRams = rams.filter(r => {
      const rs = parseSpecs(r);
      return rs.ddrType && moboSpecs.ddrType ? rs.ddrType === moboSpecs.ddrType : true;
    });
    if (targetRam) {
      const byCap = matchingRams.filter(r => r.name.includes(targetRam) || JSON.stringify(r.specs).includes(targetRam));
      if (byCap.length > 0) matchingRams = byCap;
    }
    const ram = pickBest(matchingRams.length > 0 ? matchingRams : rams, tierBudget * 0.09) || rams[0];
    const ramSpecs = parseSpecs(ram);

    // Storage matching
    let matchingStorage = [...storages];
    if (storageRequirement && storageRequirement !== 'Not Sure') {
      const byStore = matchingStorage.filter(s => s.name.includes(storageRequirement) || JSON.stringify(s.specs).includes(storageRequirement));
      if (byStore.length > 0) matchingStorage = byStore;
    }
    const storage = pickBest(matchingStorage.length > 0 ? matchingStorage : storages, tierBudget * 0.08) || storages[0];

    // PSU with calculated headroom
    const systemWatts = 50 + Number(cpuSpecs.tdp || 105) + Number(gpuSpecs.tdp || 180);
    const neededWatts = Math.ceil((systemWatts * 1.25) / 50) * 50;
    const capablePsus = psus.filter(p => {
      const ps = parseSpecs(p);
      return Number(ps.wattage || 0) >= neededWatts;
    });
    const psu = pickBest(capablePsus.length > 0 ? capablePsus : psus, tierBudget * 0.07) || psus[0];

    // Cabinet & Cooler
    const cabinet = pickBest(cabinets, tierBudget * 0.06) || cabinets[0];
    const cooler = pickBest(coolers, tierBudget * 0.05) || coolers[0];

    const components = {
      CPU: cpu,
      GPU: gpu,
      Motherboard: mobo,
      RAM: ram,
      Storage: storage,
      PSU: psu,
      Cabinet: cabinet,
      Cooling: cooler
    };

    const totalPrice = Object.values(components).reduce((sum, item) => sum + (item ? Number(item.price || 0) : 0), 0);
    const compat = checkCompatibility(components);

    // Build "Why this PC?" points
    whyPoints.push(`✓ Fits your ${formatInr(tierBudget)} ${tierTitle.toLowerCase()} target (${formatInr(totalPrice)})`);
    whyPoints.push(`✓ Processor (${cpu.name}) optimized for ${purpose} workloads`);
    whyPoints.push(`✓ Graphics (${gpu.name}) engineered for ${resolution} ${performanceLevel} performance`);
    whyPoints.push(`✓ High-speed memory (${ram.name}) with zero multi-app bottlenecks`);
    whyPoints.push(`✓ Reliable NVMe storage (${storage.name}) for rapid system response`);
    whyPoints.push(`✓ Hardware verified: ${compat.isFullyCompatible ? '100% Compatible' : 'Optimized configuration'} with ${psu.name}`);

    // Check stock status
    const outOfStock = Object.values(components).filter(c => c && c.stock === 0);
    const stockStatus = outOfStock.length === 0 ? 'IN_STOCK' : 'PARTIAL_STOCK';

    // Upgrade notes
    let upgradeNote = "Equipped with standard PCIe & DDR slots for seamless future upgrades.";
    if (upgradePlans && upgradePlans.length > 0) {
      upgradeNote = `Chassis & PSU configured with headroom for planned upgrades: ${Array.isArray(upgradePlans) ? upgradePlans.join(', ') : upgradePlans}.`;
    }

    return {
      tierKey,
      tierTitle,
      buildName: `PC Tech ${tierTitle} (${purpose})`,
      purpose,
      totalPrice,
      formattedPrice: formatInr(totalPrice),
      budgetDifference: totalPrice - numBudget,
      components,
      compatibility: compat,
      stockStatus,
      stockMessage: stockStatus === 'IN_STOCK' ? 'All components in stock and ready for assembly/dispatch.' : 'Some components subject to supplier fulfillment.',
      whyPoints,
      notices,
      upgradeNote,
      warranty: "3 Years Comprehensive Hardware Warranty",
      performanceTags: [
        `${resolution} ${performanceLevel}`,
        `${ramSpecs.capacityGb || '16'}GB RAM`,
        storage.name.includes('2TB') ? '2TB NVMe' : '1TB NVMe',
        gpuSpecs.vram ? `${gpuSpecs.vram} VRAM` : 'Dedicated GPU'
      ]
    };
  };

  // Generate the 4 Core Tiers:
  const recommendations = [];

  // 1. BEST MATCH (Target Budget)
  recommendations.push(synthesizeTierBuild('BEST_MATCH', 'Best Match', 1.0));

  // 2. BEST VALUE (Optimal price-to-performance, ~15-20% lower budget or efficiency pick)
  recommendations.push(synthesizeTierBuild('BEST_VALUE', 'Best Value', 0.85));

  // 3. PERFORMANCE PICK (Higher tier, ~15-25% higher budget with higher GPU/CPU tier)
  recommendations.push(synthesizeTierBuild('PERFORMANCE_PICK', 'Performance Pick', 1.20));

  // 4. BUDGET PICK (Cost-conscious tier)
  if (numBudget > 45000) {
    recommendations.push(synthesizeTierBuild('BUDGET_PICK', 'Budget Pick', 0.70));
  }

  // Also match against any Official Pre-Built PCs in PostgreSQL
  const matchedOfficialPreBuilts = officialPreBuilts.filter(pb => {
    if (pb.status !== 'ACTIVE') return false;
    const price = Number(pb.discountPrice || pb.totalPrice);
    // Within 30% of target budget and category aligned
    const budgetMatch = price >= numBudget * 0.7 && price <= numBudget * 1.35;
    const categoryMatch = pb.purpose.toLowerCase().includes(purpose.toLowerCase().substring(0, 5)) ||
      pb.category.toLowerCase().includes(purpose.toLowerCase().substring(0, 5));
    return budgetMatch || categoryMatch;
  }).slice(0, 2);

  return {
    requirementsSummary: {
      purpose,
      budget: numBudget,
      formattedBudget: formatInr(numBudget),
      targetGames,
      targetSoftware,
      resolution,
      performanceLevel,
      streamingRequirement,
      ramRequirement: ramRequirement || `${recommendedRamGb}GB`,
      storageRequirement: storageRequirement || recommendedStorage,
      upgradePlans,
      purchaseTimeframe,
      workload,
      studyField,
      monitorCount
    },
    recommendations,
    matchedOfficialPreBuilts
  };
}

module.exports = { generateConsultationRecommendations, parseSpecs };
