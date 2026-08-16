export const printElement = (elementId, title = 'Report') => {
  const printContent = document.getElementById(elementId);
  if (!printContent) {
    console.error('Element not found');
    return;
  }

  const printWindow = window.open('', '_blank');
  
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: Arial, sans-serif; padding: 20px; color: #1f2937; }
          h1, h2, h3 { margin-bottom: 12px; }
          table { width: 100%; border-collapse: collapse; margin: 16px 0; }
          th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; font-size: 12px; }
          th { background: #3b82f6; color: white; font-weight: bold; text-transform: uppercase; }
          tr:nth-child(even) { background: #f9fafb; }
          .header { text-align: center; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 2px solid #3b82f6; }
          .badge { padding: 2px 8px; border-radius: 4px; font-size: 11px; }
          button, .no-print { display: none !important; }
          @media print {
            body { padding: 10px; }
            .page-break { page-break-after: always; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>SchoolERP</h1>
          <h2>${title}</h2>
          <p>Generated on: ${new Date().toLocaleString()}</p>
        </div>
        ${printContent.innerHTML}
      </body>
    </html>
  `);
  
  printWindow.document.close();
  printWindow.focus();
  
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 250);
};

// Print just current page
export const printPage = () => {
  window.print();
};