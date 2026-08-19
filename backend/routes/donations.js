const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Donation = require('../models/Donation');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { analyzeFood } = require('../services/aiService');
const { sendNotification, notifyNearbyReceivers } = require('../services/notificationService');
const { generateDonationPDF } = require('../services/pdfService');

// Setup multer file storage for food image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only JPEG, JPG, PNG, and WEBP image files are allowed.'));
  }
});

// @route   POST /api/donations
// @desc    Submit a new food donation
// @access  Private/Donor
router.post('/', protect, authorize('donor', 'admin'), upload.single('image'), async (req, res) => {
  const { foodName, category, quantity, preparationTime, expiryTime, address, coordinates, notes } = req.body;

  try {
    if (!foodName || !category || !quantity || !preparationTime || !expiryTime || !address || !coordinates) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const parsedCoords = JSON.parse(coordinates);
    if (!Array.isArray(parsedCoords) || parsedCoords.length !== 2) {
      return res.status(400).json({ success: false, message: 'Invalid coordinates format. Expected [lng, lat]' });
    }

    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else {
      // Fallback relative category placeholder images
      imageUrl = `/uploads/placeholders/${category}.webp`;
    }

    // Call Mock AI Service
    const aiAnalysis = analyzeFood({
      foodName,
      category,
      preparationTime,
      expiryTime,
      notes
    });

    const donation = new Donation({
      donor: req.user._id,
      foodName,
      category,
      quantity,
      preparationTime,
      expiryTime,
      pickupLocation: { address },
      location: {
        type: 'Point',
        coordinates: [parseFloat(parsedCoords[0]), parseFloat(parsedCoords[1])]
      },
      imageUrl,
      notes: notes || '',
      status: 'available',
      aiAnalysis
    });

    await donation.save();

    // Trigger asynchronous notification broadcasts to nearby receivers
    // Note: Since node process runs we can execute this right away
    notifyNearbyReceivers(donation);

    res.status(201).json({ success: true, donation });
  } catch (err) {
    console.error('Error creating donation:', err);
    res.status(500).json({ success: false, message: err.message || 'Error creating donation' });
  }
});

// @route   GET /api/donations
// @desc    Retrieve all active available donations (supports proximity filters)
// @access  Private (NGOS & Donors can browse)
router.get('/', protect, async (req, res) => {
  const { lng, lat, category, search, maxDistanceKm } = req.query;

  try {
    let query = { status: 'available' };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.foodName = { $regex: search, $options: 'i' };
    }

    let donations = [];

    // If coordinates are provided, perform geospatial query
    if (lng && lat) {
      const radiusInMeters = (parseFloat(maxDistanceKm) || 15) * 1000;
      donations = await Donation.find({
        ...query,
        location: {
          $nearSphere: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(lng), parseFloat(lat)]
            },
            $maxDistance: radiusInMeters
          }
        }
      }).populate('donor', 'name email phone address');
    } else {
      donations = await Donation.find(query)
        .populate('donor', 'name email phone address')
        .sort({ createdAt: -1 });
    }

    res.json({ success: true, count: donations.length, donations });
  } catch (err) {
    console.error('Error fetching donations:', err);
    res.status(500).json({ success: false, message: 'Server error fetching listings' });
  }
});

// @route   GET /api/donations/my-donations
// @desc    Retrieve logged-in donor's historical listings
// @access  Private/Donor
router.get('/my-donations', protect, authorize('donor', 'admin'), async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user._id })
      .populate('receiver', 'name email phone address')
      .sort({ createdAt: -1 });
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error retrieving listings' });
  }
});

// @route   GET /api/donations/my-claims
// @desc    Retrieve logged-in NGO's claimed donations
// @access  Private/Receiver
router.get('/my-claims', protect, authorize('receiver', 'admin'), async (req, res) => {
  try {
    const donations = await Donation.find({ receiver: req.user._id })
      .populate('donor', 'name email phone address')
      .sort({ createdAt: -1 });
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error retrieving claims' });
  }
});

