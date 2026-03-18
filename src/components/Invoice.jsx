import React, { forwardRef } from 'react';
import { format } from 'date-fns';

const Invoice = forwardRef(({ sale, items }, ref) => {
  // Use standard hex colors to avoid html2canvas oklch parsing errors
  const styles = {
    container: {
      padding: '32px',
      backgroundColor: '#ffffff',
      color: '#0f172a', // slate-900
      fontFamily: 'monospace',
      fontSize: '14px',
      width: '400px',
      margin: '0 auto',
      minHeight: sale ? 'auto' : '1px', // Ensure it has some height for the ref
    },
    header: {
      textAlign: 'center',
      marginBottom: '24px',
    },
    title: {
      fontSize: '24px',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
      margin: '0 0 8px 0',
    },
    divider: {
      borderTop: '1px dashed #cbd5e1', // slate-300
      borderBottom: '1px dashed #cbd5e1', // slate-300
      padding: '16px 0',
      marginBottom: '16px',
    },
    row: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '4px',
    },
    table: {
      width: '100%',
      marginBottom: '16px',
      borderCollapse: 'collapse',
    },
    th: {
      textAlign: 'left',
      padding: '8px 0',
      borderBottom: '1px solid #e2e8f0', // slate-200
      color: '#64748b', // slate-500
    },
    td: {
      padding: '4px 0',
    },
    footer: {
      borderTop: '1px dashed #cbd5e1',
      paddingTop: '16px',
      marginTop: '32px',
      textAlign: 'center',
    }
  };

  return (
    <div id="invoice-capture" ref={ref} style={styles.container}>
      {sale && (
        <>
          <div style={styles.header}>
            <h2 style={styles.title}>PharmaPOS</h2>
            <p style={{ margin: '2px 0' }}>123 Health Street, Medical City</p>
            <p style={{ margin: '2px 0' }}>Phone: +1 234 567 890</p>
          </div>

          <div style={styles.divider}>
            <div style={styles.row}>
              <span>Invoice:</span>
              <span style={{ fontWeight: 'bold' }}>{sale.invoice_number}</span>
            </div>
            <div style={styles.row}>
              <span>Date:</span>
              <span>{format(new Date(sale.created_at || Date.now()), 'dd/MM/yyyy HH:mm')}</span>
            </div>
            <div style={styles.row}>
              <span>Customer:</span>
              <span>{sale.customer_name || 'Walk-in Customer'}</span>
            </div>
          </div>

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Item</th>
                <th style={{ ...styles.th, textAlign: 'center' }}>Qty</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Price</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {(items || []).map((item, idx) => (
                <tr key={idx}>
                  <td style={styles.td}>{item.name || item.product_name}</td>
                  <td style={{ ...styles.td, textAlign: 'center' }}>{item.quantity}</td>
                  <td style={{ ...styles.td, textAlign: 'right' }}>{item.price?.toFixed(2) || item.unit_price?.toFixed(2)}</td>
                  <td style={{ ...styles.td, textAlign: 'right' }}>{item.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '16px' }}>
            <div style={styles.row}>
              <span>Subtotal:</span>
              <span>৳{sale.total_amount.toFixed(2)}</span>
            </div>
            <div style={styles.row}>
              <span>Discount:</span>
              <span>-৳{sale.discount.toFixed(2)}</span>
            </div>
            <div style={styles.row}>
              <span>Tax:</span>
              <span>৳{sale.tax.toFixed(2)}</span>
            </div>
            <div style={{ ...styles.row, fontSize: '18px', fontWeight: 'bold', paddingTop: '8px', marginTop: '8px', borderTop: '1px solid #e2e8f0' }}>
              <span>TOTAL:</span>
              <span>৳{sale.final_amount.toFixed(2)}</span>
            </div>
            
            <div style={{ marginTop: '16px', fontSize: '12px', color: '#64748b' }}>
              <div style={styles.row}>
                <span>Payment Method:</span>
                <span>{sale.payment_method}</span>
              </div>
              {sale.amount_paid !== undefined && (
                <div style={styles.row}>
                  <span>Amount Paid:</span>
                  <span>৳{sale.amount_paid.toFixed(2)}</span>
                </div>
              )}
              {sale.due_amount !== undefined && (
                <div style={styles.row}>
                  <span>Due Amount:</span>
                  <span>৳{sale.due_amount.toFixed(2)}</span>
                </div>
              )}
              {sale.change_amount !== undefined && sale.change_amount > 0 && (
                <div style={styles.row}>
                  <span>Change:</span>
                  <span>৳{sale.change_amount.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>

          <div style={styles.footer}>
            <p style={{ fontWeight: 'bold', margin: '0' }}>Thank you for your visit!</p>
            <p style={{ fontSize: '12px', marginTop: '4px', fontStyle: 'italic', color: '#64748b' }}>
              Please keep this receipt for your records.
            </p>
          </div>
        </>
      )}
    </div>
  );
});

export default Invoice;
