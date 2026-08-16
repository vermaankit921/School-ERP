import jsPDF from 'jspdf';

const SCHOOL_INFO = {
  name: 'SCHOOL ERP ACADEMY',
  fullName: 'A Premier Educational Institution',
  address: 'J.L.N. Marg, Education City, India - 302017',
  phone: '+91-9999999999',
  email: 'info@schoolerp.com',
  website: 'www.schoolerp.com',
  affiliation: 'Affiliated to CBSE, New Delhi',
  recognition: 'Recognized by Govt. of India',
};

// Add common header to all certificates
const addHeader = (doc) => {
  // Border
  doc.setDrawColor(180, 50, 50);
  doc.setLineWidth(2);
  doc.rect(10, 10, 190, 277);
  
  doc.setLineWidth(0.5);
  doc.rect(13, 13, 184, 271);

  // Top decorative element
  doc.setFillColor(180, 50, 50);
  doc.rect(13, 13, 184, 4, 'F');

  // Logo placeholder (circle)
  doc.setFillColor(255, 255, 255);
  doc.circle(105, 32, 12, 'F');
  doc.setDrawColor(180, 50, 50);
  doc.setLineWidth(0.5);
  doc.circle(105, 32, 12);
  doc.setTextColor(180, 50, 50);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('🎓', 105, 35, { align: 'center' });

  // School Name
  doc.setTextColor(20, 40, 100);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(SCHOOL_INFO.name, 105, 55, { align: 'center' });

  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(SCHOOL_INFO.fullName, 105, 62, { align: 'center' });

  doc.setFontSize(9);
  doc.text(SCHOOL_INFO.affiliation, 105, 68, { align: 'center' });
  doc.text(SCHOOL_INFO.address, 105, 73, { align: 'center' });
  doc.text(`📞 ${SCHOOL_INFO.phone}  |  ✉️ ${SCHOOL_INFO.email}`, 105, 78, { align: 'center' });

  // Divider line
  doc.setDrawColor(180, 50, 50);
  doc.setLineWidth(0.5);
  doc.line(30, 82, 180, 82);
};

// Add common footer
const addFooter = (doc, certificateNumber) => {
  // Signature lines
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.3);
  doc.line(30, 230, 80, 230);
  doc.line(130, 230, 180, 230);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Class Teacher', 55, 235, { align: 'center' });
  doc.text('Principal', 155, 235, { align: 'center' });

  // Date & Certificate Number
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Certificate No: ${certificateNumber}`, 20, 250);
  doc.text(`Date of Issue: ${new Date().toLocaleDateString()}`, 20, 255);
  doc.text(`Place: Education City`, 20, 260);

  // School seal placeholder
  doc.setDrawColor(180, 50, 50);
  doc.setLineWidth(0.3);
  doc.circle(165, 255, 12);
  doc.setTextColor(180, 50, 50);
  doc.setFontSize(7);
  doc.text('SCHOOL', 165, 252, { align: 'center' });
  doc.text('SEAL', 165, 256, { align: 'center' });

  // Bottom decoration
  doc.setFillColor(180, 50, 50);
  doc.rect(13, 280, 184, 4, 'F');
};

// 1. BONAFIDE CERTIFICATE
export const generateBonafideCertificate = (student, additionalInfo = {}) => {
  const doc = new jsPDF();
  addHeader(doc);

  const certNumber = `BC${Date.now().toString().slice(-8)}`;

  // Title
  doc.setTextColor(180, 50, 50);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('BONAFIDE CERTIFICATE', 105, 100, { align: 'center' });

  // Underline
  doc.setDrawColor(180, 50, 50);
  doc.setLineWidth(0.5);
  doc.line(65, 102, 145, 102);

  // Certificate body
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');

  const text = `This is to certify that Mr./Ms. ${student.name}, son/daughter of ${student.fatherName || 'N/A'}, is a bonafide student of our school. He/She is currently studying in Class ${student.class} - Section ${student.section}, bearing Enrollment Number ${student.enrollmentNumber} and Roll Number ${student.rollNumber}.`;

  const lines = doc.splitTextToSize(text, 160);
  doc.text(lines, 20, 115, { lineHeightFactor: 1.8 });

  const purposeText = `This certificate is issued for the purpose of ${additionalInfo.purpose || 'general use'} at the request of the student/parent.`;
  const purposeLines = doc.splitTextToSize(purposeText, 160);
  doc.text(purposeLines, 20, 160, { lineHeightFactor: 1.8 });

  const confirmText = `We wish him/her all success in his/her future endeavors.`;
  doc.text(confirmText, 20, 185);

  // Student details box
  doc.setFillColor(245, 245, 245);
  doc.rect(20, 195, 170, 25, 'F');
  doc.setDrawColor(180, 180, 180);
  doc.rect(20, 195, 170, 25);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Student Details:', 25, 202);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${student.name}`, 25, 208);
  doc.text(`DOB: ${student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : 'N/A'}`, 25, 213);
  doc.text(`Class: ${student.class}-${student.section}`, 110, 208);
  doc.text(`Roll: ${student.rollNumber}`, 110, 213);

  addFooter(doc, certNumber);
  doc.save(`Bonafide_${student.name?.replace(/\s+/g, '_')}_${certNumber}.pdf`);
};