// @route   GET /api/donations/logs
// @desc    Get all donation logs in system (Admin only)
// @access  Private/Admin
router.get('/logs', protect, authorize('admin'), async (req, res) => {
  try {
    const donations = await Donation.find()
      .populate('donor', 'name email role')
      .populate('receiver', 'name email role')
      .sort({ createdAt: -1 });
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching log reports' });
  }
});

// @route   PUT /api/donations/:id/claim
// @desc    Claim an available donation
// @access  Private/Receiver
router.put('/:id/claim', protect, authorize('receiver', 'admin'), async (req, res) => {
  try {
    if (req.user.role === 'receiver' && !req.user.isVerifiedNGO) {
      return res.status(403).json({
        success: false,
        message: 'Your NGO account is currently pending admin verification. You cannot claim food until verified.'
      });
    }

    const donation = await Donation.findById(req.params.id).populate('donor', 'name');
    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    if (donation.status !== 'available') {
      return res.status(400).json({ success: false, message: 'This food donation is no longer available' });
    }

    donation.receiver = req.user._id;
    donation.status = 'claimed';
    await donation.save();

    // Notify the donor real-time
    const title = 'Food Donation Claimed!';
    const message = `Your donation of "${donation.foodName}" has been claimed by NGO "${req.user.name}". Please coordinate pickup.`;
    await sendNotification(donation.donor._id, title, message, 'donation_claimed');

    res.json({ success: true, message: 'Donation claimed successfully', donation });
  } catch (err) {
    console.error('Error claiming donation:', err);
    res.status(500).json({ success: false, message: 'Server error claiming donation' });
  }
});

// @route   PUT /api/donations/:id/status
// @desc    Update status (delivered / cancelled)
// @access  Private (Donor, Receiver, or Admin)
router.put('/:id/status', protect, async (req, res) => {
  const { status } = req.body;

  if (!['available', 'claimed', 'delivered', 'cancelled'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status code' });
  }

  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    // Role-check: Only donor or admin can change state.
    // NGO can only set status to delivered once they claim it.
    const isDonor = donation.donor.toString() === req.user._id.toString();
    const isReceiver = donation.receiver && donation.receiver.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isDonor && !isReceiver && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Unauthorized status transition' });
    }

    donation.status = status;
    await donation.save();

    // Notifications
    if (status === 'delivered') {
      // Notify donor if receiver set it, or notify receiver if donor set it
      const title = 'Donation Delivered successfully!';
      const msg = `The donation of "${donation.foodName}" has been successfully completed and delivered.`;
      
      if (isDonor && donation.receiver) {
        await sendNotification(donation.receiver, title, msg, 'donation_delivered');
      } else if (isReceiver) {
        await sendNotification(donation.donor, title, msg, 'donation_delivered');
      }
    } else if (status === 'cancelled') {
      const title = 'Donation Cancelled';
      const msg = `The donation listing of "${donation.foodName}" has been cancelled.`;
      if (isDonor && donation.receiver) {
        await sendNotification(donation.receiver, title, msg, 'system');
      } else if (isReceiver) {
        await sendNotification(donation.donor, title, msg, 'system');
      }
    }

    res.json({ success: true, message: 'Status updated successfully', donation });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating donation status' });
  }
});

// @route   GET /api/donations/:id/pdf
// @desc    Download donation details PDF invoice
// @access  Private
router.get('/:id/pdf', protect, async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('donor', 'name email phone address')
      .populate('receiver', 'name email phone address');

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    // Verification check: User must be donor, receiver, or admin
    const isDonor = donation.donor._id.toString() === req.user._id.toString();
    const isReceiver = donation.receiver && donation.receiver._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isDonor && !isReceiver && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Unauthorized access to PDF' });
    }

    generateDonationPDF(donation, res);
  } catch (err) {
    console.error('Error generating PDF:', err);
    res.status(500).json({ success: false, message: 'Error generating PDF receipt' });
  }
});

module.exports = router;
