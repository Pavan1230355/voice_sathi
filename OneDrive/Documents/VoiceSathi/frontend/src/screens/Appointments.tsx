import React, { useState, useEffect } from 'react';
import { Calendar, Bell, Volume2, XCircle, RefreshCw, QrCode } from 'lucide-react';
import { getAppointments, cancelAppointment, getReminders, triggerReminder } from '../services/api';
import { translations } from '../i18n/translations';
import { formatFriendlyDate } from '../utils/dateFormatter';

interface AppointmentsProps {
  language: string;
  setTab: (tab: string) => void;
  onSelectBooking?: (booking: any) => void;
}

export const Appointments: React.FC<AppointmentsProps> = ({ language, setTab, onSelectBooking }) => {
  const t = translations[language] || translations.en;
  const [appointments, setAppointments] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [tab, setTabFilter] = useState<'upcoming' | 'past'>('upcoming');

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Polling every 5s for live status updates
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const apts = await getAppointments();
      setAppointments(apts);
      const rems = await getReminders();
      setReminders(rems);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = async (id: string) => {
    if (window.confirm("Are you sure you want to cancel this appointment?")) {
      await cancelAppointment(id);
      loadData();
    }
  };

  const handleReschedule = (apt: any) => {
    if (window.confirm("Reschedule this appointment using voice assistant?")) {
      setTab('voice');
    }
  };

  const handleTrigger = async (id: string, message: string) => {
    const res = await triggerReminder(id);
    alert(res.message);
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : language === 'ta' ? 'ta-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  const speakAppointment = (apt: any) => {
    if ('speechSynthesis' in window) {
      const text = `Sample Clinic appointment at ${apt.clinic_name}, doctor ${apt.doctor}, on ${formatFriendlyDate(apt.date, apt.time)}.`;
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const filteredApts = appointments.filter((apt: any) => {
    if (tab === 'upcoming') return apt.status === 'upcoming' || apt.status === 'Arrived';
    return apt.status === 'completed' || apt.status === 'cancelled' || apt.status === 'No-show';
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 mb-16">
      <h2 className="text-3xl font-bold text-navy mb-2">{t.appointments || 'My Appointments'}</h2>
      <p className="text-gray-600 text-sm mb-6">Manage your upcoming bookings, live tokens, and reminders.</p>

      {/* Tabs */}
      <div className="flex gap-3 mb-6 border-b pb-4">
        <button
          onClick={() => setTabFilter('upcoming')}
          className={`px-5 py-2 rounded-2xl font-bold text-sm transition ${tab === 'upcoming' ? 'bg-teal text-white shadow' : 'bg-white text-gray-600 border'}`}
        >
          Upcoming Bookings
        </button>
        <button
          onClick={() => setTabFilter('past')}
          className={`px-5 py-2 rounded-2xl font-bold text-sm transition ${tab === 'past' ? 'bg-teal text-white shadow' : 'bg-white text-gray-600 border'}`}
        >
          Past / Cancelled
        </button>
      </div>

      {/* Reminders section */}
      <div className="bg-teal/10 border border-teal/20 rounded-3xl p-6 mb-8">
        <div className="flex items-center gap-3 mb-3">
          <Bell className="text-teal" size={24} />
          <h3 className="font-bold text-navy text-lg">Voice Reminders</h3>
        </div>
        {reminders.map((r: any) => (
          <div key={r.id} className="bg-white p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
            <p className="text-sm font-medium text-navy">{r.message}</p>
            <button
              onClick={() => handleTrigger(r.id, r.message)}
              className="bg-teal text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-teal/90 flex items-center gap-1.5 whitespace-nowrap shadow"
            >
              <Volume2 size={16} /> Trigger Reminder
            </button>
          </div>
        ))}
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {filteredApts.map((apt: any) => (
          <div key={apt.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold bg-teal/10 text-teal px-3 py-1 rounded-full">Sample Clinic</span>
                <span className={`text-xs font-bold px-3 py-0.5 rounded-full ${apt.status === 'upcoming' || apt.status === 'Arrived' ? 'bg-success/10 text-success' : 'bg-red-100 text-emergency'}`}>
                  {apt.status.toUpperCase()}
                </span>
                <span className="text-xs font-mono text-gray-500">Ref: {apt.reference}</span>
              </div>
              <h3 className="text-xl font-bold text-navy mt-1">{apt.clinic_name}</h3>
              <p className="text-sm text-gray-700 font-medium">{apt.doctor} • <span className="text-teal">{apt.specialty}</span></p>

              <div className="mt-2 space-y-1 text-xs text-gray-600">
                <p>👤 <strong>For: {apt.booked_by || 'Lakshmamma'}</strong> ({apt.booked_by === 'Lakshmamma' ? 'Booked by you' : 'Booked by Ravi (son)'})</p>
                <p>📍 {apt.area}, Hyderabad | 📅 {formatFriendlyDate(apt.date, apt.time)} | 💰 ₹{apt.fee}</p>
                <p className="text-cyan font-bold">🟢 Now serving #4 • Your token: #{apt.token_no || 7}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full md:w-auto">
              <button
                onClick={() => {
                  if (onSelectBooking) onSelectBooking(apt);
                  setTab('visit-pass');
                }}
                className="bg-cyan/20 text-navy px-4 py-2 rounded-xl text-xs font-bold hover:bg-cyan/30 flex items-center justify-center gap-1.5 shadow-sm"
              >
                <QrCode size={16} /> Show Visit Pass (QR)
              </button>
              <button
                onClick={() => speakAppointment(apt)}
                className="bg-teal/10 text-teal px-4 py-2 rounded-xl text-xs font-bold hover:bg-teal/20 flex items-center justify-center gap-1.5"
              >
                <Volume2 size={16} /> Read Aloud
              </button>
              {(apt.status === 'upcoming' || apt.status === 'Arrived') && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReschedule(apt)}
                    className="flex-1 bg-gray-100 text-navy px-3 py-2 rounded-xl text-xs font-bold hover:bg-gray-200 flex items-center justify-center gap-1"
                  >
                    <RefreshCw size={14} /> Reschedule
                  </button>
                  <button
                    onClick={() => handleCancel(apt.id)}
                    className="flex-1 bg-red-50 text-emergency px-3 py-2 rounded-xl text-xs font-bold hover:bg-red-100 flex items-center justify-center gap-1"
                  >
                    <XCircle size={14} /> Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