// 2. CHARACTER CERTIFICATE
export const generateCharacterCertificate = (student, additionalInfo = {}) => {
  const doc = new jsPDF();
  addHeader(doc);

  const certNumber = `CC${Date.now().toString().slice(-8)}`;

  doc.setTextColor(180, 50, 50);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('CHARACTER CERTIFICATE', 105, 100, { align: 'center' });

  doc.setDrawColor(180, 50, 50);
  doc.setLineWidth(0.5);
  doc.line(60, 102, 150, 102);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');

  const text = `This is to certify that Mr./Ms. ${student.name}, son/daughter of ${student.fatherName || 'N/A'}, was a student of this school from ${additionalInfo.fromDate || 'N/A'} to ${additionalInfo.toDate || new Date().toLocaleDateString()}. During his/her stay in the school, his/her conduct and character have been found to be ${additionalInfo.conduct || 'EXCELLENT'}.`;

  const lines = doc.splitTextToSize(text, 160);
  doc.text(lines, 20, 115, { lineHeightFactor: 1.8 });

  const additional = `He/She has actively participated in academic as well as co-curricular activities of the school. To the best of our knowledge, he/she bears a good moral character and we have no objection in his/her admission to any other educational institution.`;
  const addLines = doc.splitTextToSize(additional, 160);
  doc.text(addLines, 20, 155, { lineHeightFactor: 1.8 });

  doc.text(`We wish him/her all success in his/her future endeavors.`, 20, 195);

  // Details
  doc.setFillColor(245, 245, 245);
  doc.rect(20, 205, 170, 18, 'F');
  doc.setDrawColor(180, 180, 180);
  doc.rect(20, 205, 170, 18);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`Enrollment No: ${student.enrollmentNumber}`, 25, 212);
  doc.text(`Class: ${student.class}-${student.section}`, 110, 212);
  doc.text(`Roll No: ${student.rollNumber}`, 25, 218);
  doc.text(`Conduct: ${additionalInfo.conduct || 'EXCELLENT'}`, 110, 218);

  addFooter(doc, certNumber);
  doc.save(`Character_${student.name?.replace(/\s+/g, '_')}_${certNumber}.pdf`);
};

// 3. TRANSFER CERTIFICATE (TC)
export const generateTransferCertificate = (student, additionalInfo = {}) => {
  const doc = new jsPDF();
  addHeader(doc);

  const certNumber = `TC${Date.now().toString().slice(-8)}`;

  doc.setTextColor(180, 50, 50);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('TRANSFER CERTIFICATE', 105, 100, { align: 'center' });

  doc.setDrawColor(180, 50, 50);
  doc.setLineWidth(0.5);
  doc.line(60, 102, 150, 102);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);

  // TC Number
  doc.setFont('helvetica', 'bold');
  doc.text(`T.C. No: ${certNumber}`, 20, 112);
  doc.text(`Admission No: ${student.enrollmentNumber}`, 130, 112);

  // Form fields
  const fields = [
    { label: '1. Name of the Pupil', value: student.name },
    { label: "2. Father's Name", value: student.fatherName || 'N/A' },
    { label: "3. Mother's Name", value: student.motherName || 'N/A' },
    { label: '4. Date of Birth', value: student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : 'N/A' },
    { label: '5. Date of Admission', value: student.admissionDate ? new Date(student.admissionDate).toLocaleDateString() : 'N/A' },
    { label: '6. Class in which studying', value: `${student.class} - ${student.section}` },
    { label: '7. Roll Number', value: student.rollNumber?.toString() || 'N/A' },
    { label: '8. Nationality', value: student.nationality || 'Indian' },
    { label: '9. Religion', value: student.religion || 'N/A' },
    { label: '10. Category', value: student.category || 'General' },
    { label: '11. Whether qualified for promotion', value: additionalInfo.promoted || 'YES' },
    { label: '12. Reason for leaving', value: additionalInfo.reason || 'Parents\' Request' },
    { label: '13. Date of leaving', value: additionalInfo.leavingDate || new Date().toLocaleDateString() },
    { label: '14. Conduct', value: additionalInfo.conduct || 'EXCELLENT' },
  ];

  let y = 122;
  doc.setFontSize(9);
  fields.forEach(field => {
    doc.setFont('helvetica', 'bold');
    doc.text(field.label + ':', 20, y);
    doc.setFont('helvetica', 'normal');
    doc.text(field.value, 90, y);
    y += 7;
  });

  addFooter(doc, certNumber);
  doc.save(`TC_${student.name?.replace(/\s+/g, '_')}_${certNumber}.pdf`);
};

