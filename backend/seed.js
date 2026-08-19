require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Donation = require('./models/Donation');
const Notification = require('./models/Notification');
const Message = require('./models/Message');

const seedDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodbridge';
  
  console.log('Connecting to MongoDB...');
  await mongoose.connect(mongoURI);
  console.log('Connected. Clearing database collections...');

  await User.deleteMany({});
  await Donation.deleteMany({});
  await Notification.deleteMany({});
  await Message.deleteMany({});

  console.log('Database cleared.');

  // Create Users
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  console.log('Creating seed users...');

  // Users data around San Francisco
  const users = [
    {
      name: 'System Administrator',
      email: 'admin@foodbridge.ai',
      password: hashedPassword,
      role: 'admin',
      phone: '+1 (555) 019-2834',
      address: 'FoodBridge AI HQ, 100 Pine St, San Francisco, CA 94111',
      location: { type: 'Point', coordinates: [-122.4008, 37.7925] },
      isVerifiedNGO: true
    },
    {
      name: 'Green & Healthy Cafe',
      email: 'cafe@green.com',
      password: hashedPassword,
      role: 'donor',
      phone: '+1 (555) 043-9821',
      address: '456 Valencia St, San Francisco, CA 94103',
      location: { type: 'Point', coordinates: [-122.4218, 37.7646] }, // Mission District
      isVerifiedNGO: true
    },
    {
      name: 'The Grand Palace Hotel',
      email: 'hotel@grand.com',
      password: hashedPassword,
      role: 'donor',
      phone: '+1 (555) 098-1122',
      address: '950 Mason St, San Francisco, CA 94108',
      location: { type: 'Point', coordinates: [-122.4109, 37.7928] }, // Nob Hill
      isVerifiedNGO: true
    },
    {
      name: 'Delightful Bakeshop',
      email: 'bakery@delight.com',
      password: hashedPassword,
      role: 'donor',
      phone: '+1 (555) 032-6543',
      address: '2400 California St, San Francisco, CA 94115',
      location: { type: 'Point', coordinates: [-122.4348, 37.7889] }, // Pacific Heights
      isVerifiedNGO: true
    },
    {
      name: 'Hope Street Shelter',
      email: 'shelter@hope.org',
      password: hashedPassword,
      role: 'receiver',
      phone: '+1 (555) 011-8899',
      address: '789 Howard St, San Francisco, CA 94103',
      location: { type: 'Point', coordinates: [-122.4019, 37.7812] }, // SoMa
      isVerifiedNGO: true // Verified NGO
    },
    {
      name: 'Bay Area Family Food Bank',
      email: 'foodbank@bay.org',
      password: hashedPassword,
      role: 'receiver',
      phone: '+1 (555) 077-4433',
      address: '1030 Potrero Ave, San Francisco, CA 94110',
      location: { type: 'Point', coordinates: [-122.4067, 37.7554] }, // Potrero Hill
      isVerifiedNGO: true // Verified NGO
    },
    {
      name: 'Community Care Alliance',
      email: 'care@community.org',
      password: hashedPassword,
      role: 'receiver',
      phone: '+1 (555) 066-5544',
      address: '550 Laguna St, San Francisco, CA 94102',
      location: { type: 'Point', coordinates: [-122.4262, 37.7765] }, // Hayes Valley
      isVerifiedNGO: false // UNVERIFIED NGO - tests the admin verification dashboard!
    }
  ];

  const seededUsers = await User.insertMany(users);
  console.log(`Seeded ${seededUsers.length} users.`);

  const donorCafe = seededUsers.find((u) => u.email === 'cafe@green.com');
  const donorHotel = seededUsers.find((u) => u.email === 'hotel@grand.com');
  const donorBakery = seededUsers.find((u) => u.email === 'bakery@delight.com');
  const receiverShelter = seededUsers.find((u) => u.email === 'shelter@hope.org');
  const receiverFoodBank = seededUsers.find((u) => u.email === 'foodbank@bay.org');

  console.log('Seeding donation records...');

  const now = new Date();

  // Create date helpers
  const hoursAgo = (h) => new Date(now.getTime() - h * 60 * 60 * 1000);
  const hoursAhead = (h) => new Date(now.getTime() + h * 60 * 60 * 1000);

  const donations = [
    // 1. Available cooked food from Cafe Green
    {
      donor: donorCafe._id,
      receiver: null,
      foodName: 'Mixed Vegetable Curry and Brown Rice',
      category: 'cooked',
      quantity: '15 portions',
      preparationTime: hoursAgo(2),
      expiryTime: hoursAhead(6),
      pickupLocation: { address: '456 Valencia St, San Francisco, CA 94103' },
      location: donorCafe.location,
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500',
      notes: 'Contains mild spices. Packed in individual eco-boxes. Refrigerated since prep.',
      status: 'available',
      aiAnalysis: {
        classification: 'Prepared Hot Meal: Vegetable Curry & Rice',
        freshnessEstimation: 88,
        urgency: 'high',
        priorityScore: 78,
        recommendations: [
          'Keep heated or consume within 2 hours of pickup.',
          'Ideal for immediate distribution at homeless shelters and community kitchens.',
          'CRITICAL: Prioritize for immediate dispatch and direct matching.'
        ]
      },
      createdAt: hoursAgo(1)
    },
    // 2. Available pastries from Bakery Delight
    {
      donor: donorBakery._id,
      receiver: null,
      foodName: 'Assorted Bread Roll Basket and Muffins',
      category: 'bakery',
      quantity: '8 kg',
      preparationTime: hoursAgo(4),
      expiryTime: hoursAhead(24),
      pickupLocation: { address: '2400 California St, San Francisco, CA 94115' },
      location: donorBakery.location,
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500',
      notes: 'Whole wheat bread rolls, bran muffins, and some croissants. Unsold daily stock.',
      status: 'available',
      aiAnalysis: {
        classification: 'Baked Goods / Pastry: Bread & Muffins',
        freshnessEstimation: 94,
        urgency: 'medium',
        priorityScore: 54,
        recommendations: [
          'Store in dry, cool place to prevent staleness.',
          'Suitable for drop-in day centers and youth hostels.'
        ]
      },
      createdAt: hoursAgo(2)
    },
    // 3. Claimed buffet surplus from Hotel Grand (claimed by Shelter Hope)
    {
      donor: donorHotel._id,
      receiver: receiverShelter._id,
      foodName: 'Roasted Chicken and Grilled Vegetables',
      category: 'cooked',
      quantity: '40 meals',
      preparationTime: hoursAgo(3),
      expiryTime: hoursAhead(3),
      pickupLocation: { address: '950 Mason St, San Francisco, CA 94108' },
      location: donorHotel.location,
      imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500',
      notes: 'Surplus catering buffet food. Packed in aluminum trays. Needs reheating before consumption.',
      status: 'claimed',
      aiAnalysis: {
        classification: 'Prepared Hot Meal: Roasted Chicken & Veggies',
        freshnessEstimation: 75,
        urgency: 'critical',
        priorityScore: 92,
        recommendations: [
          'Keep heated or consume within 2 hours of pickup.',
          'Ideal for immediate distribution at homeless shelters and community kitchens.',
          'CRITICAL: Prioritize for immediate dispatch and direct matching.'
        ]
      },
      createdAt: hoursAgo(3)
    },
    // 4. Completed/Delivered donation from Hotel Grand (delivered to Food Bank Bay)
    {
      donor: donorHotel._id,
      receiver: receiverFoodBank._id,
      foodName: 'Fresh Organic Tomatoes and Lettuce crates',
      category: 'raw',
      quantity: '25 kg',
      preparationTime: hoursAgo(24),
      expiryTime: hoursAhead(72),
      pickupLocation: { address: '950 Mason St, San Francisco, CA 94108' },
      location: donorHotel.location,
      imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500',
      notes: 'Freshly harvested surplus farm produce. Some outer leaf blemishes but excellent condition.',
      status: 'delivered',
      aiAnalysis: {
        classification: 'Fresh Agricultural Produce: Tomatoes & Lettuce',
        freshnessEstimation: 90,
        urgency: 'low',
        priorityScore: 35,
        recommendations: [
          'Inspect for spoilage before distribution.',
          'Suitable for food banks and community pantries.'
        ]
      },
      createdAt: hoursAgo(23)
    },
    // 5. Delivered donation from Cafe Green (delivered to Shelter Hope)
    {
      donor: donorCafe._id,
      receiver: receiverShelter._id,
      foodName: 'Fresh Sandwiches and Fruit Platters',
      category: 'dairy', // fits perishability
      quantity: '30 portions',
      preparationTime: hoursAgo(12),
      expiryTime: hoursAhead(2),
      pickupLocation: { address: '456 Valencia St, San Francisco, CA 94103' },
      location: donorCafe.location,
      imageUrl: 'https://images.unsplash.com/photo-1529103030288-1b6ed22d2925?w=500',
      notes: 'Cheese, egg salad, and turkey sandwiches. Store under refrigeration.',
      status: 'delivered',
      aiAnalysis: {
        classification: 'Perishable Dairy & Deli: Sandwiches',
        freshnessEstimation: 70,
        urgency: 'critical',
        priorityScore: 88,
        recommendations: [
          'Transport under refrigeration (below 4°C).',
          'Distribute directly to families or shelters with cold storage.',
          'CRITICAL: Prioritize for immediate dispatch and direct matching.'
        ]
      },
      createdAt: hoursAgo(10)
    }
  ];

  const seededDonations = await Donation.insertMany(donations);
  console.log(`Seeded ${seededDonations.length} donation listings.`);

  // Seed sample system notification for NGO Care Community
  const careCommunity = seededUsers.find((u) => u.email === 'care@community.org');
  await Notification.create({
    recipient: careCommunity._id,
    title: 'Registration Pending Verification',
    message: 'Welcome to FoodBridge AI! Your NGO profile is submitted and awaiting admin document approval.',
    type: 'system'
  });

  console.log('Seeded initial notifications.');
  console.log('Seeding completed successfully!');
  await mongoose.connection.close();
  process.exit(0);
};

seedDB().catch((err) => {
  console.error('Error during database seed:', err);
  process.exit(1);
});
