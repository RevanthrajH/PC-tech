/**
 * Hardware Compatibility & Real-Time Warning Engine
 */
function checkCompatibility(componentsMap) {
  // componentsMap format: { CPU, Motherboard, GPU, RAM, Storage, PSU, Cabinet, Cooling, Monitor, Peripheral }
  const warnings = [];
  const errors = [];

  const cpu = componentsMap.CPU;
  const mobo = componentsMap.Motherboard;
  const gpu = componentsMap.GPU;
  const ram = componentsMap.RAM;
  const storage = componentsMap.Storage;
  const psu = componentsMap.PSU;
  const cabinet = componentsMap.Cabinet;
  const cooler = componentsMap.Cooling;

  // Extract Parsed Specs
  const parseSpecs = (comp) => {
    if (!comp || !comp.specs) return {};
    try {
      return typeof comp.specs === 'string' ? JSON.parse(comp.specs) : comp.specs;
    } catch (e) {
      return {};
    }
  };

  const cpuSpecs = parseSpecs(cpu);
  const moboSpecs = parseSpecs(mobo);
  const gpuSpecs = parseSpecs(gpu);
  const ramSpecs = parseSpecs(ram);
  const psuSpecs = parseSpecs(psu);
  const cabinetSpecs = parseSpecs(cabinet);
  const coolerSpecs = parseSpecs(cooler);

  // 1. CPU Socket vs Motherboard Socket Check
  if (cpu && mobo) {
    if (cpuSpecs.socket && moboSpecs.socket && cpuSpecs.socket !== moboSpecs.socket) {
      errors.push({
        code: "SOCKET_MISMATCH",
        title: "Incompatible CPU Socket & Motherboard",
        message: `Selected CPU socket (${cpuSpecs.socket}) does not match Motherboard socket (${moboSpecs.socket}).`
      });
    }
  }

  // 2. RAM DDR Generation vs Motherboard DDR Support
  if (ram && mobo) {
    if (ramSpecs.ddrType && moboSpecs.ddrType && ramSpecs.ddrType !== moboSpecs.ddrType) {
      errors.push({
        code: "DDR_MISMATCH",
        title: "Incompatible Memory (RAM) Standard",
        message: `Selected RAM uses ${ramSpecs.ddrType}, but Motherboard only supports ${moboSpecs.ddrType}.`
      });
    }
  }

  // 3. Power Supply Wattage Calculator & Headroom Check
  let totalWatts = 50; // Base motherboard/fans/drives overhead
  if (cpuSpecs.tdp) totalWatts += Number(cpuSpecs.tdp);
  if (gpuSpecs.tdp) totalWatts += Number(gpuSpecs.tdp);

  const recommendedPsu = Math.ceil((totalWatts * 1.25) / 50) * 50; // 25% safety headroom rounded to nearest 50W

  if (psu) {
    const psuWatts = Number(psuSpecs.wattage || 0);
    if (psuWatts < totalWatts) {
      errors.push({
        code: "PSU_INSUFFICIENT",
        title: "Power Supply Insufficient",
        message: `Selected PSU (${psuWatts}W) is lower than system peak requirement (${totalWatts}W). Minimum recommended PSU is ${recommendedPsu}W.`
      });
    } else if (psuWatts < recommendedPsu) {
      warnings.push({
        code: "PSU_LOW_HEADROOM",
        title: "Power Supply Headroom Low",
        message: `Your system draws ~${totalWatts}W. Selected PSU (${psuWatts}W) has low headroom. ${recommendedPsu}W recommended for high load & future upgrades.`
      });
    }
  }

  // 4. Cabinet Form Factor vs Motherboard Form Factor
  if (cabinet && mobo) {
    const supported = cabinetSpecs.supportedForms || [];
    if (supported.length > 0 && moboSpecs.formFactor && !supported.includes(moboSpecs.formFactor)) {
      errors.push({
        code: "FORM_FACTOR_MISMATCH",
        title: "Cabinet & Motherboard Size Mismatch",
        message: `Motherboard form factor (${moboSpecs.formFactor}) cannot fit inside cabinet (supports: ${supported.join(", ")}).`
      });
    }
  }

  // 5. GPU Clearance in Cabinet
  if (cabinet && gpu) {
    if (gpuSpecs.lengthMm && cabinetSpecs.maxGpuLength && gpuSpecs.lengthMm > cabinetSpecs.maxGpuLength) {
      errors.push({
        code: "GPU_CLEARANCE_ERROR",
        title: "GPU Clearance Issue",
        message: `GPU length (${gpuSpecs.lengthMm}mm) exceeds Cabinet maximum GPU limit (${cabinetSpecs.maxGpuLength}mm).`
      });
    }
  }

  // 6. CPU Cooler Height in Cabinet
  if (cabinet && cooler) {
    if (coolerSpecs.heightMm && cabinetSpecs.maxCoolerHeight && coolerSpecs.heightMm > cabinetSpecs.maxCoolerHeight) {
      errors.push({
        code: "COOLER_CLEARANCE_ERROR",
        title: "Cooler Clearance Error",
        message: `CPU Cooler height (${coolerSpecs.heightMm}mm) exceeds Cabinet side panel clearance (${cabinetSpecs.maxCoolerHeight}mm).`
      });
    }
  }

  // 7. High End GPU + Low RAM Bottleneck Warning
  if (gpu && ram) {
    const ramGb = Number(ramSpecs.capacityGb || 0);
    const gpuTier = gpuSpecs.tier || "";
    if (gpuTier.includes("5080") || gpuTier.includes("4070") || gpuTier.includes("7900")) {
      if (ramGb > 0 && ramGb < 16) {
        warnings.push({
          code: "RAM_BOTTLENECK",
          title: "Memory Bottleneck Alert",
          message: `Pairing an ultra high-end GPU (${gpu.name}) with only ${ramGb}GB RAM will severely bottleneck modern games & 3D apps. 32GB RAM recommended.`
        });
      }
    }
  }

  // Calculate Overall Compatibility Score
  const isFullyCompatible = errors.length === 0;
  let score = 100;
  score -= errors.length * 35;
  score -= warnings.length * 10;
  if (score < 0) score = 0;

  return {
    isFullyCompatible,
    score,
    totalWatts,
    recommendedPsu,
    errors,
    warnings
  };
}

module.exports = { checkCompatibility };
