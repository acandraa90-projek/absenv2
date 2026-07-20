import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable'; // Ensure this is installed if using autoTable

/**
 * Export array of objects to Excel file
 * @param {Array} data - Array of objects
 * @param {String} filename - Output filename (without extension)
 */
export const exportToExcel = (data, filename = 'Laporan_SIMPKL') => {
  if (!data || data.length === 0) {
    console.warn('No data to export');
    return;
  }
  
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan');
  
  XLSX.writeFile(workbook, \`\${filename}.xlsx\`);
};

/**
 * Export array of objects to PDF using jsPDF + autoTable
 * @param {Array} columns - Array of objects { header: 'Name', dataKey: 'name' }
 * @param {Array} data - Array of data objects matching dataKeys
 * @param {String} title - Document title
 * @param {String} filename - Output filename
 */
export const exportToPDF = (columns, data, title = 'Laporan SIMPKL', filename = 'Laporan_SIMPKL') => {
  if (!data || data.length === 0) return;
  
  const doc = new jsPDF();
  
  // Title
  doc.setFontSize(16);
  doc.text(title, 14, 20);
  
  // Table
  // Since we are using Vanilla, we rely on jspdf-autotable being attached to doc
  // Note: you must 'npm install jspdf-autotable' for this to work natively like this.
  if (typeof doc.autoTable === 'function') {
    doc.autoTable({
      startY: 30,
      columns: columns,
      body: data,
      theme: 'grid',
      headStyles: { fillColor: [14, 165, 233] } // Tailwind primary-500
    });
  } else {
    console.warn('jspdf-autotable is not loaded.');
  }
  
  doc.save(\`\${filename}.pdf\`);
};
