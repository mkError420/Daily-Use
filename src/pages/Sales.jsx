import React, { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { Search, Eye, Download, Calendar, X, Printer } from 'lucide-react';
import { salesService } from '../services/salesService';
import Invoice from '../components/Invoice';
import { downloadInvoicePDF } from '../utils/pdfGenerator';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSale, setSelectedSale] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const invoiceRef = useRef(null);

  const handlePrint = () => {
    window.focus();
    window.print();
  };

  const handleDownload = async () => {
    if (!selectedSale || !invoiceRef.current) return;
    
    setIsDownloading(true);
    try {
      await downloadInvoicePDF(invoiceRef.current, selectedSale.invoice_number);
    } catch (error) {
      console.error("PDF Download failed:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      const data = await salesService.getAll();
      setSales(data);
    } catch (error) {
      console.error("Failed to fetch sales:", error);
    }
  };

  const handleViewDetails = async (saleId) => {
    try {
      const details = await salesService.getDetails(saleId);
      setSelectedSale(details);
      setIsModalOpen(true);
    } catch (error) {
      console.error("Failed to fetch sale details:", error);
    }
  };

  const handleQuickDownload = async (saleId) => {
    try {
      const details = await salesService.getDetails(saleId);
      setSelectedSale(details);
      // Wait for state update and render
      setTimeout(async () => {
        if (invoiceRef.current) {
          await downloadInvoicePDF(invoiceRef.current, details.invoice_number);
        }
      }, 100);
    } catch (error) {
      console.error("Failed to download invoice:", error);
    }
  };

  const filteredSales = sales.filter(s => 
    s.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.customer_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Sales History</h2>
          <p className="text-slate-500 mt-1">View and manage all past transactions.</p>
        </div>
        <button className="flex items-center space-x-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 transition-all shadow-sm">
          <Calendar size={20} />
          <span>Filter by Date</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by invoice or customer..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm uppercase tracking-wider">
                <th className="px-6 py-4 font-bold">Invoice #</th>
                <th className="px-6 py-4 font-bold">Date & Time</th>
                <th className="px-6 py-4 font-bold">Customer</th>
                <th className="px-6 py-4 font-bold">Amount</th>
                <th className="px-6 py-4 font-bold">Payment</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900">{sale.invoice_number}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {format(new Date(sale.created_at), 'MMM dd, yyyy HH:mm')}
                  </td>
                  <td className="px-6 py-4 text-slate-700">{sale.customer_name || 'Walk-in'}</td>
                  <td className="px-6 py-4 font-bold text-emerald-600">৳{sale.final_amount.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase">
                      {sale.payment_method}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end space-x-2">
                      <button 
                        onClick={() => handleViewDetails(sale.id)}
                        className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      <button 
                        onClick={() => handleQuickDownload(sale.id)}
                        className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                        title="Download PDF"
                      >
                        <Download size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sale Details Modal */}
      {isModalOpen && selectedSale && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] shadow-2xl max-w-2xl w-full overflow-hidden border border-white/20">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">Sale Details</h3>
                <p className="text-slate-500">Invoice: {selectedSale.invoice_number}</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
              {/* ... (rest of the modal content) ... */}
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Customer Name</p>
                  <p className="text-lg font-bold text-slate-900">{selectedSale.customer_name || 'Walk-in Customer'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Date & Time</p>
                  <p className="text-lg font-bold text-slate-900">{format(new Date(selectedSale.created_at), 'MMM dd, yyyy HH:mm')}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Payment Method</p>
                  <p className="text-lg font-bold text-slate-900">{selectedSale.payment_method}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status</p>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-full text-xs font-bold uppercase">Completed</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-6">
                <h4 className="font-bold text-slate-900 mb-4">Items Summary</h4>
                <div className="space-y-3">
                  {selectedSale.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                      <div>
                        <p className="font-bold text-slate-900">{item.product_name}</p>
                        <p className="text-xs text-slate-500">{item.quantity} x ৳{item.unit_price.toFixed(2)}</p>
                      </div>
                      <p className="font-bold text-slate-900">৳{item.subtotal.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 text-white p-6 rounded-3xl space-y-2">
                <div className="flex justify-between text-slate-400 text-sm">
                  <span>Subtotal</span>
                  <span>৳{selectedSale.total_amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400 text-sm">
                  <span>Tax (5%)</span>
                  <span>৳{selectedSale.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold pt-2 border-t border-slate-800">
                  <span>Total Amount</span>
                  <span className="text-emerald-400">৳{selectedSale.final_amount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-50 flex justify-end space-x-4">
              <button 
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex items-center space-x-2 px-6 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all shadow-lg disabled:opacity-50"
              >
                {isDownloading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Download size={20} />
                )}
                <span>Download PDF</span>
              </button>
              <button 
                onClick={handlePrint}
                className="flex items-center space-x-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 transition-all shadow-sm active:scale-95"
              >
                <Printer size={20} />
                <span>Print</span>
              </button>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-3 bg-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-300 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Off-screen Invoice for Printing and PDF Generation */}
      <div className="print-only">
        <Invoice ref={invoiceRef} sale={selectedSale} items={selectedSale?.items || []} />
      </div>
    </div>
  );
};

export default Sales;
