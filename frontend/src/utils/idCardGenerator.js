import jsPDF from 'jspdf';

// School Configuration (Easy to customize)
const SCHOOL_CONFIG = {
  name: 'MNIT JAIPUR',
  fullName: 'Malaviya National Institute of Technology, Jaipur',
  subtitle: '(An Institute of National Importance, Established by Ministry of Education)',
  address: 'J.L.N. Marg, Jaipur City, India-302017',
  validUpto: '30-06-2025',
  academicYear: '2024-2029',
};

// Generate Single Student ID Card
export const generateStudentIDCard = (student) => {
  // Vertical ID card size (similar to real ones)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [54, 86], // ISO standard ID card size (vertical)
  });

  const w = 54; // Width
  const h = 86; // Height

  drawIDCard(doc, student, 0, 0, w, h);

  doc.save(`ID_Card_${student.name?.replace(/\s+/g, '_')}.pdf`);
};

// Generate Bulk ID Cards (Multiple per page)
export const generateBulkIDCards = (students) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const cardW = 54;
  const cardH = 86;
  const marginX = 8;
  const marginY = 8;
  const gapX = 6;
  const gapY = 6;
  const cardsPerRow = 3;
  const cardsPerCol = 3;
  const cardsPerPage = cardsPerRow * cardsPerCol;

  students.forEach((student, index) => {
    const positionOnPage = index % cardsPerPage;
    const row = Math.floor(positionOnPage / cardsPerRow);
    const col = positionOnPage % cardsPerRow;

    if (positionOnPage === 0 && index > 0) {
      doc.addPage();
    }

    const x = marginX + col * (cardW + gapX);
    const y = marginY + row * (cardH + gapY);

    drawIDCard(doc, student, x, y, cardW, cardH);
  });

  doc.save(`ID_Cards_${Date.now()}.pdf`);
};

