import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const downloadInvoicePDF = async (element, invoiceNumber) => {
  if (!element) return;

  try {
    // Small delay to ensure rendering is complete
    await new Promise(resolve => setTimeout(resolve, 150));

    // html2canvas is often more robust for complex layouts and external fonts
    const canvas = await html2canvas(element, {
      scale: 3, // Higher quality
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      onclone: (clonedDoc) => {
        const el = clonedDoc.getElementById('invoice-capture');
        if (el) {
          el.style.visibility = 'visible';
          el.style.display = 'block';
          el.style.position = 'static';
        }
      }
    });

    const imgData = canvas.toDataURL('image/png');
    
    if (!imgData || imgData === 'data:,') {
      throw new Error('Failed to generate valid image data from element');
    }

    // Calculate PDF dimensions
    const pdf = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    const pageHeight = pdf.internal.pageSize.getHeight();
    let heightLeft = pdfHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight, undefined, 'FAST');
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }

    pdf.save(`Invoice-${invoiceNumber}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};
