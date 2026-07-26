const PDFDocument = require('pdfkit');

/**
 * Renders one Analysis document as a polished PDF report using pdfkit's
 * streaming API — the controller pipes `doc` straight to the HTTP
 * response, so nothing is buffered in memory or written to disk.
 *
 * Layout is deliberately simple (single column, one font family) rather
 * than a multi-column design: pdfkit lays out text imperatively (you
 * track your own Y position), so keeping the structure linear avoids a
 * whole class of overlapping-content bugs that come from manually
 * computing column offsets.
 */

const COLORS = {
  primary: '#4f46e5',
  text: '#1e293b',
  muted: '#64748b',
  border: '#e2e8f0',
  good: '#059669',
  warn: '#d97706',
  bad: '#e11d48',
};

const PAGE_MARGIN = 50;

function scoreColor(score) {
  if (score >= 80) return COLORS.good;
  if (score >= 50) return COLORS.warn;
  return COLORS.bad;
}

function buildReport(doc, analysis) {
  const review = analysis.review?.raw;

  renderHeader(doc, analysis);
  renderOverallScore(doc, review);
  if (review) {
    renderMetrics(doc, review);
    renderComplexity(doc, review);
    renderIssues(doc, review);
    renderLists(doc, review);
  } else {
    doc
      .fontSize(11)
      .fillColor(COLORS.muted)
      .text('No AI review was attached to this submission.', PAGE_MARGIN);
  }
  renderExecution(doc, analysis.execution);
  renderCode(doc, analysis);
  renderFooter(doc);
}

function renderHeader(doc, analysis) {
  doc
    .fontSize(20)
    .fillColor(COLORS.primary)
    .font('Helvetica-Bold')
    .text('CodeJudge AI — Code Review Report', PAGE_MARGIN, PAGE_MARGIN);

  doc
    .moveDown(0.3)
    .fontSize(14)
    .fillColor(COLORS.text)
    .text(analysis.title || 'Untitled Submission');

  doc
    .moveDown(0.2)
    .fontSize(9)
    .font('Helvetica')
    .fillColor(COLORS.muted)
    .text(
      `Language: ${capitalize(analysis.language)}   |   Generated: ${new Date().toLocaleString()}   |   Submitted: ${new Date(
        analysis.createdAt
      ).toLocaleString()}`
    );

  drawRule(doc);
}

function renderOverallScore(doc, review) {
  const score = review?.score ?? analysisFallbackScore();
  sectionTitle(doc, 'Overall Score');

  doc
    .fontSize(32)
    .font('Helvetica-Bold')
    .fillColor(scoreColor(score))
    .text(`${score}`, PAGE_MARGIN, doc.y, { continued: true })
    .fontSize(14)
    .fillColor(COLORS.muted)
    .text(' / 100');

  if (review?.summary) {
    doc
      .moveDown(0.3)
      .fontSize(10)
      .font('Helvetica')
      .fillColor(COLORS.text)
      .text(review.summary, { width: 495 });
  }

  doc.moveDown(0.5);
}

function renderMetrics(doc, review) {
  sectionTitle(doc, 'Quality Metrics');

  const metrics = [
    ['Readability', review.readability],
    ['Naming', review.naming],
    ['Performance', review.performance],
    ['Security', review.security],
    ['Interview Readiness', review.interviewReadiness],
  ];

  metrics.forEach(([label, metric]) => {
    if (!metric) return;
    doc
      .fontSize(10)
      .font('Helvetica-Bold')
      .fillColor(COLORS.text)
      .text(`${label}: `, PAGE_MARGIN, doc.y, { continued: true })
      .font('Helvetica-Bold')
      .fillColor(scoreColor(metric.score))
      .text(`${metric.score}/100`, { continued: true })
      .font('Helvetica')
      .fillColor(COLORS.muted)
      .text(metric.feedback ? `  —  ${metric.feedback}` : '');
  });

  doc.moveDown(0.5);
}

function renderComplexity(doc, review) {
  sectionTitle(doc, 'Complexity');
  doc
    .fontSize(10)
    .font('Helvetica')
    .fillColor(COLORS.text)
    .text(`Time Complexity: ${review.timeComplexity || 'Unknown'}`, PAGE_MARGIN)
    .text(`Space Complexity: ${review.spaceComplexity || 'Unknown'}`, PAGE_MARGIN);
  doc.moveDown(0.5);
}

function renderIssues(doc, review) {
  const groups = [
    ['Syntax Errors', review.syntaxErrors],
    ['Runtime Errors', review.runtimeErrors],
    ['Logical Errors', review.logicalErrors],
  ];

  const totalIssues = groups.reduce((sum, [, items]) => sum + (items?.length || 0), 0);
  sectionTitle(doc, `Issues Found (${totalIssues})`);

  if (totalIssues === 0) {
    doc.fontSize(10).font('Helvetica').fillColor(COLORS.muted).text('None detected. Nice work!');
    doc.moveDown(0.5);
    return;
  }

  groups.forEach(([label, items]) => {
    if (!items || items.length === 0) return;
    doc.fontSize(11).font('Helvetica-Bold').fillColor(COLORS.bad).text(label, PAGE_MARGIN);
    items.forEach((item) => {
      ensureSpace(doc, 60);
      const lineLabel = item.line != null ? `Line ${item.line}: ` : '';
      doc
        .fontSize(9.5)
        .font('Helvetica-Bold')
        .fillColor(COLORS.text)
        .text(`•  ${lineLabel}${item.message}`, PAGE_MARGIN + 10, doc.y, { width: 485 });
      if (item.why) {
        doc.font('Helvetica').fillColor(COLORS.muted).text(`   Why: ${item.why}`, PAGE_MARGIN + 10, doc.y, { width: 485 });
      }
      if (item.fix) {
        doc.font('Helvetica').fillColor(COLORS.muted).text(`   Fix: ${item.fix}`, PAGE_MARGIN + 10, doc.y, { width: 485 });
      }
      doc.moveDown(0.2);
    });
  });

  doc.moveDown(0.3);
}

