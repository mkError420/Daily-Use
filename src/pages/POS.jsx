import React, { useState, useRef, useEffect } from 'react';
import { Package, CheckCircle, Download, Clock, ShoppingCart, Plus, Minus, Trash2, Printer } from 'lucide-react';
import ProductSearch from '../components/ProductSearch';
import Cart from '../components/Cart';
import Invoice from '../components/Invoice';
import useStore from '../store/useStore';
import { salesService } from '../services/salesService';
import { format } from 'date-fns';
import { downloadInvoicePDF } from '../utils/pdfGenerator';

const POS = () => {
  const { cart, clearCart, recentSales, fetchRecentSales } = useStore();
  const [lastSale, setLastSale] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const invoiceRef = useRef(null);

  useEffect(() => {
    fetchRecentSales();
  }, []);

  const handlePrint = () => {
    // Small delay to ensure the DOM is ready for printing
    setTimeout(() => {
      window.focus();
      window.print();
    }, 100);
  };

  const handleDownload = async () => {
    if (!lastSale || !invoiceRef.current) return;
    
    setIsDownloading(true);
    try {
      await downloadInvoicePDF(invoiceRef.current, lastSale.invoice_number);
    } catch (error) {
      console.error("PDF Download failed:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCheckout = async (checkoutData) => {
    if (cart.length === 0) return;

    setIsProcessing(true);
    try {
      const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
      const tax = subtotal * 0.05;
      const final_amount = subtotal + tax;
      const invoice_number = `INV-${Date.now()}`;

      const saleData = {
        invoice_number,
        total_amount: subtotal,
        discount: 0,
        tax,
        final_amount,
        payment_method: checkoutData.paymentMethod || 'Cash',
        amount_paid: checkoutData.amountPaid,
        due_amount: checkoutData.dueAmount,
        change_amount: checkoutData.changeAmount || 0,
        customer_name: 'Walk-in Customer',
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
          unit_price: item.price,
          subtotal: item.subtotal
        }))
      };

      const saleResponse = await salesService.create(saleData);
      const saleId = saleResponse.id || saleResponse;
      const saleDetails = await salesService.getDetails(saleId);
      setLastSale(saleDetails);
      
      setShowSuccess(true);
      clearCart();
      fetchRecentSales();
      setIsProcessing(false);
    } catch (error) {
      console.error("Checkout failed:", error);
      setIsProcessing(false);
    }
  };

  const handleNewSale = () => {
    setShowSuccess(false);
    setLastSale(null);
  };

  return (
    <div className="h-screen flex flex-col p-8 bg-slate-50 overflow-hidden">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Point of Sale</h2>
          <p className="text-slate-500 mt-1">Scan or search products to create a new invoice.</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Terminal ID</p>
          <p className="text-xl font-bold text-slate-900">POS-01</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-8 min-h-0">
        <div className="col-span-12 lg:col-span-8 flex flex-col space-y-6 min-h-0">
          <ProductSearch />
          
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
            {/* Keyboard Shortcuts */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 flex flex-col items-center justify-center text-slate-400">
              <div className="max-w-md text-center space-y-4">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                  <Package size={32} strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Keyboard Shortcuts</h3>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="flex justify-between p-2 bg-slate-50 rounded-xl">
                    <span className="font-medium">Search</span>
                    <kbd className="px-2 py-0.5 bg-white border border-slate-200 rounded shadow-sm text-slate-900 font-bold">F1</kbd>
                  </div>
                  <div className="flex justify-between p-2 bg-slate-50 rounded-xl">
                    <span className="font-medium">Checkout</span>
                    <kbd className="px-2 py-0.5 bg-white border border-slate-200 rounded shadow-sm text-slate-900 font-bold">F2</kbd>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Sales List */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 flex flex-col min-h-0">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900">Recent Sales</h3>
                <button 
                  onClick={fetchRecentSales}
                  className="text-xs text-emerald-500 font-bold hover:underline"
                >
                  Refresh
                </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                {recentSales.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-2">
                    <Clock size={32} />
                    <p className="text-sm">No recent sales</p>
                  </div>
                ) : (
                  recentSales.map((sale) => (
                    <div key={sale.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 border border-slate-200">
                          <Clock size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{sale.invoice_number}</p>
                          <p className="text-[10px] text-slate-500">{format(new Date(sale.created_at), 'hh:mm a')}</p>
                        </div>
                      </div>
                      <p className="text-sm font-bold text-emerald-600">৳{sale.final_amount.toFixed(2)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 min-h-0">
          <Cart onCheckout={handleCheckout} />
        </div>
      </div>

      {/* Off-screen Invoice for Printing and PDF Generation */}
      <div className="print-only">
        <Invoice ref={invoiceRef} sale={lastSale} items={lastSale?.items || []} />
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white p-10 rounded-[40px] shadow-2xl max-w-md w-full text-center space-y-8 border border-white/20">
            <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-500 animate-bounce">
              <CheckCircle size={64} strokeWidth={1.5} />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-slate-900">Sale Completed!</h2>
              <p className="text-slate-500">Invoice <span className="font-bold text-slate-900">{lastSale?.invoice_number}</span> has been saved successfully.</p>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex items-center justify-center space-x-2 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg disabled:opacity-50"
              >
                {isDownloading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Download size={20} />
                )}
                <span>Download PDF</span>
              </button>
              
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={handlePrint}
                  className="flex items-center justify-center space-x-2 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all shadow-sm active:scale-95"
                >
                  <Printer size={20} />
                  <span>Print</span>
                </button>
                <button 
                  onClick={handleNewSale}
                  className="flex items-center justify-center space-x-2 py-4 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
                >
                  <Plus size={20} />
                  <span>New Sale</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isProcessing && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center">
          <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center space-y-4">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-lg font-bold text-slate-900">Processing Transaction...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;
