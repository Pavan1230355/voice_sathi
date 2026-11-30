import React, { useState } from 'react';
import { Home, Calendar, Users, Stethoscope, Eye, Shield, ChevronDown, Sparkles, PhoneCall, Building2, Info, RotateCcw } from 'lucide-react';
import { translations } from '../i18n/translations';

interface NavbarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  elderMode: boolean;
  setElderMode: (val: boolean) => void;
  onResetDemo?: () => void;
  onStartTour?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setTab,
  language,
  setLanguage,
  elderMode,
  setElderMode,
  onResetDemo,
  onStartTour
}) => {
  const t = translations[language] || translations.en;
  const [judgesMenuOpen, setJudgesMenuOpen] = useState(false);

  const handleLangChange = (newLang: string) => {
    setLanguage(newLang);
    try {
      localStorage.setItem('voicesathi_lang', newLang);
    } catch (e) {}
  };

  return (
    <>
      <header className="bg-navy text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setTab('home')}>
            <div className="bg-teal text-white p-2 rounded-2xl text-2xl">🩺</div>
            <div>
              <h1 className="text-xl font-bold tracking-wide">VoiceSathi</h1>
              <p className="text-xs text-cyan">Healthcare access, simply by speaking</p>
            </div>
          </div>

          {/* Patient Nav (Desktop) */}
          <nav className="hidden md:flex items-center gap-2">
            <button
              onClick={() => setTab('home')}
              className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 transition ${currentTab === 'home' ? 'bg-teal text-white' : 'hover:bg-white/10'}`}
            >
              <Home size={16} /> Home
            </button>
            <button
              onClick={() => setTab('clinics')}
              className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 transition ${currentTab === 'clinics' ? 'bg-teal text-white' : 'hover:bg-white/10'}`}
            >
              <Stethoscope size={16} /> {t.clinics || 'Find Clinics'}
            </button>
            <button
              onClick={() => setTab('appointments')}
              className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 transition ${currentTab === 'appointments' ? 'bg-teal text-white' : 'hover:bg-white/10'}`}
            >
              <Calendar size={16} /> {t.appointments || 'My Appointments'}
            </button>
            <button
              onClick={() => setTab('family')}
              className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 transition ${currentTab === 'family' ? 'bg-teal text-white' : 'hover:bg-white/10'}`}
            >
              <Users size={16} /> {t.familyMode || 'Family'}
            </button>
          </nav>

          <div className="flex items-center gap-3">
            {/* Language Selector */}
            <select
              value={language}
              onChange={(e) => handleLangChange(e.target.value)}
              className="bg-white/10 text-white border border-white/20 rounded-xl px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-teal"
            >
              <option value="te" className="text-navy">తెలుగు</option>
              <option value="hi" className="text-navy">हिन्दी</option>
              <option value="ta" className="text-navy">தமிழ்</option>
              <option value="en" className="text-navy">English</option>
            </select>

            {/* Elder Mode Button (Larger, higher contrast, clearly showing when ON) */}
            <button
              onClick={() => setElderMode(!elderMode)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border-2 ${elderMode ? 'bg-yellow-300 text-navy border-yellow-400 ring-2 ring-yellow-300' : 'bg-white/20 text-white border-white/30 hover:bg-white/30'}`}
              title="Toggle high contrast and larger text for elders"
            >
              <Eye size={16} /> {elderMode ? 'Elder Mode: ON' : 'Elder Mode'}
            </button>

            {/* Demo / Judges Menu Dropdown */}
            <div className="relative">
              <button
                onClick={() => setJudgesMenuOpen(!judgesMenuOpen)}
                className="bg-teal hover:bg-teal/90 text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shadow"
              >
                <Sparkles size={14} /> Demo / Judges <ChevronDown size={14} />
              </button>

              {judgesMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white text-navy rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 text-left">
                  <div className="px-4 py-2 border-b text-xs font-bold text-gray-400 uppercase tracking-wider">Judges & Demo Tools</div>

                  <button
                    onClick={() => { setTab('clinic-portal'); setJudgesMenuOpen(false); }}
                    className="w-full px-4 py-3 hover:bg-bglight flex items-start gap-3 transition text-sm"
                  >
                    <Building2 size={18} className="text-teal mt-0.5" />
                    <div>
                      <p className="font-bold">Clinic Portal</p>
                      <p className="text-xs text-gray-500">Two-sided queue & token management</p>
                    </div>
                  </button>

                  <button
                    onClick={() => { setTab('ivr'); setJudgesMenuOpen(false); }}
                    className="w-full px-4 py-3 hover:bg-bglight flex items-start gap-3 transition text-sm"
                  >
                    <PhoneCall size={18} className="text-teal mt-0.5" />
                    <div>
                      <p className="font-bold">Phone IVR Mode</p>
                      <p className="text-xs text-gray-500">Keypad simulation for feature phones</p>
                    </div>
                  </button>

                  <button
                    onClick={() => { setTab('admin'); setJudgesMenuOpen(false); }}
                    className="w-full px-4 py-3 hover:bg-bglight flex items-start gap-3 transition text-sm"
                  >
                    <Shield size={18} className="text-teal mt-0.5" />
                    <div>
                      <p className="font-bold">Admin Dashboard</p>
                      <p className="text-xs text-gray-500">Live analytics & metrics computed from store</p>
                    </div>
                  </button>

                  <button
                    onClick={() => { setTab('about'); setJudgesMenuOpen(false); }}
                    className="w-full px-4 py-3 hover:bg-bglight flex items-start gap-3 transition text-sm"
                  >
                    <Info size={18} className="text-teal mt-0.5" />
                    <div>
                      <p className="font-bold">About & Privacy</p>
                      <p className="text-xs text-gray-500">Mission, data handling & emergency info</p>
                    </div>
                  </button>

                  {onStartTour && (
                    <button
                      onClick={() => { onStartTour(); setJudgesMenuOpen(false); }}
                      className="w-full px-4 py-3 hover:bg-teal/10 flex items-start gap-3 transition text-sm text-teal font-bold border-t"
                    >
                      <Sparkles size={18} className="mt-0.5" />
                      <div>
                        <p>Guided Demo Tour</p>
                        <p className="text-xs text-gray-500">Auto-plays golden demo path in Telugu</p>
                      </div>
                    </button>
                  )}

                  {onResetDemo && (
                    <button
                      onClick={() => { onResetDemo(); setJudgesMenuOpen(false); }}
                      className="w-full px-4 py-3 hover:bg-red-50 flex items-start gap-3 transition text-sm text-emergency border-t font-bold"
                    >
                      <RotateCcw size={18} className="mt-0.5" />
                      <div>
                        <p>Reset Demo Data</p>
                        <p className="text-xs text-gray-500">Clears sessions, bookings & reseeds</p>
                      </div>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (<768px) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 flex justify-around py-2 shadow-lg">
        <button
          onClick={() => setTab('home')}
          className={`flex flex-col items-center text-xs font-semibold ${currentTab === 'home' ? 'text-teal' : 'text-gray-500'}`}
        >
          <Home size={20} />
          <span>Home</span>
        </button>
        <button
          onClick={() => setTab('clinics')}
          className={`flex flex-col items-center text-xs font-semibold ${currentTab === 'clinics' ? 'text-teal' : 'text-gray-500'}`}
        >
          <Stethoscope size={20} />
          <span>Clinics</span>
        </button>
        <button
          onClick={() => setTab('appointments')}
          className={`flex flex-col items-center text-xs font-semibold ${currentTab === 'appointments' ? 'text-teal' : 'text-gray-500'}`}
        >
          <Calendar size={20} />
          <span>Bookings</span>
        </button>
        <button
          onClick={() => setTab('family')}
          className={`flex flex-col items-center text-xs font-semibold ${currentTab === 'family' ? 'text-teal' : 'text-gray-500'}`}
        >
          <Users size={20} />
          <span>Family</span>
        </button>
      </div>
    </>
  );
};
