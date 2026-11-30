import React, { useState, useEffect } from 'react';
import { Shield, BarChart2, CheckCircle, Database, RefreshCw } from 'lucide-react';
import { getAdminStats } from '../services/api';
import { translations } from '../i18n/translations';

interface AdminDashboardProps {
  language: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ language }) => {
  const t = translations[language] || translations.en;
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getAdminStats();
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSeed = async () => {
    const res = await fetch('/api/admin/seed', { method: 'POST' });
    const data = await res.json();
    alert(data.message);
    loadStats();
  };

  if (!stats) return <div className="text-center py-12">Loading admin stats...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Shield className="text-teal" size={32} />
            <h2 className="text-3xl font-bold text-navy">Judges & Admin Dashboard</h2>
          </div>
          <p className="text-gray-600 text-sm">Real analytics computed from live session events and bookings.</p>
        </div>

        <button
          onClick={handleSeed}
          className="bg-teal text-white px-5 py-2.5 rounded-2xl font-bold hover:bg-teal/90 shadow flex items-center gap-2"
        >
          <Database size={18} /> Seed Synthetic Demo Data
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Demo Bookings</p>
          <p className="text-4xl font-extrabold text-navy">{stats.total_demo_bookings}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Voice vs Text Usage</p>
          <p className="text-4xl font-extrabold text-teal">{stats.voice_vs_text_usage.Voice} Voice</p>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">STT Success Rate</p>
          <p className="text-4xl font-extrabold text-success">{stats.speech_recognition_success_rate}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Emergency Redirects</p>
          <p className="text-4xl font-extrabold text-emergency">{stats.emergency_redirects_count}</p>
        </div>
      </div>

      {/* Bookings by Language & Specialties */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-navy text-lg mb-4">Bookings by Language</h3>
          <div className="space-y-3">
            {Object.entries(stats.bookings_by_language).map(([lang, count]: [string, any]) => (
              <div key={lang} className="flex items-center justify-between">
                <span className="font-medium text-gray-700">{lang}</span>
                <span className="font-bold text-navy bg-teal/10 text-teal px-3 py-1 rounded-full text-sm">{count} bookings</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-navy text-lg mb-4">Most Requested Specialties</h3>
          <div className="space-y-3">
            {stats.most_requested_specialties.map((item: any) => (
              <div key={item.specialty} className="flex items-center justify-between">
                <span className="font-medium text-gray-700">{item.specialty}</span>
                <span className="font-bold text-navy bg-gray-100 px-3 py-1 rounded-full text-sm">{item.count} requests</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
