import jsPDF from 'jspdf';
import { ProblemStatement } from '../data/problemStatements';

export function generateProblemStatementPDF(item: ProblemStatement, year: '2025' | '2024') {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let currentY = margin;

  // Header Banner Accent (Gradient simulated with blocks)
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Cyan & Indigo accent line
  doc.setFillColor(79, 70, 229); // #4f46e5
  doc.rect(0, 28, pageWidth * 0.6, 2, 'F');
  doc.setFillColor(6, 182, 212); // #06b6d4
  doc.rect(pageWidth * 0.6, 28, pageWidth * 0.4, 2, 'F');

  // Header Text
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('SMART INDIA HACKATHON', margin, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text(`OFFICIAL PROBLEM STATEMENT DOSSIER • SIH ${year} EDITION`, margin, 18);

  // PS ID Badge in Header Top Right
  doc.setFillColor(79, 70, 229);
  doc.roundedRect(pageWidth - margin - 35, 8, 35, 12, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'bold');
  doc.setFontSize(11);
  doc.text(item.id, pageWidth - margin - 17.5, 15.5, { align: 'center' });

  currentY = 40;

  // Metadata Card Box
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, currentY, contentWidth, 32, 3, 3, 'FD');

  // Category Pill
  const isHardware = item.category === 'Hardware';
  if (isHardware) {
    doc.setFillColor(254, 243, 199); // amber-100
    doc.setDrawColor(245, 158, 11); // amber-500
    doc.roundedRect(margin + 5, currentY + 5, 28, 7, 1.5, 1.5, 'FD');
    doc.setTextColor(180, 83, 9); // amber-700
  } else {
    doc.setFillColor(207, 250, 254); // cyan-100
    doc.setDrawColor(6, 182, 212); // cyan-500
    doc.roundedRect(margin + 5, currentY + 5, 28, 7, 1.5, 1.5, 'FD');
    doc.setTextColor(14, 116, 144); // cyan-700
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(item.category.toUpperCase(), margin + 19, currentY + 9.5, { align: 'center' });

  // Organization / Ministry
  doc.setTextColor(100, 116, 139); // slate-500
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('ORGANIZATION / MINISTRY:', margin + 38, currentY + 9.5);

  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  const orgLines = doc.splitTextToSize(item.org, contentWidth - 45);
  doc.text(orgLines, margin + 38, currentY + 15);

  // Problem Statement Title Section
  currentY += 40;
  doc.setTextColor(79, 70, 229);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('PROBLEM TITLE:', margin, currentY);

  currentY += 6;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  const titleLines = doc.splitTextToSize(item.title, contentWidth);
  doc.text(titleLines, margin, currentY);
  currentY += titleLines.length * 6 + 6;

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 8;

  // Description & Scope Section
  doc.setTextColor(79, 70, 229);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('DETAILED PROBLEM DESCRIPTION & SCOPE:', margin, currentY);

  currentY += 6;
  doc.setTextColor(51, 65, 85); // slate-700
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);

  const descLines = doc.splitTextToSize(item.description, contentWidth);
  
  // Print line by line, handling page break if necessary
  for (let i = 0; i < descLines.length; i++) {
    if (currentY > pageHeight - 45) {
      doc.addPage();
      currentY = margin;
      doc.setTextColor(79, 70, 229);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(`DETAILED DESCRIPTION (CONTINUED - ${item.id}):`, margin, currentY);
      currentY += 6;
      doc.setTextColor(51, 65, 85);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
    }
    doc.text(descLines[i], margin, currentY);
    currentY += 5.2;
  }

  currentY += 6;

  // Registration & Guidelines Callout Box
  if (currentY > pageHeight - 55) {
    doc.addPage();
    currentY = margin;
  }

  doc.setFillColor(241, 245, 249); // slate-100
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(0.8);
  doc.roundedRect(margin, currentY, contentWidth, 34, 2, 2, 'FD');

  doc.setTextColor(79, 70, 229);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('REGISTRATION GUIDELINES & SUBMISSION INFO', margin + 5, currentY + 6);

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('• Deadline: 26 August 2026 (23:59 IST)', margin + 5, currentY + 12);
  doc.text('• Submission rule: Team leader must register the team on the official portal.', margin + 5, currentY + 17);
  doc.text('• Registration Portal: https://forms.gle/g37bqhU9UHZQpHqe8', margin + 5, currentY + 22);
  doc.text('• SIH 2026 Community: https://chat.whatsapp.com/Lv5nUUX88Gu5kW5FMBYRJD', margin + 5, currentY + 27);

  // Footer on all pages
  const totalPages = doc.internal.pages.length - 1;
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setTextColor(148, 163, 184);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text('SIH Vault • Smart India Hackathon Winning Problem Statement Dossier', margin, pageHeight - 7);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 7, { align: 'right' });
  }

  // Save the PDF
  const safeFilename = `${item.id}_SIH_${year}_Dossier.pdf`.replace(/[^a-zA-Z0-9._-]/g, '_');
  doc.save(safeFilename);
}
