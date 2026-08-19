const PDFDocument = require('pdfkit');

/**
 * Generate PDF Receipt for a specific donation
 */
const generateDonationPDF = (donation, res) => {
  const doc = new PDFDocument({ margin: 50 });

  // Set response headers
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=donation_${donation._id}.pdf`);

  doc.pipe(res);

  // Colors
  const forestGreen = '#2e7d32';
  const accentOrange = '#ef6c00';
  const textDark = '#333333';
  const textLight = '#777777';

  // Title & Header
  doc
    .fillColor(forestGreen)
    .fontSize(24)
    .text('FOODBRIDGE AI', 50, 50, { align: 'left' })
    .fontSize(10)
    .fillColor(textLight)
    .text('AI-Powered Food Sharing Network', 50, 78)
    .fontSize(12)
    .fillColor(accentOrange)
    .text('DONATION RECEIPT', 400, 55, { align: 'right' })
    .fontSize(9)
    .fillColor(textLight)
    .text(`ID: ${donation._id}`, 400, 72, { align: 'right' })
    .text(`Date: ${new Date(donation.createdAt).toLocaleDateString()}`, 400, 85, { align: 'right' });

  doc.moveTo(50, 105).lineTo(550, 105).strokeColor('#dddddd').stroke();

  // Donor vs NGO Info
  doc
    .fillColor(forestGreen)
    .fontSize(14)
    .text('Donor Details', 50, 120)
    .fontSize(10)
    .fillColor(textDark)
    .text(`Name: ${donation.donor?.name || 'N/A'}`)
    .text(`Email: ${donation.donor?.email || 'N/A'}`)
    .text(`Phone: ${donation.donor?.phone || 'N/A'}`)
    .text(`Address: ${donation.donor?.address || 'N/A'}`);

  let ngoY = 120;
  doc
    .fillColor(forestGreen)
    .fontSize(14)
    .text('Receiver (NGO) Details', 300, ngoY)
    .fontSize(10)
    .fillColor(textDark);

  if (donation.receiver) {
    doc
      .text(`Name: ${donation.receiver.name}`, 300, ngoY + 20)
      .text(`Email: ${donation.receiver.email}`, 300, ngoY + 32)
      .text(`Phone: ${donation.receiver.phone}`, 300, ngoY + 44)
      .text(`Address: ${donation.receiver.address}`, 300, ngoY + 56);
  } else {
    doc
      .fillColor(textLight)
      .text('Status: Unclaimed / Available', 300, ngoY + 20)
      .text('Awaiting matching NGO connection.', 300, ngoY + 32);
  }

  doc.moveTo(50, 200).lineTo(550, 200).strokeColor('#dddddd').stroke();

  // Food Details Table Header
  doc
    .fillColor(forestGreen)
    .fontSize(14)
    .text('Food Donation Summary', 50, 220)
    .fontSize(10)
    .fillColor(textDark);

  // Table structure
  let tableY = 245;
  doc
    .fillColor('#f5f5f5')
    .rect(50, tableY, 500, 20)
    .fill()
    .fillColor(textDark)
    .text('Item Details', 60, tableY + 5, { bold: true })
    .text('Category', 220, tableY + 5)
    .text('Qty', 350, tableY + 5)
    .text('Status', 450, tableY + 5);

  tableY += 20;
  doc
    .fillColor('#ffffff')
    .rect(50, tableY, 500, 25)
    .fill()
    .fillColor(textDark)
    .text(donation.foodName, 60, tableY + 8)
    .text(donation.category.toUpperCase(), 220, tableY + 8)
    .text(donation.quantity, 350, tableY + 8)
    .fillColor(donation.status === 'delivered' ? forestGreen : accentOrange)
    .text(donation.status.toUpperCase(), 450, tableY + 8);

  doc.moveTo(50, 310).lineTo(550, 310).strokeColor('#dddddd').stroke();

  // Logistics
  doc
    .fillColor(forestGreen)
    .fontSize(12)
    .text('Logistics & Expiry', 50, 325)
    .fontSize(9)
    .fillColor(textDark)
    .text(`Preparation Time: ${new Date(donation.preparationTime).toLocaleString()}`, 50, 345)
    .text(`Estimated Expiry: ${new Date(donation.expiryTime).toLocaleString()}`, 50, 360)
    .text(`Pickup Address: ${donation.pickupLocation.address}`, 50, 375);

  // AI-Powered Analysis block
  let aiBoxY = 405;
  doc
    .fillColor('#eef7ee')
    .rect(50, aiBoxY, 500, 110)
    .fill()
    .fillColor(forestGreen)
    .fontSize(12)
    .text('FoodBridge AI Analysis Report', 65, aiBoxY + 12)
    .fontSize(9)
    .fillColor(textDark)
    .text(`Classification: ${donation.aiAnalysis.classification}`, 65, aiBoxY + 32)
    .text(`Freshness Estimate: ${donation.aiAnalysis.freshnessEstimation}%`, 65, aiBoxY + 47)
    .text(`Urgency Level: ${donation.aiAnalysis.urgency.toUpperCase()}`, 65, aiBoxY + 62)
    .text(`Priority Rank Score: ${donation.aiAnalysis.priorityScore}/100`, 65, aiBoxY + 77);

  // Recommendations
  let recY = aiBoxY + 32;
  doc.fillColor(forestGreen).text('AI Recommendation Guidelines:', 320, aiBoxY + 12);
  doc.fillColor(textDark);
  donation.aiAnalysis.recommendations.forEach((rec, idx) => {
    doc.text(`• ${rec}`, 320, recY, { width: 210 });
    recY += 28;
  });

  // Footer
  doc.moveTo(50, 535).lineTo(550, 535).strokeColor('#dddddd').stroke();
  doc
    .fillColor(textLight)
    .fontSize(9)
    .text('Thank you for bridge-building community meals & safeguarding our environment.', 50, 550, { align: 'center' })
    .text('FoodBridge AI Network • SDG 2 (Zero Hunger) & SDG 12 (Responsible Consumption)', 50, 565, { align: 'center' });

  doc.end();
};

/**
 * Generate Platform-Wide Impact PDF Report
 */
const generateImpactPDF = (stats, recentDonations, res) => {
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=foodbridge_impact_report.pdf');

  doc.pipe(res);

  const forestGreen = '#2e7d32';
  const textDark = '#333333';
  const textLight = '#777777';

  // Title
  doc
    .fillColor(forestGreen)
    .fontSize(26)
    .text('FOODBRIDGE AI', 50, 50)
    .fontSize(11)
    .fillColor(textLight)
    .text('Network Impact & Sustainability Report', 50, 80)
    .fontSize(10)
    .text(`Generated: ${new Date().toLocaleDateString()}`, 400, 55, { align: 'right' });

  doc.moveTo(50, 100).lineTo(550, 100).strokeColor('#dddddd').stroke();

  // Metrics Highlights Blocks
  doc.fontSize(14).fillColor(forestGreen).text('Key Metrics Highlights', 50, 120);

  // Draw 3 boxes
  const boxWidth = 145;
  const boxHeight = 70;
  const boxGap = 20;

  // Box 1: Meals
  doc.fillColor('#eef7ee').rect(50, 145, boxWidth, boxHeight).fill();
  doc.fillColor(forestGreen).fontSize(16).text(stats.mealsDistributed.toString(), 60, 160, { width: boxWidth - 20, align: 'center' });
  doc.fillColor(textDark).fontSize(9).text('Meals Distributed', 60, 185, { width: boxWidth - 20, align: 'center' });

  // Box 2: Waste Prevented
  doc.fillColor('#fff3e0').rect(50 + boxWidth + boxGap, 145, boxWidth, boxHeight).fill();
  doc.fillColor('#e65100').fontSize(16).text(`${stats.foodWastePreventedKg} kg`, 50 + boxWidth + boxGap + 10, 160, { width: boxWidth - 20, align: 'center' });
  doc.fillColor(textDark).fontSize(9).text('Food Waste Saved', 50 + boxWidth + boxGap + 10, 185, { width: boxWidth - 20, align: 'center' });

  // Box 3: Beneficiaries
  doc.fillColor('#e3f2fd').rect(50 + (boxWidth + boxGap) * 2, 145, boxWidth, boxHeight).fill();
  doc.fillColor('#0d47a1').fontSize(16).text(stats.beneficiariesServed.toString(), 50 + (boxWidth + boxGap) * 2 + 10, 160, { width: boxWidth - 20, align: 'center' });
  doc.fillColor(textDark).fontSize(9).text('Shelters & NGOs Served', 50 + (boxWidth + boxGap) * 2 + 10, 185, { width: boxWidth - 20, align: 'center' });

  // Environmental Impact details
  let envY = 240;
  doc
    .fillColor(forestGreen)
    .fontSize(14)
    .text('Environmental Footprint Analysis', 50, envY)
    .fontSize(10)
    .fillColor(textDark)
    .text(`CO2 Greenhouse Gas Emissions Mitigated: ${stats.co2SavedKg} kg CO2 equivalent`, 50, envY + 25)
    .text(`Water Footprint Saved: ${stats.waterSavedLiters} liters`, 50, envY + 40)
    .fontSize(9)
    .fillColor(textLight)
    .text('Note: Environmental metrics are formulated based on UN FAO parameters representing the footprint offset of direct organic wastage redirection.', 50, envY + 60, { width: 500 });

  doc.moveTo(50, 325).lineTo(550, 325).strokeColor('#dddddd').stroke();

  // Recent Completed Donations
  doc
    .fillColor(forestGreen)
    .fontSize(14)
    .text('Recent Successful Deliveries', 50, 340)
    .fontSize(9);

  let tableY = 370;
  doc
    .fillColor('#f5f5f5')
    .rect(50, tableY, 500, 20)
    .fill()
    .fillColor(textDark)
    .text('Donated Item', 60, tableY + 5, { bold: true })
    .text('Category', 200, tableY + 5)
    .text('Quantity', 300, tableY + 5)
    .text('Date', 450, tableY + 5);

  tableY += 20;
  recentDonations.forEach((donation) => {
    doc
      .fillColor(textDark)
      .text(donation.foodName, 60, tableY + 6)
      .text(donation.category.toUpperCase(), 200, tableY + 6)
      .text(donation.quantity, 300, tableY + 6)
      .text(new Date(donation.createdAt).toLocaleDateString(), 450, tableY + 6);
    tableY += 20;
  });

  // Footer
  doc.moveTo(50, 715).lineTo(550, 715).strokeColor('#dddddd').stroke();
  doc
    .fillColor(textLight)
    .fontSize(8)
    .text('This report is programmatically generated by FoodBridge AI Hub.', 50, 730, { align: 'center' })
    .text('Together we are progressing towards UN Sustainable Development Goals (SDG 2 & SDG 12).', 50, 742, { align: 'center' });

  doc.end();
};

module.exports = { generateDonationPDF, generateImpactPDF };