// 4. MIGRATION CERTIFICATE
export const generateMigrationCertificate = (student, additionalInfo = {}) => {
  const doc = new jsPDF();
  addHeader(doc);

  const certNumber = `MC${Date.now().toString().slice(-8)}`;

  doc.setTextColor(180, 50, 50);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('MIGRATION CERTIFICATE', 105, 100, { align: 'center' });

  doc.setDrawColor(180, 50, 50);
  doc.setLineWidth(0.5);
  doc.line(60, 102, 150, 102);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');

  const text = `This is to certify that Mr./Ms. ${student.name}, son/daughter of ${student.fatherName || 'N/A'}, having Enrollment Number ${student.enrollmentNumber}, has been a student of this school. He/She has successfully completed Class ${student.class} in the academic year ${additionalInfo.academicYear || '2024-2025'}.`;

  const lines = doc.splitTextToSize(text, 160);
  doc.text(lines, 20, 115, { lineHeightFactor: 1.8 });

  const reason = `He/She is hereby granted Migration Certificate to enable him/her to seek admission in another school/institution.`;
  const reasonLines = doc.splitTextToSize(reason, 160);
  doc.text(reasonLines, 20, 160, { lineHeightFactor: 1.8 });

  doc.text(`We wish him/her all the best in his/her future studies.`, 20, 190);

  addFooter(doc, certNumber);
  doc.save(`Migration_${student.name?.replace(/\s+/g, '_')}_${certNumber}.pdf`);
};

// 5. FEE CERTIFICATE
export const generateFeeCertificate = (student, feesData = []) => {
  const doc = new jsPDF();
  addHeader(doc);

  const certNumber = `FC${Date.now().toString().slice(-8)}`;

  doc.setTextColor(180, 50, 50);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('FEE PAYMENT CERTIFICATE', 105, 100, { align: 'center' });

  doc.setDrawColor(180, 50, 50);
  doc.setLineWidth(0.5);
  doc.line(50, 102, 160, 102);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');

  const text = `This is to certify that Mr./Ms. ${student.name}, Class ${student.class}-${student.section}, Roll No. ${student.rollNumber}, Enrollment No. ${student.enrollmentNumber}, has paid the following fees:`;
  const lines = doc.splitTextToSize(text, 160);
  doc.text(lines, 20, 115);

  // Fee Table
  let y = 140;
  
  // Table header
  doc.setFillColor(180, 50, 50);
  doc.rect(20, y, 170, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Fee Type', 25, y + 5);
  doc.text('Amount (₹)', 90, y + 5);
  doc.text('Payment Date', 125, y + 5);
  doc.text('Receipt No', 165, y + 5);

  y += 10;
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');

  let totalAmount = 0;
  feesData.forEach(fee => {
    if (fee.status === 'paid') {
      doc.text(fee.feeType.toUpperCase(), 25, y);
      doc.text(`Rs. ${fee.amount}`, 90, y);
      doc.text(fee.paidDate ? new Date(fee.paidDate).toLocaleDateString() : 'N/A', 125, y);
      doc.text(fee.receiptNumber || 'N/A', 165, y);
      totalAmount += fee.amount;
      y += 7;
    }
  });

  // Total
  doc.setDrawColor(180, 50, 50);
  doc.line(20, y, 190, y);
  y += 2;
  doc.setFillColor(245, 245, 245);
  doc.rect(20, y, 170, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL AMOUNT PAID', 25, y + 5);
  doc.text(`Rs. ${totalAmount}`, 90, y + 5);

  addFooter(doc, certNumber);
  doc.save(`Fee_Certificate_${student.name?.replace(/\s+/g, '_')}_${certNumber}.pdf`);
};