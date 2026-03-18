import React, { useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  Clock,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { cn } from '../utils/cn';
import useStore from '../store/useStore';

const Dashboard = () => {
  const { stats, fetchStats } = useStore();

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const cards = [
    { 
      label: "Today's Sales", 
      value: `$${stats.totalSalesToday.toFixed(2)}`, 
      icon: TrendingUp, 
      color: "bg-emerald-500",
      trend: "+12.5%",
      trendUp: true
    },
    { 
      label: "Orders Today", 
      value: stats.totalOrdersToday, 
      icon: Clock, 
      color: "bg-blue-500",
      trend: "+4",
      trendUp: true
    },
    { 
      label: "Low Stock Items", 
      value: stats.lowStockCount, 
      icon: AlertTriangle, 
      color: "bg-amber-500",
      trend: "-2",
      trendUp: false
    },
    { 
      label: "Expired Items", 
      value: stats.expiredCount, 
      icon: AlertTriangle, 
      color: "bg-red-500",
      trend: "0",
      trendUp: true
    },
  ];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h2>
        <p className="text-slate-500 mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className={cn("p-3 rounded-2xl text-white", card.color)}>
                <card.icon size={24} />
              </div>
              <div className={cn(
                "flex items-center text-sm font-bold px-2 py-1 rounded-lg",
                card.trendUp ? "text-emerald-600 bg-emerald-50" : "text-red-600 bg-red-50"
              )}>
                {card.trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {card.trend}
              </div>
            </div>
            <h3 className="text-slate-500 font-medium">{card.label}</h3>
            <p className="text-3xl font-bold text-slate-900 mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-6">Recent Transactions</h3>
          <div className="space-y-4">
            {/* Placeholder for recent sales */}
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 border border-slate-200">
                    <Clock size={20} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">INV-2024-00{i}</p>
                    <p className="text-xs text-slate-500">10:45 AM • Cash</p>
                  </div>
                </div>
                <p className="font-bold text-emerald-600">+$45.00</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-6">Inventory Alerts</h3>
          <div className="space-y-4">
            {/* Placeholder for inventory alerts */}
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-red-50 rounded-2xl border border-red-100">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-red-500 border border-red-100">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Paracetamol 500mg</p>
                    <p className="text-xs text-red-500 font-medium">Low Stock: 2 units left</p>
                  </div>
                </div>
                <button className="px-4 py-2 bg-white text-red-500 text-sm font-bold rounded-xl border border-red-100 hover:bg-red-500 hover:text-white transition-colors">
                  Restock
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
