import React, { useState, useEffect } from 'react';
import { Trash2, Plus, Minus, ShoppingBag, CreditCard, Banknote, Smartphone } from 'lucide-react';
import useStore from '../store/useStore';

const Cart = ({ onCheckout }) => {
  const { cart, updateCartQuantity, removeFromCart, clearCart } = useStore();
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [dueAmount, setDueAmount] = useState(0);
  const [changeAmount, setChangeAmount] = useState(0);

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const tax = subtotal * 0.05; // 5% tax
  const total = subtotal + tax;

  useEffect(() => {
    const paid = parseFloat(amountPaid) || 0;
    const diff = paid - total;
    if (diff > 0) {
      setChangeAmount(diff);
      setDueAmount(0);
    } else {
      setChangeAmount(0);
      setDueAmount(Math.abs(diff));
    }
  }, [amountPaid, total]);

  if (cart.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4 p-8 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
        <ShoppingBag size={64} strokeWidth={1} />
        <p className="text-lg font-medium text-center">Your cart is empty.<br/>Start searching medicines to add.</p>
      </div>
    );
  }

  const handleComplete = () => {
    onCheckout({
      paymentMethod,
      amountPaid: parseFloat(amountPaid) || total,
      dueAmount: dueAmount,
      changeAmount: changeAmount
    });
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h3 className="text-xl font-bold text-slate-900">Current Order</h3>
        <button 
          onClick={clearCart}
          className="text-sm text-red-500 hover:text-red-600 font-medium"
        >
          Clear All
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {cart.map((item) => (
          <div key={item.id} className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl group">
            <div className="flex-1">
              <h4 className="font-bold text-slate-900 truncate">{item.name}</h4>
              <p className="text-sm text-slate-500">৳{item.price.toFixed(2)} / unit</p>
            </div>
            
            <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1">
              <button 
                onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-600"
              >
                <Minus size={16} />
              </button>
              <span className="w-8 text-center font-bold text-slate-900">{item.quantity}</span>
              <button 
                onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-600"
              >
                <Plus size={16} />
              </button>
            </div>

            <div className="text-right min-w-[80px]">
              <p className="font-bold text-slate-900">৳{item.subtotal.toFixed(2)}</p>
            </div>

            <button 
              onClick={() => removeFromCart(item.id)}
              className="p-2 text-slate-300 hover:text-red-500 transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>

      <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => setPaymentMethod('Cash')}
            className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all ${
              paymentMethod === 'Cash' 
                ? 'border-emerald-500 bg-emerald-50 text-emerald-600' 
                : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300'
            }`}
          >
            <Banknote size={20} className="mb-1" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Cash</span>
          </button>
          <button
            onClick={() => setPaymentMethod('Card')}
            className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all ${
              paymentMethod === 'Card' 
                ? 'border-blue-500 bg-blue-50 text-blue-600' 
                : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300'
            }`}
          >
            <CreditCard size={20} className="mb-1" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Card</span>
          </button>
          <button
            onClick={() => setPaymentMethod('Mobile')}
            className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all ${
              paymentMethod === 'Mobile' 
                ? 'border-purple-500 bg-purple-50 text-purple-600' 
                : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300'
            }`}
          >
            <Smartphone size={20} className="mb-1" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Mobile</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Amount Paid</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">৳</span>
              <input
                type="number"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                placeholder={total.toFixed(2)}
                className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Due Amount</label>
            <div className={`w-full px-3 py-2 border rounded-xl font-bold ${dueAmount > 0 ? 'bg-red-50 border-red-100 text-red-500' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
              ৳{dueAmount.toFixed(2)}
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Change</label>
            <div className={`w-full px-3 py-2 border rounded-xl font-bold ${changeAmount > 0 ? 'bg-emerald-50 border-emerald-100 text-emerald-500' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
              ৳{changeAmount.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 bg-slate-900 text-white space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-slate-400 text-sm">
            <span>Subtotal</span>
            <span>৳{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-400 text-sm">
            <span>Tax (5%)</span>
            <span>৳{tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-400 text-sm pt-1">
            <span>Payment Method</span>
            <span className="text-white font-medium">{paymentMethod}</span>
          </div>
          <div className="flex justify-between text-xl font-bold pt-3 border-t border-slate-800">
            <span>Total Payable</span>
            <span className="text-emerald-400">৳{total.toFixed(2)}</span>
          </div>
        </div>

        <button 
          onClick={handleComplete}
          className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.98]"
        >
          Complete Transaction
        </button>
      </div>
    </div>
  );
};

export default Cart;
