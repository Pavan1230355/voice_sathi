import React from 'react';
import { Mic, CheckCircle, Volume2, ShieldAlert } from 'lucide-react';
import { translations } from '../i18n/translations';

interface HomeProps {
  language: string;
  setLanguage: (lang: string) => void;
  startVoiceSession: () => void;
  setTab: (tab: string) => void;
}

export const Home: React.FC<HomeProps> = ({ language, setLanguage, startVoiceSession, setTab }) => {
  const t = translations[language] || translations.en;

  const handleSpeakWelcome = () => {
    if ('speechSynthesis' in window) {
      const texts: Record<string, string> = {
        te: "నమస్కారం! వాయిస్‌సాథ్‌కి స్వాగతం. డాక్టర్ అపాయింట్మెంట్ బుక్ చేయడానికి మైక్ బటన్ నొక్కండి.",
        hi: "नमस्ते! वॉइससाथी में आपका स्वागत है। अपॉइंटमेंट बुक करने के लिए माइक दबाएं।",
        ta: "வணக்கம்! VoiceSathi-க்கு வரவேற்கிறோம்.",
        en: "Namaste! Welcome to VoiceSathi. Tap the microphone to book your doctor appointment."
      };
      const utterance = new SpeechSynthesisUtterance(texts[language] || texts.en);
      utterance.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : language === 'ta' ? 'ta-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 flex flex-col items-center text-center">
      <div className="bg-teal/10 text-teal px-4 py-1.5 rounded-full text-sm font-semibold mb-4 inline-flex items-center gap-2">
        <span>✨ {t.tagline}</span>
        <button onClick={handleSpeakWelcome} className="p-1 hover:bg-teal/20 rounded-full" title="Listen greeting">
          <Volume2 size={16} />
        </button>
      </div>

      <h1 className="text-4xl md:text-5xl font-bold text-navy mb-2">
        {t.greeting}
      </h1>
      <p className="text-lg text-gray-600 mb-8 max-w-xl">
        Book a doctor's appointment just by speaking in your own language. No typing required.
      </p>

      {/* 4 Language Tiles */}
      <div className="w-full mb-8">
        <p className="text-sm font-medium text-gray-500 mb-3">{t.selectLang}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { code: 'te', label: 'తెలుగు', sub: 'Telugu' },
            { code: 'hi', label: 'हिन्दी', sub: 'Hindi' },
            { code: 'ta', label: 'தமிழ்', sub: 'Tamil' },
            { code: 'en', label: 'English', sub: 'English' }
          ].map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                setLanguage(lang.code);
                startVoiceSession();
              }}
              className={`p-6 rounded-2xl border-2 flex flex-col items-center justify-center transition min-h-[90px] shadow-sm ${language === lang.code ? 'border-teal bg-teal/5 ring-2 ring-teal/20' : 'border-gray-200 bg-white hover:border-teal/50'}`}
            >
              <span className="text-2xl font-bold text-navy mb-1">{lang.label}</span>
              <span className="text-xs text-gray-500">{lang.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Giant Mic Button */}
      <div className="my-6">
        <button
          onClick={startVoiceSession}
          className="bg-teal hover:bg-teal/90 text-white w-32 h-32 md:w-40 md:h-40 rounded-full flex flex-col items-center justify-center shadow-2xl transition transform hover:scale-105 active:scale-95 group relative"
        >
          <div className="absolute inset-0 rounded-full border-4 border-teal/40 animate-ping opacity-75"></div>
          <Mic size={52} className="mb-2 group-hover:animate-bounce" />
          <span className="text-sm font-bold tracking-wide">SPEAK / మాట్లాడండి</span>
        </button>
      </div>

      {/* 3 Icon Steps */}
      <div className="w-full bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
        <div className="flex items-start gap-4">
          <div className="bg-teal/10 text-teal p-3 rounded-xl font-bold">1</div>
          <div>
            <h3 className="font-semibold text-navy">Choose Language</h3>
            <p className="text-sm text-gray-600">Tap your preferred language tile.</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <div className="bg-teal/10 text-teal p-3 rounded-xl font-bold">2</div>
          <div>
            <h3 className="font-semibold text-navy">Speak Naturally</h3>
            <p className="text-sm text-gray-600">Say doctor type, area, and time.</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <div className="bg-teal/10 text-teal p-3 rounded-xl font-bold">3</div>
          <div>
            <h3 className="font-semibold text-navy">Confirm & Book</h3>
            <p className="text-sm text-gray-600">Review read-back details and confirm.</p>
          </div>
        </div>
      </div>

      {/* Emergency quick bar */}
      <div className="mt-8 bg-red-50 border border-red-200 rounded-2xl p-4 w-full flex items-center justify-between text-left">
        <div className="flex items-center gap-3">
          <ShieldAlert className="text-emergency" size={28} />
          <div>
            <h4 className="font-bold text-emergency">Medical Emergency?</h4>
            <p className="text-xs text-gray-600">Call ambulance 108 or emergency 112 instantly.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <a href="tel:108" className="bg-emergency text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-emergency/90 shadow">
            Call 108
          </a>
          <a href="tel:112" className="bg-navy text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-navy/90 shadow">
            Call 112
          </a>
        </div>
      </div>
    </div>
  );
};
