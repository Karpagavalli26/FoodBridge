const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecret_foodbridge_key_123', {
    expiresIn: '30d'
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
  const { name, email, password, role, phone, address, coordinates } = req.body;

  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Encrypt password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Parse location coordinates
    let locationData = { type: 'Point', coordinates: [0, 0] };
    if (coordinates && Array.isArray(coordinates) && coordinates.length === 2) {
      locationData.coordinates = [
        parseFloat(coordinates[0]), // longitude
        parseFloat(coordinates[1])  // latitude
      ];
    }

    user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'donor',
      phone: phone || '',
      address: address || '',
      location: locationData,
      isVerifiedNGO: role === 'receiver' ? false : true // Donors are auto-verified; Receivers need admin approval
    });

    await user.save();

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        isVerifiedNGO: user.isVerifiedNGO
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ success: false, message: 'Server registration error' });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        isVerifiedNGO: user.isVerifiedNGO
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server login error' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

// @route   GET /api/auth/users
// @desc    Get all users (Admin only)
// @access  Private/Admin
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching users' });
  }
});

// @route   PUT /api/auth/verify-ngo/:id
// @desc    Verify NGO receiver registration
// @access  Private/Admin
router.put('/verify-ngo/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'NGO not found' });
    }
    
    if (user.role !== 'receiver') {
      return res.status(400).json({ success: false, message: 'User is not an NGO/Receiver' });
    }

    user.isVerifiedNGO = true;
    await user.save();

    res.json({ success: true, message: 'NGO verified successfully', user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error verifying NGO' });
  }
});

module.exports = router;
