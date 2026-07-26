const asyncHandler = require('express-async-handler');
const PDFDocument = require('pdfkit');
const Analysis = require('../models/Analysis');
const reportService = require('../services/reportService');

// @desc    Generate and stream a PDF report for one analysis
// @route   GET /api/reports/:analysisId/download
// @access  Private
const downloadReport = asyncHandler(async (req, res) => {
  // Scoping to `user: req.user._id` means a stranger's analysis id
  // simply doesn't match — a 404, not a 403, same pattern used in
  // historyController for the same reason.
  const analysis = await Analysis.findOne({
    _id: req.params.analysisId,
    user: req.user._id,
  }).lean();

  if (!analysis) {
    res.status(404);
    throw new Error('Analysis not found');
  }

  const safeFilename = (analysis.title || 'codejudge-report')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${safeFilename || 'codejudge-report'}.pdf"`
  );

  // `bufferPages: true` lets reportService walk back over every page
  // afterwards (via doc.bufferedPageRange()) to stamp page numbers —
  // otherwise pdfkit only ever exposes the current page while streaming.
  const doc = new PDFDocument({ margin: 50, bufferPages: true, size: 'A4' });
  doc.pipe(res);

  try {
    reportService.writeReport(doc, analysis);
  } catch (error) {
    // The response has already started streaming by this point (headers
    // sent), so we can't send a JSON error — best effort is to end the
    // PDF cleanly rather than leave the download hanging/corrupted.
    doc.fontSize(11).fillColor('#e11d48').text('An error occurred while generating this report.');
  }

  doc.end();
});

module.exports = { downloadReport };
