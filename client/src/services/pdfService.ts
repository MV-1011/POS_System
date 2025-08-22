import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Order } from '../types';
import { formatCurrency } from '../config/currency';

export class PDFService {
  // Generate PDF from HTML element
  static async generatePDFFromElement(element: HTMLElement, filename: string = 'receipt.pdf'): Promise<void> {
    try {
      // Temporarily show the element if it's hidden for better rendering
      const originalDisplay = element.style.display;
      element.style.display = 'block';

      // Create canvas from HTML element
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      // Restore original display
      element.style.display = originalDisplay;

      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Calculate dimensions
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 295; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add additional pages if needed
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Download the PDF
      pdf.save(filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error('Failed to generate PDF');
    }
  }

  // Generate PDF from order data directly
  static async generateReceiptPDF(order: Order, restaurant?: any): Promise<Blob> {
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [80, 200] // Receipt format (80mm width)
    });

    let yPosition = 10;
    const lineHeight = 4;
    const leftMargin = 5;
    const pageWidth = 70;

    // Helper function to add text
    const addText = (text: string, x: number = leftMargin, fontSize: number = 8, align: 'left' | 'center' | 'right' = 'left') => {
      pdf.setFontSize(fontSize);
      if (align === 'center') {
        pdf.text(text, pageWidth / 2, yPosition, { align: 'center' });
      } else if (align === 'right') {
        pdf.text(text, pageWidth - 5, yPosition, { align: 'right' });
      } else {
        pdf.text(text, x, yPosition);
      }
      yPosition += lineHeight;
    };

    // Helper function to add line
    const addLine = () => {
      pdf.line(leftMargin, yPosition, pageWidth - leftMargin, yPosition);
      yPosition += lineHeight;
    };

    // Restaurant header
    addText(restaurant?.name || 'Restaurant POS', leftMargin, 12, 'center');
    addText(restaurant?.address || '123 Main St, City, State', leftMargin, 8, 'center');
    addText(restaurant?.phone || '(555) 123-4567', leftMargin, 8, 'center');
    addLine();

    // Order information
    addText(`Order #: ${order.orderNumber}`, leftMargin, 10);
    addText(`Date: ${new Date(order.createdAt!).toLocaleString()}`, leftMargin, 8);
    if (order.tableNumber) addText(`Table: ${order.tableNumber}`, leftMargin, 8);
    addText(`Type: ${order.orderType?.replace('_', ' ')?.toUpperCase()}`, leftMargin, 8);
    if (order.customerName) addText(`Customer: ${order.customerName}`, leftMargin, 8);
    if (order.employeeName) addText(`Server: ${order.employeeName}`, leftMargin, 8);
    addLine();

    // Items
    order.items.forEach((item) => {
      addText(`${item.quantity}x ${item.name}`, leftMargin, 8);
      addText(formatCurrency(item.price), leftMargin, 8, 'right');
      yPosition -= lineHeight; // Align price with item name
      yPosition += lineHeight;

      // Modifiers
      if (item.modifiers && item.modifiers.length > 0) {
        item.modifiers.forEach((modifier) => {
          addText(`  + ${modifier.name}`, leftMargin + 5, 7);
          if (modifier.price > 0) {
            addText(`+${formatCurrency(modifier.price)}`, leftMargin, 7, 'right');
            yPosition -= lineHeight;
            yPosition += lineHeight;
          }
        });
      }

      // Special instructions
      if (item.specialInstructions) {
        addText(`  Note: ${item.specialInstructions}`, leftMargin + 5, 7);
      }
      yPosition += 2; // Extra space between items
    });

    addLine();

    // Totals
    addText('Subtotal:', leftMargin, 8);
    addText(formatCurrency(order.subtotal), leftMargin, 8, 'right');
    yPosition -= lineHeight;
    yPosition += lineHeight;

    if (order.discount > 0) {
      addText('Discount:', leftMargin, 8);
      addText(`-${formatCurrency(order.discount)}`, leftMargin, 8, 'right');
      yPosition -= lineHeight;
      yPosition += lineHeight;
    }

    addText('Tax:', leftMargin, 8);
    addText(formatCurrency(order.tax), leftMargin, 8, 'right');
    yPosition -= lineHeight;
    yPosition += lineHeight;

    addLine();
    
    addText('TOTAL:', leftMargin, 10);
    addText(formatCurrency(order.totalAmount), leftMargin, 10, 'right');
    yPosition -= lineHeight;
    yPosition += lineHeight;

    // Payment info
    if (order.payment) {
      addLine();
      addText(`Payment: ${order.payment.method.toUpperCase()}`, leftMargin, 8);
      if (order.payment.tip > 0) {
        addText('Tip:', leftMargin, 8);
        addText(formatCurrency(order.payment.tip), leftMargin, 8, 'right');
        yPosition -= lineHeight;
        yPosition += lineHeight;
      }
      if (order.payment.changeGiven && order.payment.changeGiven > 0) {
        addText('Change:', leftMargin, 8);
        addText(formatCurrency(order.payment.changeGiven), leftMargin, 8, 'right');
        yPosition -= lineHeight;
        yPosition += lineHeight;
      }
      if (order.paymentProcessedBy) {
        addText(`Processed by: ${order.paymentProcessedBy}`, leftMargin, 7);
      }
    }

    // Notes
    if (order.notes) {
      addLine();
      addText('Notes:', leftMargin, 8);
      addText(order.notes, leftMargin, 7);
    }

    // Footer
    yPosition += 5;
    addLine();
    addText('Thank you for your business!', leftMargin, 8, 'center');
    addText('Please come again!', leftMargin, 8, 'center');

    return pdf.output('blob');
  }

  // Download PDF blob
  static downloadPDF(blob: Blob, filename: string = 'receipt.pdf'): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  // Convert PDF blob to base64 for email
  static async blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result.split(',')[1]); // Remove data:application/pdf;base64, prefix
        } else {
          reject(new Error('Failed to convert blob to base64'));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}