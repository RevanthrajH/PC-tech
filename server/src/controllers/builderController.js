const { PrismaClient } = require('@prisma/client');
const { checkCompatibility } = require('../engine/compatibilityEngine');

const prisma = new PrismaClient();

async function evaluateCompatibility(req, res) {
  try {
    const { components } = req.body; // Map of category -> component object or ID
    if (!components) {
      return res.status(400).json({ message: 'Components map required' });
    }

    const result = checkCompatibility(components);
    res.json(result);
  } catch (error) {
    console.error('Compatibility Error:', error);
    res.status(500).json({ message: 'Failed to check compatibility', error: error.message });
  }
}

async function saveCustomBuild(req, res) {
  try {
    const { name, purpose, totalPrice, totalWattage, score, components } = req.body;
    const userId = req.user ? req.user.id : null;

    const build = await prisma.customBuild.create({
      data: {
        userId,
        name: name || 'Custom PC Build',
        purpose: purpose || 'Gaming',
        totalPrice: parseFloat(totalPrice || 0),
        totalWattage: parseInt(totalWattage || 0),
        score: parseInt(score || 100),
        components: typeof components === 'object' ? JSON.stringify(components) : components
      }
    });

    res.status(201).json({ message: 'Build saved successfully', build });
  } catch (error) {
    res.status(500).json({ message: 'Failed to save build', error: error.message });
  }
}

async function getSavedBuilds(req, res) {
  try {
    const userId = req.user.id;
    const builds = await prisma.customBuild.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ builds });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch saved builds' });
  }
}

module.exports = { evaluateCompatibility, saveCustomBuild, getSavedBuilds };
