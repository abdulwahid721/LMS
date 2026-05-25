import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, Map, Activity, FileCheck } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({ parcels: 0, pendingTransfers: 0, users: 0, logs: 0 });

  useEffect(() => {
    // Mock fetching stats since we don't have a direct /stats endpoint
    const fetchStats = async () => {
      try {
        const [parcelsRes, logsRes] = await Promise.all([
          api.get('/parcels'),
          api.get('/audit-logs?limit=1')
        ]);
        
        setStats({
          parcels: parcelsRes.data.length,
          pendingTransfers: 3, // Mocked for demo
          users: 12, // Mocked
          logs: 124 // Mocked
        });
      } catch (err) {
        console.error("Failed to fetch stats");
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { title: 'Total Parcels', value: stats.parcels, icon: Map, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Pending Transfers', value: stats.pendingTransfers, icon: FileCheck, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { title: 'Active Users', value: stats.users, icon: Users, color: 'text-green-500', bg: 'bg-green-500/10' },
    { title: 'Audit Events', value: stats.logs, icon: Activity, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
        <p className="text-slate-500 mt-2">Welcome to the Digital Land Parcel Management System.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl flex items-center space-x-4 hover:shadow-xl transition-shadow cursor-pointer border border-white/50">
            <div className={`p-4 rounded-xl ${card.bg}`}>
              <card.icon className={`w-8 h-8 ${card.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{card.title}</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{card.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel p-8 rounded-2xl border border-white/50 min-h-[300px] flex flex-col items-center justify-center text-center">
        <Map className="w-16 h-16 text-slate-300 mb-4" />
        <h3 className="text-xl font-bold text-slate-700">Map Analytics Integration Coming Soon</h3>
        <p className="text-slate-500 mt-2 max-w-md">Detailed reporting and geospatial analytics will be available in the next system update.</p>
      </div>
    </div>
  );
};

export default Dashboard;
