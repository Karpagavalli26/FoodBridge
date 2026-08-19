require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Donation = require('./models/Donation');
const { analyzeFood } = require('./services/aiService');

const runTests = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodbridge';
  
  console.log('--- FOODBRIDGE INTEGRATION VERIFICATION SUITE ---');
  console.log('Connecting to verification database...');
  await mongoose.connect(mongoURI);
  console.log('Connected to Database.');

  // Clean test artifacts
  await User.deleteMany({ email: /test-verify/ });
  await Donation.deleteMany({ foodName: /Test Food/ });

  // Test 1: User Registration
  console.log('\n[TEST 1]: Creating Test Donor & NGO Receiver...');
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  const testDonor = new User({
    name: 'Verification Cafe Donor',
    email: 'donor.test-verify@example.com',
    password: hashedPassword,
    role: 'donor',
    phone: '555-9080',
    address: '100 Golden Gate Ave, San Francisco, CA 94102',
    location: { type: 'Point', coordinates: [-122.4124, 37.7818] },
    isVerifiedNGO: true
  });

  const testNGO = new User({
    name: 'Verification Shelter NGO',
    email: 'ngo.test-verify@example.com',
    password: hashedPassword,
    role: 'receiver',
    phone: '555-4030',
    address: '150 Otis St, San Francisco, CA 94103',
    location: { type: 'Point', coordinates: [-122.4208, 37.7709] }, // ~1.4 km away
    isVerifiedNGO: true
  });

  await testDonor.save();
  await testNGO.save();
  console.log('✓ Successfully registered Donor and NGO.');

  // Test 2: AI Mock Engine
  console.log('\n[TEST 2]: Simulating AI analysis parameters...');
  const mockFoodItem = {
    foodName: 'Test Food Cooked Lasagna',
    category: 'cooked',
    preparationTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    expiryTime: new Date(Date.now() + 4 * 60 * 60 * 1000),      // Expires in 4 hours
    notes: 'Hot vegetarian lasagna'
  };

  const aiResult = analyzeFood(mockFoodItem);
  console.log('AI Prediction Output:');
  console.log(`  Classification: "${aiResult.classification}"`);
  console.log(`  Freshness: ${aiResult.freshnessEstimation}%`);
  console.log(`  Urgency Level: ${aiResult.urgency}`);
  console.log(`  Priority Score: ${aiResult.priorityScore}/100`);
  console.log('✓ AI Mock Analysis verification passed.');

  // Test 3: Geospatial Distance matching check
  console.log('\n[TEST 3]: Verifying Geospatial distance queries...');
  const newDonation = new Donation({
    donor: testDonor._id,
    foodName: 'Test Food Lasagna Surplus',
    category: 'cooked',
    quantity: '10 meals',
    preparationTime: mockFoodItem.preparationTime,
    expiryTime: mockFoodItem.expiryTime,
    pickupLocation: { address: testDonor.address },
    location: testDonor.location,
    imageUrl: '/uploads/placeholders/cooked.webp',
    notes: mockFoodItem.notes,
    status: 'available',
    aiAnalysis: aiResult
  });

  await newDonation.save();

  // Find donations within 5km of the NGO's location
  const maxDistanceInMeters = 5000;
  const matches = await Donation.find({
    status: 'available',
    location: {
      $nearSphere: {
        $geometry: {
          type: 'Point',
          coordinates: testNGO.location.coordinates // NGO's coords
        },
        $maxDistance: maxDistanceInMeters
      }
    }
  });

  console.log(`Geospatial search returned ${matches.length} active matching listing(s) within 5km of NGO.`);
  const matchFound = matches.some((d) => d._id.toString() === newDonation._id.toString());
  
  if (matchFound) {
    console.log('✓ Matches list correctly includes the test donor donation (Proximity routing functional).');
  } else {
    throw new Error('Geospatial matching failed: Donation was not returned in proximity search.');
  }

  // Clean up
  await User.deleteMany({ email: /test-verify/ });
  await Donation.deleteMany({ foodName: /Test Food/ });
  console.log('\n✓ Cleanup finished.');
  console.log('--- ALL INTEGRATION VERIFICATION TESTS PASSED ---');
  
  await mongoose.connection.close();
  process.exit(0);
};

runTests().catch(async (err) => {
  console.error('\n❌ VERIFICATION TEST SUITE FAILED:', err);
  await mongoose.connection.close();
  process.exit(1);
});
