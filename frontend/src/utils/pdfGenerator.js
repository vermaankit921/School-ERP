import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateReportCard = (student, results, summary) => {
  const doc = new jsPDF();

  // Header - School Info
  doc.setFillColor(59, 130, 246);
  doc.rect(0, 0, 210, 35, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('SCHOOL ERP', 105, 15, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('123 Education Street, Knowledge City', 105, 22, { align: 'center' });
  doc.text('Phone: +91-XXXXXXXXXX | Email: info@schoolerp.com', 105, 28, { align: 'center' });

  // Report Card Title
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('STUDENT REPORT CARD', 105, 48, { align: 'center' });
  
  doc.setDrawColor(59, 130, 246);
  doc.setLineWidth(0.5);
  doc.line(70, 50, 140, 50);

  // Student Information Box
  doc.setFillColor(249, 250, 251);
  doc.rect(15, 58, 180, 35, 'F');
  doc.setDrawColor(229, 231, 235);
  doc.rect(15, 58, 180, 35, 'S');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Student Name:', 20, 65);
  doc.setFont('helvetica', 'normal');
  doc.text(student.name || 'N/A', 55, 65);

  doc.setFont('helvetica', 'bold');
  doc.text('Class:', 20, 73);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.class || 'N/A'} - ${student.section || 'N/A'}`, 55, 73);

  doc.setFont('helvetica', 'bold');
  doc.text('Roll Number:', 20, 81);
  doc.setFont('helvetica', 'normal');
  doc.text(String(student.rollNumber || 'N/A'), 55, 81);

  doc.setFont('helvetica', 'bold');
  doc.text('Enrollment No:', 20, 89);
  doc.setFont('helvetica', 'normal');
  doc.text(student.enrollmentNumber || 'N/A', 55, 89);

  doc.setFont('helvetica', 'bold');
  doc.text('Academic Year:', 120, 65);
  doc.setFont('helvetica', 'normal');
  doc.text('2024-2025', 155, 65);

  doc.setFont('helvetica', 'bold');
  doc.text('Date of Issue:', 120, 73);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date().toLocaleDateString(), 155, 73);

  doc.setFont('helvetica', 'bold');
  doc.text('Email:', 120, 81);
  doc.setFont('helvetica', 'normal');
  doc.text(student.email || 'N/A', 155, 81);

  // Results Table
  const tableData = results.map(r => [
    r.exam?.name || 'N/A',
    r.exam?.subject || 'N/A',
    r.exam?.examType?.replace('_', ' ').toUpperCase() || 'N/A',
    `${r.marksObtained}/${r.totalMarks}`,
    `${r.percentage}%`,
    r.grade || 'N/A',
    r.status?.toUpperCase() || 'N/A',
  ]);

  autoTable(doc, {
    startY: 100,
    head: [['Exam', 'Subject', 'Type', 'Marks', 'Percentage', 'Grade', 'Status']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 9,
    },
    alternateRowStyles: {
      fillColor: [249, 250, 251],
    },
    columnStyles: {
      0: { cellWidth: 30 },
      1: { cellWidth: 25 },
      2: { cellWidth: 25 },
      3: { cellWidth: 20, halign: 'center' },
      4: { cellWidth: 25, halign: 'center' },
      5: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
      6: { cellWidth: 25, halign: 'center' },
    },
  });

  // Summary Box
  const finalY = doc.lastAutoTable.finalY + 10;
  
  doc.setFillColor(59, 130, 246);
  doc.rect(15, finalY, 180, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('OVERALL PERFORMANCE SUMMARY', 105, finalY + 5.5, { align: 'center' });

  doc.setTextColor(0, 0, 0);
  doc.setFillColor(249, 250, 251);
  doc.rect(15, finalY + 8, 180, 35, 'F');
  doc.setDrawColor(229, 231, 235);
  doc.rect(15, finalY + 8, 180, 35, 'S');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Total Exams:', 20, finalY + 17);
  doc.setFont('helvetica', 'normal');
  doc.text(String(summary.total || 0), 60, finalY + 17);

  doc.setFont('helvetica', 'bold');
  doc.text('Total Marks Obtained:', 20, finalY + 25);
  doc.setFont('helvetica', 'normal');
  doc.text(`${summary.obtained || 0} / ${summary.totalMarks || 0}`, 60, finalY + 25);

  doc.setFont('helvetica', 'bold');
  doc.text('Overall Percentage:', 20, finalY + 33);
  doc.setFont('helvetica', 'normal');
  doc.text(`${summary.overallPercentage || 0}%`, 60, finalY + 33);

  doc.setFont('helvetica', 'bold');
  doc.text('Passed:', 120, finalY + 17);
  doc.setTextColor(34, 197, 94);
  doc.setFont('helvetica', 'normal');
  doc.text(String(summary.passed || 0), 145, finalY + 17);

  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.text('Failed:', 120, finalY + 25);
  doc.setTextColor(239, 68, 68);
  doc.setFont('helvetica', 'normal');
  doc.text(String(summary.failed || 0), 145, finalY + 25);

  // Overall Grade
  const overallGrade = getOverallGrade(summary.overallPercentage);
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.text('Overall Grade:', 120, finalY + 33);
  doc.setFontSize(14);
  doc.setTextColor(...getGradeColor(overallGrade));
  doc.text(overallGrade, 150, finalY + 33);

  // Footer
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.text('This is a computer-generated report card and does not require a signature.', 105, 280, { align: 'center' });
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 105, 285, { align: 'center' });

  // Signature placeholders
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');
  doc.line(30, 265, 80, 265);
  doc.text('Class Teacher', 55, 270, { align: 'center' });

  doc.line(130, 265, 180, 265);
  doc.text('Principal', 155, 270, { align: 'center' });

  // Save PDF
  doc.save(`Report_Card_${student.name?.replace(/\s+/g, '_')}_${Date.now()}.pdf`);
};

const getOverallGrade = (percentage) => {
  const p = parseFloat(percentage);
  if (p >= 90) return 'A+';
  if (p >= 80) return 'A';
  if (p >= 70) return 'B+';
  if (p >= 60) return 'B';
  if (p >= 50) return 'C+';
  if (p >= 40) return 'C';
  if (p >= 35) return 'D';
  return 'F';
};

const getGradeColor = (grade) => {
  const colors = {
    'A+': [34, 197, 94], 'A': [34, 197, 94],
    'B+': [59, 130, 246], 'B': [59, 130, 246],
    'C+': [234, 179, 8], 'C': [234, 179, 8],
    'D': [249, 115, 22], 'F': [239, 68, 68],
  };
  return colors[grade] || [0, 0, 0];
};

// Generate Fee Receipt PDF
export const generateFeeReceipt = (fee, student) => {
  const doc = new jsPDF();

  // Header
  doc.setFillColor(34, 197, 94);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('FEE RECEIPT', 105, 18, { align: 'center' });

  // School Name
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.text('SCHOOL ERP', 105, 45, { align: 'center' });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('123 Education Street, Knowledge City', 105, 52, { align: 'center' });

  // Receipt details
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Receipt No: ${fee.receiptNumber}`, 20, 70);
  doc.text(`Date: ${new Date(fee.paidDate || fee.createdAt).toLocaleDateString()}`, 130, 70);

  // Student info
  doc.setDrawColor(0, 0, 0);
  doc.line(20, 75, 190, 75);
  
  doc.setFontSize(10);
  doc.text('Student Name:', 20, 85);
  doc.setFont('helvetica', 'normal');
  doc.text(student?.user?.name || 'N/A', 60, 85);

  doc.setFont('helvetica', 'bold');
  doc.text('Class:', 20, 93);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student?.class?.name || 'N/A'} - ${student?.section || 'N/A'}`, 60, 93);

  doc.setFont('helvetica', 'bold');
  doc.text('Enrollment:', 20, 101);
  doc.setFont('helvetica', 'normal');
  doc.text(student?.enrollmentNumber || 'N/A', 60, 101);

  doc.line(20, 110, 190, 110);

  // Fee details table
  autoTable(doc, {
    startY: 115,
    head: [['Description', 'Amount']],
    body: [
      [`${fee.feeType?.toUpperCase()} FEE`, `Rs. ${fee.amount}`],
      ['Discount', `Rs. ${fee.discount || 0}`],
      ['Fine', `Rs. ${fee.fine || 0}`],
      [{ content: 'TOTAL', styles: { fontStyle: 'bold' } },
       { content: `Rs. ${fee.amount + (fee.fine || 0) - (fee.discount || 0)}`, styles: { fontStyle: 'bold' } }],
    ],
    theme: 'grid',
    headStyles: { fillColor: [34, 197, 94], textColor: 255 },
  });

  const finalY = doc.lastAutoTable.finalY + 10;

  // Payment Status
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Payment Status: ${fee.status?.toUpperCase()}`, 20, finalY);
  doc.text(`Payment Method: ${fee.paymentMethod?.toUpperCase() || 'N/A'}`, 20, finalY + 8);
  if (fee.transactionId) {
    doc.text(`Transaction ID: ${fee.transactionId}`, 20, finalY + 16);
  }

  // Footer
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('This is a computer-generated receipt.', 105, 280, { align: 'center' });

  doc.save(`Fee_Receipt_${fee.receiptNumber}.pdf`);
};