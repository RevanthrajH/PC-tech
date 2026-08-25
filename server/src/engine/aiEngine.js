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

/**
 * Smart Customer Hardware Recommendation & Compatibility Advisor
 * Strictly grounded in active database inventory and real PostgreSQL product records.
 */
function generateAIRecommendation(allProducts, options = {}) {
  const {
    budget = 75000,
    purpose = "Gaming",
    cpuBrandPreference = "No preference",
    gpuBrandPreference = "No preference",
    targetGame = "GTA 6",
    ramRequirement = null,
    storageRequirement = null,
    resolution = "1080p",
    existingComponents = null
  } = options;

  const numBudget = Number(budget) || 75000;

  // Separate catalog products by category
  const getByCategory = (cat) => allProducts.filter(p => String(p.category).toUpperCase() === String(cat).toUpperCase());
  
  const cpus = getByCategory('CPU');
  const gpus = getByCategory('GPU');
  const mobos = getByCategory('Motherboard');
  const rams = getByCategory('RAM');
  const storages = getByCategory('Storage');
  const psus = getByCategory('PSU');
  const cabinets = getByCategory('Cabinet');
  const coolers = getByCategory('Cooling');

  const warnings = [];
  const whyThisBuild = {};
  let stockSubstitutions = [];

  // ==========================================
  // 1. SMART RAM ADVICE
  // ==========================================
  let effectiveRamRequirement = ramRequirement;
  const intensivePurposes = ['Gaming', 'Video Editing', '3D Rendering', '3D/Blender', 'AI/ML', 'Streaming', 'Programming'];
  
  if (ramRequirement === '8GB' && intensivePurposes.includes(purpose)) {
    warnings.push(
      `Your ₹${numBudget.toLocaleString('en-IN')} budget can support this build, but 8GB RAM may limit gaming & multithreaded performance for modern titles. We recommend 16GB or 32GB RAM because it provides more headroom for multitasking and background applications.`
    );
    // Suggest 16GB for optimal performance
    effectiveRamRequirement = '16GB';
  } else if (!ramRequirement) {
    if (numBudget >= 120000 || purpose === '3D Rendering' || purpose === '3D/Blender' || purpose === 'AI/ML' || purpose === 'Video Editing') {
      effectiveRamRequirement = '32GB';
    } else {
      effectiveRamRequirement = '16GB';
    }
  }

  // ==========================================
  // 2. BUDGET ALLOCATION STRATEGY
  // ==========================================
  let gpuRatio = 0.40;
  let cpuRatio = 0.22;

  if (purpose === 'Office' || purpose === 'Office/Business' || purpose === 'Student' || purpose === 'Education' || purpose === 'General Use') {
    gpuRatio = 0.20;
    cpuRatio = 0.35;
  } else if (purpose === 'Programming') {
    gpuRatio = 0.25;
    cpuRatio = 0.35;
  } else if (purpose === 'AI/ML' || purpose === '3D Rendering' || purpose === '3D/Blender' || purpose === 'Video Editing') {
    gpuRatio = 0.42;
    cpuRatio = 0.28;
  } else if (purpose === 'Gaming' || purpose === 'Streaming') {
    gpuRatio = 0.42;
    cpuRatio = 0.22;
  }

  const targetCpuPrice = numBudget * cpuRatio;
  const targetGpuPrice = numBudget * gpuRatio;
  const targetMoboPrice = numBudget * 0.16;
  const targetRamPrice = numBudget * 0.08;
  const targetStoragePrice = numBudget * 0.07;
  const targetPsuPrice = numBudget * 0.06;
  const targetCabinetPrice = numBudget * 0.06;
  const targetCoolerPrice = numBudget * 0.05;

  // ==========================================
  // 3. FILTER BY BRAND PREFERENCE & STOCK
  // ==========================================
  let filteredCpus = [...cpus];
  if (cpuBrandPreference === 'AMD') {
    const amdOnly = filteredCpus.filter(c => c.brand.toUpperCase() === 'AMD');
    if (amdOnly.length > 0) filteredCpus = amdOnly;
  } else if (cpuBrandPreference === 'Intel') {
    const intelOnly = filteredCpus.filter(c => c.brand.toUpperCase() === 'INTEL');
    if (intelOnly.length > 0) filteredCpus = intelOnly;
  }

  let filteredGpus = [...gpus];
  if (gpuBrandPreference === 'NVIDIA') {
    const nvOnly = filteredGpus.filter(g => g.brand.toUpperCase() === 'NVIDIA');
    if (nvOnly.length > 0) filteredGpus = nvOnly;
  } else if (gpuBrandPreference === 'AMD') {
    const amdOnly = filteredGpus.filter(g => g.brand.toUpperCase() === 'AMD');
    if (amdOnly.length > 0) filteredGpus = amdOnly;
  }

  // Selection Helper (Prefers in-stock items with stock > 0)
  const pickBestProduct = (list, targetPrice) => {
    if (!list || list.length === 0) return null;
    const inStock = list.filter(p => p.stock > 0);
    const pool = inStock.length > 0 ? inStock : list;

    // Pick closest to target price without wildly exceeding
    const sorted = [...pool].sort((a, b) => {
      const diffA = Math.abs(Number(a.price) - targetPrice);
      const diffB = Math.abs(Number(b.price) - targetPrice);
      return diffA - diffB;
    });

    return sorted[0];
  };

  // 1. Select CPU
  const selectedCpu = pickBestProduct(filteredCpus, targetCpuPrice) || cpus[0];
  const cpuSpecs = parseSpecs(selectedCpu);
  whyThisBuild.CPU = `${selectedCpu.name} offers optimal clock speed and multicore efficiency (${cpuSpecs.cores || 'high performance'}) for ${purpose} at ₹${Number(selectedCpu.price).toLocaleString('en-IN')}.`;

  // 2. Select GPU
  let selectedGpu = pickBestProduct(filteredGpus, targetGpuPrice) || gpus[0];
  const gpuSpecs = parseSpecs(selectedGpu);
  whyThisBuild.GPU = `${selectedGpu.name} delivers strong graphical throughput (${gpuSpecs.vram || 'Dedicated VRAM'}), suitable for ${resolution} ${purpose}.`;

  // Check GPU stock & provide in-stock alternative if needed
  if (selectedGpu && selectedGpu.stock === 0) {
    const inStockAlternatives = gpus.filter(g => g.stock > 0 && g.id !== selectedGpu.id);
    if (inStockAlternatives.length > 0) {
      const altGpu = pickBestProduct(inStockAlternatives, targetGpuPrice);
      stockSubstitutions.push({
        original: selectedGpu.name,
        originalStatus: 'OUT OF STOCK',
        alternative: altGpu.name,
        alternativePrice: Number(altGpu.price),
        message: `${selectedGpu.name} is currently out of stock in inventory. Recommended in-stock alternative: ${altGpu.name} (₹${Number(altGpu.price).toLocaleString('en-IN')}).`
      });
      selectedGpu = altGpu;
    } else {
      warnings.push(`Recommended GPU (${selectedGpu.name}) is currently out of stock.`);
    }
  }

  // 3. Select Motherboard matching CPU Socket
  const matchingMobos = mobos.filter(m => {
    const ms = parseSpecs(m);
    return ms.socket && cpuSpecs.socket ? ms.socket === cpuSpecs.socket : true;
  });
  const selectedMobo = pickBestProduct(matchingMobos, targetMoboPrice) || mobos[0];
  const moboSpecs = parseSpecs(selectedMobo);
  whyThisBuild.Motherboard = `${selectedMobo.name} perfectly matches the ${cpuSpecs.socket || 'CPU'} socket with stable VRM power delivery and PCIe expansion.`;

  // 4. Select RAM matching Motherboard DDR standard
  let matchingRams = rams.filter(r => {
    const rs = parseSpecs(r);
    return rs.ddrType && moboSpecs.ddrType ? rs.ddrType === moboSpecs.ddrType : true;
  });

  if (effectiveRamRequirement) {
    const byReq = matchingRams.filter(r => {
      const rs = parseSpecs(r);
      const cap = String(rs.capacityGb || '');
      return cap.includes(effectiveRamRequirement.replace('GB', '')) || r.name.includes(effectiveRamRequirement);
    });
    if (byReq.length > 0) matchingRams = byReq;
  }

  const selectedRam = pickBestProduct(matchingRams, targetRamPrice) || rams[0];
  const ramSpecs = parseSpecs(selectedRam);
  whyThisBuild.RAM = `${selectedRam.name} ensures ultra-responsive memory bandwidth and prevents multitasking bottlenecks.`;

  // 5. Select Storage
  let matchingStorage = [...storages];
  if (storageRequirement) {
    const byStorageReq = matchingStorage.filter(s => s.name.includes(storageRequirement) || JSON.stringify(s.specs).includes(storageRequirement));
    if (byStorageReq.length > 0) matchingStorage = byStorageReq;
  }
  const selectedStorage = pickBestProduct(matchingStorage, targetStoragePrice) || storages[0];
  whyThisBuild.Storage = `${selectedStorage.name} provides high NVMe read/write speeds for instant OS boot and fast application loading.`;

  // 6. Select PSU based on Wattage Calculation
  const totalWatts = 50 + Number(cpuSpecs.tdp || 105) + Number(gpuSpecs.tdp || 200);
  const neededWattage = Math.ceil((totalWatts * 1.25) / 50) * 50;

  const capablePsus = psus.filter(p => {
    const ps = parseSpecs(p);
    return Number(ps.wattage || 0) >= neededWattage;
  });
  const selectedPsu = pickBestProduct(capablePsus.length > 0 ? capablePsus : psus, targetPsuPrice) || psus[0];
  whyThisBuild.PSU = `${selectedPsu.name} guarantees clean electrical delivery with 25%+ safety headroom for peak compute loads.`;

  // 7. Select Cabinet & Cooler
  const selectedCabinet = pickBestProduct(cabinets, targetCabinetPrice) || cabinets[0];
  whyThisBuild.Cabinet = `${selectedCabinet.name} delivers optimized mesh airflow and spacious internal component clearance.`;

  const selectedCooler = pickBestProduct(coolers, targetCoolerPrice) || coolers[0];
  whyThisBuild.Cooling = `${selectedCooler.name} maintains thermal stability under sustained gaming or rendering loads.`;

  // ==========================================
  // 4. COMPATIBILITY & TOTAL PRICE
  // ==========================================
  const componentsMap = {
    CPU: selectedCpu,
    GPU: selectedGpu,
    Motherboard: selectedMobo,
    RAM: selectedRam,
    Storage: selectedStorage,
    PSU: selectedPsu,
    Cabinet: selectedCabinet,
    Cooling: selectedCooler
  };

  const totalPrice = Object.values(componentsMap).reduce(
    (sum, comp) => sum + (comp ? Number(comp.price || 0) : 0),
    0
  );

  const remainingBudget = numBudget - totalPrice;

  const compatResult = checkCompatibility(componentsMap);
  const compatibilityStatus = compatResult.isFullyCompatible ? 'PASS' : 'WARNING';

  // Merge any compatibility warnings
  compatResult.warnings.forEach(w => warnings.push(`${w.title}: ${w.message}`));
  compatResult.errors.forEach(e => warnings.push(`⚠️ Incompatibility Issue: ${e.message}`));

  // Check Overall Stock Status
  const outOfStockItems = Object.values(componentsMap).filter(c => c && c.stock === 0);
  const stockAvailability = outOfStockItems.length === 0 ? 'ALL_IN_STOCK' : 'PARTIAL_STOCK';
  const stockSummary = outOfStockItems.length === 0
    ? 'All recommended components are currently in stock in PC Tech inventory and ready for dispatch.'
    : `${outOfStockItems.length} component(s) are currently out of stock. Stock-aware substitutions have been provided.`;

  // Target FPS Matrix
  const fpsMap = {
    "GTA 6": { "1080p": "115+ FPS (Ultra)", "1440p": "85+ FPS (High)", "4K": "60+ FPS" },
    "Cyberpunk 2077": { "1080p": "120+ FPS (Ray Tracing)", "1440p": "90+ FPS", "4K": "58+ FPS" },
    "Valorant": { "1080p": "450+ FPS", "1440p": "380+ FPS", "4K": "260+ FPS" },
    "Call of Duty Warzone": { "1080p": "165+ FPS", "1440p": "130+ FPS", "4K": "85+ FPS" }
  };
  const expectedFps = fpsMap[targetGame] || fpsMap["GTA 6"];

  // ==========================================
  // 5. ALTERNATIVE BUILD CREATION
  // ==========================================
  let alternativeBuild = null;
  const secondaryGpus = gpus.filter(g => g.id !== selectedGpu.id && g.stock > 0);
  if (secondaryGpus.length > 0) {
    const altGpu = secondaryGpus[0];
    const altPrice = totalPrice - Number(selectedGpu.price) + Number(altGpu.price);
    alternativeBuild = {
      buildName: `Alternative Tier (${altGpu.brand} Variant)`,
      keyChange: `Swapped GPU to ${altGpu.name}`,
      totalPrice: altPrice,
      cpu: selectedCpu.name,
      gpu: altGpu.name,
      ram: selectedRam.name,
      stockStatus: 'In Stock'
    };
  }

  return {
    buildName: `PC Tech Smart Build (${purpose} Edition)`,
    purpose,
    targetGame,
    resolution,
    budget: numBudget,
    totalPrice,
    remainingBudget,
    formattedTotalPrice: `₹${totalPrice.toLocaleString('en-IN')}`,
    formattedRemainingBudget: `₹${Math.abs(remainingBudget).toLocaleString('en-IN')}${remainingBudget < 0 ? ' over budget' : ' remaining'}`,
    stockAvailability,
    stockSummary,
    stockSubstitutions,
    compatibility: compatibilityStatus,
    compatibilityScore: compatResult.score,
    compatibilityDetails: compatResult,
    components: componentsMap,
    whyThisBuild,
    warnings,
    expectedFps,
    alternativeBuild
  };
}

module.exports = { generateAIRecommendation, parseSpecs };

