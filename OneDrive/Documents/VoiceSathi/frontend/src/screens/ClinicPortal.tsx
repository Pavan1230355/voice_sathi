import React, { useState, useEffect } from 'react';
import { Stethoscope, CheckCircle, Clock, Search, UserCheck, AlertCircle, RotateCcw } from 'lucide-react';

export const ClinicPortal: React.FC = () => {
  const [data, setData] = useState<any>({ current_serving: 4, appointments: [] });
  const [searchRef, setSearchRef] = useState('');
  const [tab, setTab] = useState('today'); // today, tomorrow
  const [undoItem, setUndoItem] = useState<{ id: string; prevStatus: string } | null>(null);

  useEffect(() => {
    loadPortalData();
    const interval = setInterval(loadPortalData, 4000);
    return () => clearInterval(interval);
  }, []);

  const loadPortalData = async () => {
    try {
      const res = await fetch('/api/clinic-portal/appointments');
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async (id: string, newStatus: string, currentStatus: string) => {
    // Valid transitions: Booked -> Arrived -> Completed | No-show
    await fetch(`/api/clinic-portal/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    setUndoItem({ id, prevStatus: currentStatus });
    setTimeout(() => setUndoItem(null), 10000); // 10s undo window
    loadPortalData();
  };

  const handleUndo = async () => {
    if (!undoItem) return;
    await fetch(`/api/clinic-portal/appointments/${undoItem.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: undoItem.prevStatus })
    });
    setUndoItem(null);
    loadPortalData();
  };

  const callNext = async () => {
    await fetch('/api/clinic-portal/queue/next', { method: 'POST' });
    loadPortalData();
  };

  const filtered = data.appointments.filter((a: any) => {
    const matchesSearch = a.reference.toLowerCase().includes(searchRef.toLowerCase()) ||
                          a.booked_by?.toLowerCase().includes(searchRef.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 mb-16">
      <div className="bg-navy text-white rounded-3xl p-6 shadow-md mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="text-xs bg-teal px-3 py-1 rounded-full font-bold uppercase tracking-wider">Two-Sided Platform</span>
          <h2 className="text-3xl font-bold mt-1">Clinic Staff Portal</h2>
          <p className="text-xs text-cyan mt-1">Sample Clinic - Sri Sai Family Clinic, Kukatpally</p>
        </div>
        <div className="bg-white/10 p-4 rounded-2xl border border-white/20 text-center">
          <p className="text-xs text-gray-300">Now Serving Token</p>
          <p className="text-4xl font-extrabold text-cyan">#{data.current_serving}</p>
          <button onClick={callNext} className="mt-2 bg-teal text-white px-4 py-1.5 rounded-xl text-xs font-bold hover:bg-teal/90 shadow">
            Call Next Arrived Patient 📢
          </button>
        </div>
      </div>

      {undoItem && (
        <div className="bg-amber-100 border border-amber-300 text-amber-900 px-4 py-3 rounded-2xl mb-6 flex items-center justify-between shadow-sm">
          <span>Status updated successfully.</span>
          <button onClick={handleUndo} className="bg-amber-800 text-white px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shadow">
            <RotateCcw size={14} /> Undo (10s)
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-3 mb-6 border-b pb-4">
        <button
          onClick={() => setTab('today')}
          className={`px-5 py-2 rounded-2xl font-bold text-sm transition ${tab === 'today' ? 'bg-teal text-white shadow' : 'bg-white text-gray-600 border'}`}
        >
          Today's Queue
        </button>
        <button
          onClick={() => setTab('tomorrow')}
          className={`px-5 py-2 rounded-2xl font-bold text-sm transition ${tab === 'tomorrow' ? 'bg-teal text-white shadow' : 'bg-white text-gray-600 border'}`}
        >
          Tomorrow's Bookings
        </button>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
          <input
            type="text"
            value={searchRef}
            onChange={(e) => setSearchRef(e.target.value)}
            placeholder="Search by Reference (e.g. VS-2026...) or Patient Name..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border bg-white focus:outline-none focus:ring-2 focus:ring-teal text-sm"
          />
        </div>
        <button onClick={loadPortalData} className="bg-gray-100 hover:bg-gray-200 px-4 py-2.5 rounded-2xl text-sm font-semibold flex items-center gap-1.5">
          Refresh
        </button>
      </div>

      <div className="space-y-4">
        {filtered.map((apt: any) => {
          const status = apt.portal_status || apt.status || 'upcoming';
          return (
            <div key={apt.id} className={`bg-white p-6 rounded-3xl shadow-sm border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${apt.token_no === data.current_serving ? 'ring-2 ring-teal border-teal/50' : 'border-gray-100'}`}>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-teal/10 text-teal font-bold px-3 py-0.5 rounded-full text-xs">Token #{apt.token_no}</span>
                  <span className="text-xs font-mono text-gray-500">Ref: {apt.reference}</span>
                  <span className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">Language: {apt.language || 'Telugu'}</span>
                </div>
                <h3 className="text-xl font-bold text-navy">{apt.clinic_name}</h3>
                <p className="text-sm font-medium text-gray-700">Patient: <span className="font-bold text-teal">{apt.booked_by}</span> • Doctor: {apt.doctor}</p>
                <p className="text-xs text-gray-500 mt-1">📅 {apt.date} at {apt.time} | Status: <strong className="text-navy uppercase">{status}</strong></p>
              </div>

              <div className="flex gap-2 w-full md:w-auto">
                {status === 'upcoming' && (
                  <button
                    onClick={() => updateStatus(apt.id, 'Arrived', status)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-700 shadow"
                  >
                    Mark Arrived
                  </button>
                )}
                {status === 'Arrived' && (
                  <>
                    <button
                      onClick={() => updateStatus(apt.id, 'Completed', status)}
                      className="bg-success text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-success/90 shadow"
                    >
                      Completed
                    </button>
                    <button
                      onClick={() => updateStatus(apt.id, 'No-show', status)}
                      className="bg-emergency text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-emergency/90 shadow"
                    >
                      No-show
                    </button>
                  </>
                )}
                {(status === 'Completed' || status === 'No-show' || status === 'cancelled') && (
                  <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-2 rounded-xl">
                    Finalized ({status})
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
