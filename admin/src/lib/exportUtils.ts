import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';

export function exportToCSV(filename: string, rows: Record<string, any>[]) {
  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${Date.now()}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcel(filename: string, rows: Record<string, any>[]) {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
  XLSX.writeFile(workbook, `${filename}_${Date.now()}.xlsx`);
}

export function parseCSVFile(file: File): Promise<Record<string, any>[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data as Record<string, any>[]),
      error: (error) => reject(error)
    });
  });
}

export function generateOrderInvoicePDF(order: any) {
  const doc = new jsPDF();
  
  doc.setFontSize(20);
  doc.setTextColor(37, 99, 235);
  doc.text('PC TECH AI MARKETPLACE', 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('INVOICE / RECEIPT', 14, 28);
  doc.text(`Invoice ID: INV-${order.id.slice(0, 8).toUpperCase()}`, 14, 34);
  doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 14, 40);

  doc.setLineWidth(0.5);
  doc.line(14, 45, 196, 45);

  doc.setFontSize(11);
  doc.setTextColor(0);
  doc.text('Customer Details:', 14, 54);
  doc.setFontSize(10);
  doc.text(`Name: ${order.user?.name || 'Customer'}`, 14, 60);
  doc.text(`Email: ${order.user?.email || 'N/A'}`, 14, 66);
  doc.text(`Status: ${order.status} | Payment: ${order.paymentStatus}`, 14, 72);

  let y = 85;
  doc.setFontSize(11);
  doc.text('Order Items:', 14, y);
  y += 8;

  doc.setFontSize(10);
  doc.text('Product', 14, y);
  doc.text('Qty', 130, y);
  doc.text('Price', 160, y);
  y += 4;
  doc.line(14, y, 196, y);
  y += 6;

  if (order.items && order.items.length > 0) {
    order.items.forEach((item: any) => {
      const prodName = item.product?.name || 'Hardware Product';
      doc.text(prodName.length > 50 ? prodName.slice(0, 47) + '...' : prodName, 14, y);
      doc.text(String(item.quantity || 1), 130, y);
      doc.text(`$${Number(item.price || 0).toFixed(2)}`, 160, y);
      y += 8;
    });
  } else {
    doc.text('Item details available in dashboard', 14, y);
    y += 8;
  }

  y += 6;
  doc.line(14, y, 196, y);
  y += 10;
  doc.setFontSize(12);
  doc.setTextColor(37, 99, 235);
  doc.text(`Total Amount: $${Number(order.totalAmount || 0).toFixed(2)}`, 130, y);

  doc.save(`Invoice_${order.id.slice(0, 8)}.pdf`);
}
