/**
 * AI Food Analysis Simulator
 * Simulates Computer Vision & Natural Language processing on uploaded food items.
 */

const analyzeFood = (foodData) => {
  const { foodName, category, expiryTime, preparationTime, notes } = foodData;
  
  const now = new Date();
  const expiry = new Date(expiryTime);
  const prep = new Date(preparationTime);
  
  // Calculate remaining hours
  const totalWindowMs = expiry.getTime() - prep.getTime();
  const remainingMs = expiry.getTime() - now.getTime();
  
  const totalHours = Math.max(1, totalWindowMs / (1000 * 60 * 60));
  const remainingHours = Math.max(0, remainingMs / (1000 * 60 * 60));
  
  // 1. Freshness Estimation
  // A percentage estimation that starts high and decays as it nears expiry
  let ratio = remainingHours / totalHours;
  if (ratio > 1) ratio = 1;
  if (ratio < 0) ratio = 0;
  
  // Add some realistic noise (+/- 5%)
  const jitter = (Math.random() - 0.5) * 10;
  let freshnessEstimation = Math.round(ratio * 90 + 10 + jitter);
  freshnessEstimation = Math.max(5, Math.min(100, freshnessEstimation));
  
  // 2. Classification
  let classification = '';
  const cleanName = foodName.toLowerCase().trim();
  
  if (category === 'cooked') {
    classification = `Prepared Hot Meal: ${foodName}`;
  } else if (category === 'raw') {
    classification = `Fresh Agricultural Produce: ${foodName}`;
  } else if (category === 'bakery') {
    classification = `Baked Goods / Pastry: ${foodName}`;
  } else if (category === 'dairy') {
    classification = `Perishable Dairy Product: ${foodName}`;
  } else if (category === 'canned') {
    classification = `Shelf-Stable Canned Food: ${foodName}`;
  } else {
    classification = `General Foodstuff: ${foodName}`;
  }

  // 3. Urgency Prediction
  let urgency = 'low';
  if (remainingHours <= 4) {
    urgency = 'critical';
  } else if (remainingHours <= 12) {
    urgency = 'high';
  } else if (remainingHours <= 24) {
    urgency = 'medium';
  } else {
    urgency = 'low';
  }

  // 4. Priority Score (0-100)
  // Weighted: 60% based on urgency (remaining hours), 30% quantity impact, 10% food category fragility
  let timeScore = 0;
  if (remainingHours <= 2) timeScore = 100;
  else if (remainingHours <= 6) timeScore = 90;
  else if (remainingHours <= 12) timeScore = 75;
  else if (remainingHours <= 24) timeScore = 50;
  else if (remainingHours <= 48) timeScore = 25;
  else timeScore = 10;

  let fragilityScore = 10;
  if (category === 'cooked' || category === 'dairy') fragilityScore = 90;
  else if (category === 'raw' || category === 'bakery') fragilityScore = 60;
  else if (category === 'canned') fragilityScore = 10;

  // Compute final score
  let priorityScore = Math.round((timeScore * 0.6) + (fragilityScore * 0.3) + (Math.min(100, Math.random() * 20 + 10) * 0.1));
  priorityScore = Math.max(10, Math.min(99, priorityScore));

  // 5. Recommendations
  const recommendations = [];
  if (category === 'cooked') {
    recommendations.push('Keep heated or consume within 2 hours of pickup.');
    recommendations.push('Ideal for immediate distribution at homeless shelters and community kitchens.');
  } else if (category === 'dairy') {
    recommendations.push('Transport under refrigeration (below 4°C).');
    recommendations.push('Distribute directly to families or shelters with cold storage.');
  } else if (category === 'raw') {
    recommendations.push('Inspect for spoilage before distribution.');
    recommendations.push('Suitable for food banks and community pantries.');
  } else if (category === 'bakery') {
    recommendations.push('Store in dry, cool place to prevent staleness.');
    recommendations.push('Suitable for drop-in day centers and youth hostels.');
  } else {
    recommendations.push('Check manufacturer expiry labels prior to consumption.');
    recommendations.push('Store in accordance with package instructions.');
  }

  if (urgency === 'critical' || urgency === 'high') {
    recommendations.push('CRITICAL: Prioritize for immediate dispatch and direct matching.');
  }

  return {
    classification,
    freshnessEstimation,
    urgency,
    priorityScore,
    recommendations
  };
};

module.exports = { analyzeFood };
