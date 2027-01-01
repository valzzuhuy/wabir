import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { getTodayISO } from './formatters';

/**
 * Export laporan ke PDF menggunakan jsPDF + autoTable
 */
export function exportReportToPDF({ title, subtitle, columns, rows, filenamePrefix, summaryLines = [] }) {
  const doc = new jsPDF({
    orientation: columns.length > 6 ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Header Perusahaan
  doc.setFillColor(17, 24, 39);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('TOKO WABIR — SISTEM INFORMASI PERSEDIAAN BARANG', 14, 12);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(156, 163, 175);
  doc.text(`${title}  |  ${subtitle}`, 14, 20);

  let startY = 36;
  if (summaryLines.length > 0) {
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    summaryLines.forEach((line, idx) => {
      doc.text(line, 14, startY + idx * 5);
    });
    startY += summaryLines.length * 5 + 4;
  }

  autoTable(doc, {
    startY,
    head: [columns],
    body: rows,
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: [15, 23, 42],
    },
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didDrawPage: (data) => {
      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Dicetak pada ${new Date().toLocaleString('id-ID')}  •  Halaman ${data.pageNumber}`,
        14,
        pageHeight - 8
      );
    },
  });

  doc.save(`${filenamePrefix}_${getTodayISO()}.pdf`);
}

/**
 * Export laporan ke Excel (.xlsx) menggunakan SheetJS
 */
export function exportReportToExcel({ sheetName, columns, rows, filenamePrefix }) {
  const worksheetData = [columns, ...rows];
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  // Auto-fit column widths
  const colWidths = columns.map((col, idx) => {
    const maxCell = rows.reduce((max, r) => {
      const len = String(r[idx] ?? '').length;
      return Math.max(max, len);
    }, String(col).length);
    return { wch: Math.min(Math.max(maxCell + 4, 12), 42) };
  });
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, `${filenamePrefix}_${getTodayISO()}.xlsx`);
}
