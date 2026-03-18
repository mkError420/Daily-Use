import React from 'react';
import { Bell, User, Search } from 'lucide-react';

const Navbar = ({ title }) => {
  return (
    <div className="h-20 bg-white border-b border-slate-100 px-8 flex items-center justify-between sticky top-0 z-10">
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      
      <div className="flex items-center space-x-6">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Global search..." 
            className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none w-64"
          />
        </div>

        <button className="relative p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-all">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="flex items-center space-x-3 pl-6 border-l border-slate-100">
          <div className="text-right">
            <p className="text-sm font-bold text-slate-900">Dr. Admin</p>
            <p className="text-xs text-slate-500">Pharmacist</p>
          </div>
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
            <User size={20} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
