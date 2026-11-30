import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Home } from './screens/Home';
import { VoiceAssistant } from './screens/VoiceAssistant';
import { ClinicsView } from './screens/ClinicsView';
import { Confirmation } from './screens/Confirmation';
import { Appointments } from './screens/Appointments';
import { FamilyMode } from './screens/FamilyMode';
import { AdminDashboard } from './screens/AdminDashboard';
import { ClinicPortal } from './screens/ClinicPortal';
import { IvrPhone } from './screens/IvrPhone';
import { VisitPass } from './components/VisitPass';
import { SpecialtyHelperModal } from './components/SpecialtyHelperModal';
import { AboutView } from './screens/AboutView';
import { GuidedTourBanner } from './components/GuidedTourBanner';
import { HelpCircle } from 'lucide-react';

export function App() {
  const [currentTab, setTab] = useState('home');
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('voicesathi_lang') || 'te';
    } catch (e) {
      return 'te';
    }
  });
  const [elderMode, setElderMode] = useState(false);
  const [bookingData, setBookingData] = useState<any>(null);
  const [showHelperModal, setShowHelperModal] = useState(false);
  const [tourActive, setTourActive] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('voicesathi_lang', language);
    } catch (e) {}
  }, [language]);

  const startVoiceSession = () => {
    setTab('voice');
  };

  const handleResetDemo = async () => {
    if (window.confirm("Reset all demo data, bookings, and sessions?")) {
      await fetch('/api/assistant/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: 'all' }) });
      await fetch('/api/admin/seed', { method: 'POST' });
      setBookingData(null);
      setTab('home');
      alert("Demo data successfully reset and re-seeded!");
    }
  };

  const handleTourStep = (stepIdx: number) => {
    const tabs = ['home', 'voice', 'voice', 'confirmation', 'visit-pass', 'clinic-portal'];
    setTab(tabs[stepIdx] || 'home');
    if (stepIdx === 3) {
      setBookingData({
        reference: 'VS-20261201-4821',
        clinic: { name: 'Sample - Sri Sai Family Clinic', doctor: 'Dr. Ramesh Babu', specialty: 'General Physician', area: 'Kukatpally', fee: 300 },
        token_no: 7
      });
    }
  };

  // Issue 7: Show floating button ONLY on Home, Clinics and My Appointments
  const showFloatingHelper = ['home', 'clinics', 'appointments'].includes(currentTab);

  return (
    <div className={`min-h-screen bg-bglight text-navy ${elderMode ? 'text-xl' : 'text-base'}`}>
      <Navbar
        currentTab={currentTab}
        setTab={setTab}
        language={language}
        setLanguage={setLanguage}
        elderMode={elderMode}
        setElderMode={setElderMode}
        onResetDemo={handleResetDemo}
        onStartTour={() => setTourActive(true)}
      />

      {tourActive && (
        <GuidedTourBanner
          onStep={handleTourStep}
          onClose={() => setTourActive(false)}
        />
      )}

      {/* Floating Specialty Helper Button - placed above mobile bottom nav */}
      {showFloatingHelper && (
        <div className="fixed bottom-20 right-6 z-40">
          <button
            onClick={() => setShowHelperModal(true)}
            className="bg-navy hover:bg-navy/90 text-white px-4 py-3 rounded-full shadow-2xl flex items-center gap-2 font-bold text-sm"
          >
            <HelpCircle size={20} className="text-cyan" /> Which doctor should I see?
          </button>
        </div>
      )}

      {showHelperModal && (
        <SpecialtyHelperModal
          onClose={() => setShowHelperModal(false)}
          onSelectSpecialty={() => {
            setTab('voice');
          }}
        />
      )}

      <main className="pb-24">
        {currentTab === 'home' && (
          <Home
            language={language}
            setLanguage={setLanguage}
            startVoiceSession={startVoiceSession}
            setTab={setTab}
          />
        )}
        {currentTab === 'voice' && (
          <VoiceAssistant
            language={language}
            setTab={setTab}
            onBookedData={(data) => {
              setBookingData(data);
              setTab('confirmation');
            }}
          />
        )}
        {currentTab === 'clinics' && (
          <ClinicsView
            language={language}
            setTab={setTab}
          />
        )}
        {currentTab === 'confirmation' && (
          <Confirmation
            language={language}
            setTab={setTab}
            bookingData={bookingData}
            onViewPass={() => setTab('visit-pass')}
          />
        )}
        {currentTab === 'visit-pass' && (
          <VisitPass
            bookingData={bookingData}
            onBack={() => setTab('confirmation')}
          />
        )}
        {currentTab === 'appointments' && (
          <Appointments
            language={language}
            setTab={setTab}
            onSelectBooking={(b) => setBookingData(b)}
          />
        )}
        {currentTab === 'family' && (
          <FamilyMode
            language={language}
          />
        )}
        {currentTab === 'clinic-portal' && (
          <ClinicPortal />
        )}
        {currentTab === 'ivr' && (
          <IvrPhone />
        )}
        {currentTab === 'about' && (
          <AboutView setTab={setTab} />
        )}
        {currentTab === 'admin' && (
          <AdminDashboard
            language={language}
          />
        )}
      </main>
    </div>
  );
}

export default App;