// Main drawing function for ID Card
const drawIDCard = (doc, student, x, y, w, h) => {
  // ============================================
  // 1. CARD BORDER (Outer)
  // ============================================
  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.3);
  doc.rect(x, y, w, h);

  // ============================================
  // 2. TOP BANNER (Saffron/Orange like Indian institutions)
  // ============================================
  doc.setFillColor(255, 153, 51); // Saffron color
  doc.rect(x, y, w, 4, 'F');

  // ============================================
  // 3. SCHOOL LOGO AREA (Circle)
  // ============================================
  doc.setFillColor(255, 255, 255);
  doc.circle(x + w / 2, y + 9, 4, 'F');
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.2);
  doc.circle(x + w / 2, y + 9, 4);
  
  // Logo Symbol (Graduation cap emoji as text)
  doc.setTextColor(255, 153, 51);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('🎓', x + w / 2, y + 10, { align: 'center' });

  // ============================================
  // 4. SCHOOL NAME (Hindi/English style)
  // ============================================
  doc.setTextColor(20, 40, 100); // Dark Blue
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text(SCHOOL_CONFIG.name, x + w / 2, y + 16, { align: 'center' });

  doc.setTextColor(50, 50, 50);
  doc.setFontSize(5);
  doc.setFont('helvetica', 'normal');
  doc.text(SCHOOL_CONFIG.fullName, x + w / 2, y + 19, { align: 'center' });

  // ============================================
  // 5. SUBTITLE
  // ============================================
  doc.setFontSize(3.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(80, 80, 80);
  const subtitleLines = doc.splitTextToSize(SCHOOL_CONFIG.subtitle, w - 4);
  doc.text(subtitleLines, x + w / 2, y + 22, { align: 'center' });

  doc.setFontSize(4);
  doc.setFont('helvetica', 'normal');
  doc.text(SCHOOL_CONFIG.address, x + w / 2, y + 26, { align: 'center' });

  // ============================================
  // 6. BLUE BAR (Identity Card label)
  // ============================================
  doc.setFillColor(30, 64, 175); // Blue
  doc.rect(x + 2, y + 28, w - 4, 4, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('IDENTITY CARD', x + w / 2, y + 31, { align: 'center' });

  // ============================================
  // 7. PHOTO PLACEHOLDER (Top Right)
  // ============================================
  const photoX = x + w - 18;
  const photoY = y + 34;
  const photoW = 16;
  const photoH = 20;

  // Photo border
  doc.setDrawColor(150, 150, 150);
  doc.setLineWidth(0.3);
  doc.setFillColor(240, 240, 240);
  doc.rect(photoX, photoY, photoW, photoH, 'FD');

  // Photo placeholder text
  doc.setTextColor(150, 150, 150);
  doc.setFontSize(4);
  doc.setFont('helvetica', 'normal');
  doc.text('PHOTO', photoX + photoW / 2, photoY + photoH / 2, { align: 'center' });

  // ============================================
  // 8. STUDENT DETAILS (Left side, table-like)
  // ============================================
  const detailsStartY = y + 35;
  const labelX = x + 2;
  const valueX = x + 14;
  const colonX = x + 13;
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(4.5);
  
  let currentY = detailsStartY;
  const lineHeight = 3.5;

  // Helper function to add a detail row
  const addDetail = (label, value) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label, labelX, currentY);
    doc.text(':', colonX, currentY);
    doc.setFont('helvetica', 'normal');
    
    // Truncate if too long
    let displayValue = String(value || 'N/A');
    if (displayValue.length > 14) {
      displayValue = displayValue.substring(0, 13) + '..';
    }
    doc.text(displayValue, valueX, currentY);
    currentY += lineHeight;
  };

  addDetail('Name', student.name);
  addDetail('ID No.', student.enrollmentNumber);
  addDetail('Class', `${student.class || 'N/A'}-${student.section || ''}`);
  addDetail('Roll No.', student.rollNumber);
  addDetail('Gender', student.gender);
  addDetail('Blood', student.bloodGroup || 'N/A');
  
  if (student.dateOfBirth) {
    const dob = new Date(student.dateOfBirth);
    const dobStr = `${dob.getDate().toString().padStart(2, '0')}-${(dob.getMonth() + 1).toString().padStart(2, '0')}-${dob.getFullYear()}`;
    addDetail('D.O.B.', dobStr);
  }

  if (student.fatherName) {
    addDetail('Father', student.fatherName);
  }

  // Valid Upto
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(200, 0, 0);
  doc.text('Valid Upto', labelX, currentY);
  doc.text(':', colonX, currentY);
  doc.setFont('helvetica', 'normal');
  doc.text(SCHOOL_CONFIG.validUpto, valueX, currentY);

  // ============================================
  // 9. SIGNATURE SECTION (Bottom)
  // ============================================
  const sigY = y + h - 12;
  
  // Signature line
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.2);
  doc.line(x + w - 22, sigY, x + w - 4, sigY);
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(4);
  doc.setFont('helvetica', 'italic');
  doc.text('Principal', x + w - 13, sigY + 2, { align: 'center' });
  
  doc.setFontSize(3.5);
  doc.setFont('helvetica', 'normal');
  doc.text("Director/Principal", x + w - 13, sigY + 4, { align: 'center' });

  // ============================================
  // 10. BOTTOM BANNER (Green - Indian flag style)
  // ============================================
  doc.setFillColor(19, 136, 8); // Green
  doc.rect(x, y + h - 4, w, 4, 'F');

  // Academic Year at bottom
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(4);
  doc.setFont('helvetica', 'bold');
  doc.text(`Academic Year: ${SCHOOL_CONFIG.academicYear}`, x + w / 2, y + h - 1.5, { align: 'center' });
};