function renderLists(doc, review) {
  renderBulletSection(doc, 'Code Smells', review.codeSmells);
  renderBulletSection(doc, 'Missing Edge Cases', review.missingEdgeCases);
  renderBulletSection(doc, 'Professional Suggestions', review.suggestions);
  renderBulletSection(doc, 'Common Mistakes to Avoid', review.commonMistakes);
  renderBulletSection(doc, 'Interview Questions to Expect', review.interviewQuestions);
  renderBulletSection(doc, 'Practice Problems', review.practiceQuestions);
}

function renderBulletSection(doc, title, items) {
  if (!items || items.length === 0) return;

  ensureSpace(doc, 40);
  sectionTitle(doc, title);
  items.forEach((item) => {
    ensureSpace(doc, 20);
    doc
      .fontSize(9.5)
      .font('Helvetica')
      .fillColor(COLORS.text)
      .text(`•  ${item}`, PAGE_MARGIN + 10, doc.y, { width: 485 });
  });
  doc.moveDown(0.4);
}

function renderExecution(doc, execution) {
  if (!execution || !execution.status) return;

  ensureSpace(doc, 80);
  sectionTitle(doc, 'Execution Result (Judge0)');
  doc
    .fontSize(10)
    .font('Helvetica')
    .fillColor(COLORS.text)
    .text(`Status: ${execution.status}`, PAGE_MARGIN);

  if (execution.timeMs != null || execution.memoryKb != null) {
    const parts = [];
    if (execution.timeMs != null) parts.push(`Time: ${execution.timeMs} ms`);
    if (execution.memoryKb != null) parts.push(`Memory: ${execution.memoryKb} KB`);
    doc.fillColor(COLORS.muted).text(parts.join('   |   '));
  }

  if (execution.stdout) {
    doc.moveDown(0.2).fillColor(COLORS.text).font('Helvetica-Bold').text('stdout:');
    doc.font('Courier').fontSize(8.5).fillColor(COLORS.muted).text(truncate(execution.stdout, 800));
  }
  if (execution.stderr) {
    doc.moveDown(0.2).fillColor(COLORS.text).font('Helvetica-Bold').text('stderr:');
    doc.font('Courier').fontSize(8.5).fillColor(COLORS.bad).text(truncate(execution.stderr, 800));
  }

  doc.moveDown(0.5);
}

function renderCode(doc, analysis) {
  ensureSpace(doc, 100);
  sectionTitle(doc, 'Submitted Code');

  doc
    .font('Courier')
    .fontSize(8)
    .fillColor(COLORS.text)
    .text(truncate(analysis.code, 6000), PAGE_MARGIN, doc.y, {
      width: 495,
      lineGap: 1,
    });
}

function renderFooter(doc) {
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i += 1) {
    doc.switchToPage(range.start + i);
    doc
      .fontSize(8)
      .fillColor(COLORS.muted)
      .font('Helvetica')
      .text(
        `CodeJudge AI  •  Page ${i + 1} of ${range.count}`,
        PAGE_MARGIN,
        doc.page.height - 40,
        { width: 495, align: 'center' }
      );
  }
}

// ---- small layout helpers ----

function sectionTitle(doc, text) {
  doc
    .fontSize(12)
    .font('Helvetica-Bold')
    .fillColor(COLORS.primary)
    .text(text, PAGE_MARGIN, doc.y + 6);
  doc.moveDown(0.2);
}

function drawRule(doc) {
  doc
    .moveDown(0.4)
    .strokeColor(COLORS.border)
    .lineWidth(1)
    .moveTo(PAGE_MARGIN, doc.y)
    .lineTo(545, doc.y)
    .stroke();
  doc.moveDown(0.5);
}

// pdfkit doesn't paginate automatically when you're tracking Y by hand —
// call this before writing a chunk so it can add a page first if the
// chunk wouldn't fit on the current one.
function ensureSpace(doc, neededHeight) {
  const bottom = doc.page.height - doc.page.margins.bottom;
  if (doc.y + neededHeight > bottom) {
    doc.addPage();
  }
}

function truncate(str, max) {
  if (!str) return '';
  return str.length > max ? `${str.slice(0, max)}\n... (truncated)` : str;
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Extremely defensive fallback — review should always exist by the
// time a report is requested, but a 0 is safer to render than `NaN`.
function analysisFallbackScore() {
  return 0;
}

/**
 * @param {import('pdfkit')} doc - a freshly constructed PDFDocument, not yet piped/ended
 * @param {Object} analysis - a plain Analysis document (as returned by Mongoose)
 */
function writeReport(doc, analysis) {
  buildReport(doc, analysis);
}

module.exports = { writeReport };
