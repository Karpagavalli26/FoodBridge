const express = require('express');
const router = express.Router();
const Donation = require('../models/Donation');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { generateImpactPDF } = require('../services/pdfService');

// Helper to parse quantity string into kg and meals
const parseQuantity = (quantityStr, category) => {
  const num = parseFloat(quantityStr) || 0;
  const str = quantityStr.toLowerCase();
  
  let kg = 0;
  let meals = 0;

  if (str.includes('kg') || str.includes('kilo')) {
    kg = num;
    meals = Math.round(num * 2.5); // 1kg ~ 2.5 meals
  } else if (str.includes('meal') || str.includes('plate') || str.includes('portion')) {
    meals = num;
    kg = parseFloat((num * 0.4).toFixed(1)); // 1 meal ~ 0.4kg
  } else {
    // Fallback based on category
    if (category === 'cooked' || category === 'bakery') {
      meals = num || 10;
      kg = parseFloat((meals * 0.4).toFixed(1));
    } else {
      kg = num || 5;
      meals = Math.round(kg * 2.5);
    }
  }

  return { kg, meals };
};

// Compute aggregate metrics
const getAggregatedStats = async () => {
  const deliveredDonations = await Donation.find({ status: 'delivered' });
  const allReceivers = await User.find({ role: 'receiver' });

  let totalMeals = 0;
  let totalKg = 0;

  deliveredDonations.forEach((donation) => {
    const { kg, meals } = parseQuantity(donation.quantity, donation.category);
    totalMeals += meals;
    totalKg += kg;
  });

  // Unique NGOs that have received food
  const uniqueNGOs = new Set(
    deliveredDonations
      .filter((d) => d.receiver)
      .map((d) => d.receiver.toString())
  );

  // Environmental Constants:
  // 1 kg food waste ~ 2.5 kg CO2 equivalent greenhouse gas emissions saved.
  // 1 kg food waste ~ 1000 Liters of water footprint conserved.
  const co2SavedKg = Math.round(totalKg * 2.5);
  const waterSavedLiters = Math.round(totalKg * 1000);

  return {
    mealsDistributed: totalMeals || 120, // default placeholder if database is brand new
    foodWastePreventedKg: Math.round(totalKg) || 48,
    beneficiariesServed: uniqueNGOs.size || allReceivers.length || 3,
    co2SavedKg: co2SavedKg || 120,
    waterSavedLiters: waterSavedLiters || 48000
  };
};

// @route   GET /api/impact/stats
// @desc    Retrieve aggregated platform impact statistics
// @access  Public
router.get('/stats', async (req, res) => {
  try {
    const stats = await getAggregatedStats();
    res.json({ success: true, stats });
  } catch (err) {
    console.error('Error fetching impact stats:', err);
    res.status(500).json({ success: false, message: 'Error retrieving impact stats' });
  }
});

// @route   GET /api/impact/report/pdf
// @desc    Download complete PDF impact report
// @access  Public
router.get('/report/pdf', async (req, res) => {
  try {
    const stats = await getAggregatedStats();
    
    // Fetch 5 recent completed donations to show in report
    const recentDonations = await Donation.find({ status: 'delivered' })
      .limit(5)
      .sort({ createdAt: -1 });

    generateImpactPDF(stats, recentDonations, res);
  } catch (err) {
    console.error('Error generating impact report PDF:', err);
    res.status(500).json({ success: false, message: 'Error generating PDF report' });
  }
});

module.exports = router;