// Generate Teacher ID Card (Bonus!)
export const generateTeacherIDCard = (teacher) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [54, 86],
  });

  const w = 54;
  const h = 86;
  const x = 0, y = 0;

  // Border
  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.3);
  doc.rect(x, y, w, h);

  // Top banner - Blue for teachers
  doc.setFillColor(30, 64, 175);
  doc.rect(x, y, w, 4, 'F');

  // Logo circle
  doc.setFillColor(255, 255, 255);
  doc.circle(x + w / 2, y + 9, 4, 'F');
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.2);
  doc.circle(x + w / 2, y + 9, 4);
  
  doc.setTextColor(30, 64, 175);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('🎓', x + w / 2, y + 10, { align: 'center' });

  // School name
  doc.setTextColor(20, 40, 100);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text(SCHOOL_CONFIG.name, x + w / 2, y + 16, { align: 'center' });

  doc.setTextColor(50, 50, 50);
  doc.setFontSize(5);
  doc.setFont('helvetica', 'normal');
  doc.text(SCHOOL_CONFIG.fullName, x + w / 2, y + 19, { align: 'center' });

  // Subtitle
  doc.setFontSize(3.5);
  doc.setFont('helvetica', 'italic');
  const subtitleLines = doc.splitTextToSize(SCHOOL_CONFIG.subtitle, w - 4);
  doc.text(subtitleLines, x + w / 2, y + 22, { align: 'center' });

  doc.setFontSize(4);
  doc.text(SCHOOL_CONFIG.address, x + w / 2, y + 26, { align: 'center' });

  // Teacher label
  doc.setFillColor(220, 38, 38);
  doc.rect(x + 2, y + 28, w - 4, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('FACULTY ID CARD', x + w / 2, y + 31, { align: 'center' });

  // Photo
  const photoX = x + w - 18;
  const photoY = y + 34;
  doc.setDrawColor(150, 150, 150);
  doc.setFillColor(240, 240, 240);
  doc.rect(photoX, photoY, 16, 20, 'FD');
  doc.setTextColor(150, 150, 150);
  doc.setFontSize(4);
  doc.text('PHOTO', photoX + 8, photoY + 10, { align: 'center' });

  // Details
  let currentY = y + 35;
  const labelX = x + 2;
  const valueX = x + 14;
  const colonX = x + 13;
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(4.5);

  const addDetail = (label, value) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label, labelX, currentY);
    doc.text(':', colonX, currentY);
    doc.setFont('helvetica', 'normal');
    let displayValue = String(value || 'N/A');
    if (displayValue.length > 14) {
      displayValue = displayValue.substring(0, 13) + '..';
    }
    doc.text(displayValue, valueX, currentY);
    currentY += 3.5;
  };

  addDetail('Name', teacher.name);
  addDetail('Emp. ID', teacher.employeeId);
  addDetail('Designation', 'Teacher');
  addDetail('Subjects', teacher.subjects?.join(', ').substring(0, 14));
  addDetail('Qualif.', teacher.qualification);
  addDetail('Exp.', `${teacher.experience} years`);
  if (teacher.phone) addDetail('Phone', teacher.phone);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(200, 0, 0);
  doc.text('Valid Upto', labelX, currentY);
  doc.text(':', colonX, currentY);
  doc.setFont('helvetica', 'normal');
  doc.text(SCHOOL_CONFIG.validUpto, valueX, currentY);

  // Signature
  const sigY = y + h - 12;
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.2);
  doc.line(x + w - 22, sigY, x + w - 4, sigY);
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(4);
  doc.setFont('helvetica', 'italic');
  doc.text('Principal', x + w - 13, sigY + 2, { align: 'center' });

  // Bottom banner
  doc.setFillColor(19, 136, 8);
  doc.rect(x, y + h - 4, w, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(4);
  doc.setFont('helvetica', 'bold');
  doc.text(`Academic Year: ${SCHOOL_CONFIG.academicYear}`, x + w / 2, y + h - 1.5, { align: 'center' });

  doc.save(`Teacher_ID_${teacher.name?.replace(/\s+/g, '_')}.pdf`);
};