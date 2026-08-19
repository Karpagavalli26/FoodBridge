const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');

// Simple NLP keyword-matching rules for the FoodBridge AI assistant
const getBotResponse = (userMessage) => {
  const msg = userMessage.toLowerCase();

  if (msg.includes('hello') || msg.includes('hi ') || msg.includes('hey') || msg.includes('greetings')) {
    return "Hello! I am the FoodBridge AI Assistant. I can help guide you through donating food, claiming active listings, checking food safety protocols, or understanding our matching metrics. What can I do for you today?";
  }
  
  if (msg.includes('how to donate') || msg.includes('donat')) {
    return "To list a donation:\n1. Log in to your Donor account.\n2. Go to your Dashboard and fill out the 'List New Donation' form.\n3. Provide the food category, quantity, expiry time, and upload an image.\n4. Our AI will analyze the details, determine its freshness & priority rank, and notify verified NGOs in a 15km radius immediately.";
  }

  if (msg.includes('how to claim') || msg.includes('ngo') || msg.includes('claim')) {
    return "NGOs and Shelters can claim food by logging in, navigating to their Dashboard Map or Feed, selecting an active donation pin, and clicking 'Claim Donation'. Note: NGOs must be verified by our Admin before claiming food listings.";
  }

  if (msg.includes('safety') || msg.includes('rules') || msg.includes('spoil') || msg.includes('guidelines') || msg.includes('hygiene')) {
    return "Food Safety is our highest priority! Here are the core protocols:\n• Cooked food must be kept above 60°C or refrigerated below 4°C during transport.\n• Do not donate foods past their expiry time.\n• Raw products must be inspected for mold, odd odors, or soft spots.\n• All food must be packed in clean, food-grade containers.";
  }

  if (msg.includes('priority') || msg.includes('score') || msg.includes('ai') || msg.includes('analysis')) {
    return "FoodBridge AI computes a Priority Score (0-100) based on time-to-expiry (60% weight), fragility of the food category (30%), and randomized volume adjustments (10%). Critical listings with low shelf-life score highest, alerting local NGOs first.";
  }

  if (msg.includes('impact') || msg.includes('metric') || msg.includes('co2') || msg.includes('water')) {
    return "We track three main metrics:\n1. Meals Distributed: calculated by converting kilograms of food saved (1 kg ~ 2.5 meals).\n2. CO2 Offset: Landfill avoidance offsets 2.5 kg CO2 per kg food saved.\n3. Water Footprint: Offsets 1,000 liters of water per kg food saved. Check our 'Impact Hub' to download full reports.";
  }

  if (msg.includes('contact') || msg.includes('support') || msg.includes('help')) {
    return "You can contact our support team directly through the 'Contact Page' form or email us at support@foodbridge.ai. We reply within 24 hours.";
  }

  return "I'm not sure I fully understand. You can ask me about:\n• How to register & donate\n• How NGOs can claim food listings\n• Food safety guidelines & transport rules\n• How the AI priority score is calculated\n• Platform impact stats and reports";
};

// @route   POST /api/chatbot/message
// @desc    Process chatbot message and return AI simulated reply
// @access  Public (Optional Auth)
router.post('/message', async (req, res) => {
  const { text, userId } = req.body;

  if (!text) {
    return res.status(400).json({ success: false, message: 'Message text is required' });
  }

  try {
    // 1. Log user message if authenticated
    if (userId) {
      await Message.create({ user: userId, sender: 'user', text });
    }

    // 2. Generate simulated AI response
    const replyText = getBotResponse(text);

    // 3. Log bot response if authenticated
    if (userId) {
      await Message.create({ user: userId, sender: 'bot', text: replyText });
    }

    // Return with a simulated 600ms latency to feel more natural
    setTimeout(() => {
      res.json({ success: true, reply: replyText });
    }, 600);

  } catch (err) {
    console.error('Chatbot error:', err);
    res.status(500).json({ success: false, message: 'Error processing message' });
  }
});

module.exports = router;
