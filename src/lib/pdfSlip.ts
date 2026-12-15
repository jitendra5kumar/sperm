import { APP_CONFIG } from '../config/appConfig';
import type { SubmissionReceipt } from '../types/donor';

export async function downloadAcknowledgementPdf(
  receipt: SubmissionReceipt
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // Header Banner
  doc.setFillColor(2, 132, 199); // sky-600
  doc.roundedRect(14, 14, pageWidth - 28, 28, 4, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(APP_CONFIG.brand.name, 20, 26);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Donor Registration & Fee Acknowledgement Slip', 20, 34);

  y = 54;

  // Registration ID & Timestamp Box
  doc.setFillColor(240, 249, 255);
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(14, y - 6, pageWidth - 28, 22, 3, 3, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Registration ID: ${receipt.registrationCode}`, 20, y + 2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const formattedDate = new Date(receipt.submittedAtIso).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  doc.text(`Submitted On: ${formattedDate}`, 20, y + 10);
  doc.text(`Status: ${receipt.registrationStatus}`, pageWidth - 20, y + 2, {
    align: 'right',
  });

  y += 28;

  // Donor Details Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(2, 132, 199);
  doc.text('Donor Information', 14, y);
  y += 3;
  doc.setDrawColor(226, 232, 240);
  doc.line(14, y, pageWidth - 14, y);
  y += 8;

  const drawRow = (label: string, value: string, boldValue = false) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(label, 16, y);

    doc.setFont('helvetica', boldValue ? 'bold' : 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(value, pageWidth - 16, y, { align: 'right' });
    y += 8;
  };

  drawRow('Donor Name', receipt.donorName, true);
  drawRow('Email Address', receipt.email);
  drawRow('Mobile Number', receipt.phone);

  y += 6;

  // Donor Plan, Payout & Registration Fee Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(2, 132, 199);
  doc.text('Donor Plan, Payout & Registration Fee Summary', 14, y);
  y += 3;
  doc.line(14, y, pageWidth - 14, y);
  y += 8;

  drawRow('Selected Donor Plan', `${receipt.packageName} Plan`, true);
  drawRow('Committed Sample Quantity', `${receipt.sampleCount} Samples`);
  drawRow(
    'Donor Payout Rate',
    `INR ${receipt.payoutPerSample.toLocaleString('en-IN')} per approved sample`
  );
  drawRow(
    'Estimated Donor Payout (You Will Receive)',
    `INR ${receipt.estimatedDonorPayout.toLocaleString('en-IN')}`,
    true
  );
  drawRow(
    'One-Time Registration Charge',
    `INR ${receipt.registrationFee.toLocaleString('en-IN')}`
  );
  drawRow(
    `GST (${receipt.gstRatePercent}%)`,
    `INR ${receipt.gstAmount.toLocaleString('en-IN')}`
  );
  drawRow(
    'Total Registration Fee Paid',
    `INR ${receipt.totalAmount.toLocaleString('en-IN')}`,
    true
  );
  drawRow('UPI Transaction ID / UTR', receipt.transactionId, true);
  drawRow('Payment Verification Status', receipt.paymentStatus);

  y += 8;

  // Verification Timeline Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, y, pageWidth - 28, 22, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Next Steps:', 20, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    'We will verify your registration fee payment and contact you within 24-48 hours to schedule screening.',
    20,
    y + 15
  );

  y += 34;

  // Confidentiality & Legal Disclaimer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const splitDisclaimer = doc.splitTextToSize(
    `${APP_CONFIG.disclaimer} Support: ${APP_CONFIG.brand.supportEmail} | ${APP_CONFIG.brand.supportPhone}`,
    pageWidth - 28
  );
  doc.text(splitDisclaimer, 14, y);

  doc.save(`Donor-Slip-${receipt.registrationCode}.pdf`);
}
