import React from 'react';
import { ShieldCheck, Stethoscope, PhoneCall, HelpCircle, ArrowLeft } from 'lucide-react';

interface AboutViewProps {
  setTab: (tab: string) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ setTab }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 mb-16 text-left">
      <button onClick={() => setTab('home')} className="flex items-center gap-1 text-gray-600 hover:text-navy font-medium mb-6">
        <ArrowLeft size={18} /> Back to Home
      </button>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-200 space-y-6">
        <div>
          <span className="text-xs bg-teal/10 text-teal px-3 py-1 rounded-full font-bold">About VoiceSathi</span>
          <h2 className="text-3xl font-bold text-navy mt-2">Healthcare access, simply by speaking.</h2>
          <p className="text-gray-600 mt-2 leading-relaxed">
            VoiceSathi is an accessible, voice-first healthcare access tool designed specifically for elderly and low-literacy individuals in India. It enables users to book doctor appointments effortlessly by speaking in their regional language (Telugu, Hindi, Tamil, English), with every important detail read back and confirmed before booking.
          </p>
        </div>

        <div className="bg-bglight p-6 rounded-2xl border">
          <h3 className="font-bold text-navy text-lg mb-2 flex items-center gap-2">
            <ShieldCheck className="text-success" size={22} /> Privacy & Data Handling
          </h3>
          <p className="text-sm text-gray-700 leading-relaxed">
            We respect your privacy. Voice recordings are processed in your browser and are never saved on servers. Transcripts are stored temporarily solely for the duration of the session. Family helper access requires explicit consent and can be revoked at any time.
          </p>
        </div>

        <div className="bg-red-50 border border-red-200 p-6 rounded-2xl">
          <h3 className="font-bold text-emergency text-lg mb-2 flex items-center gap-2">
            <PhoneCall className="text-emergency" size={22} /> Emergency Numbers
          </h3>
          <p className="text-sm text-gray-800 mb-3">
            VoiceSathi is an access tool, not a medical diagnosis chatbot. If you or someone else is experiencing an emergency, call immediately:
          </p>
          <div className="flex gap-4">
            <a href="tel:108" className="bg-emergency text-white px-6 py-2.5 rounded-xl font-bold shadow">Ambulance: 108</a>
            <a href="tel:112" className="bg-navy text-white px-6 py-2.5 rounded-xl font-bold shadow">Emergency: 112</a>
          </div>
        </div>

        <div className="bg-gray-50 border p-6 rounded-2xl text-xs text-gray-500 space-y-2">
          <p><strong>Known Limitations & Demo Disclaimers:</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Clinics and slots are sample demo data across Hyderabad.</li>
            <li>Bookings are simulated demo reservations.</li>
            <li>Phone-line IVR and token status updates are simulated for demonstration.</li>
            <li>SMS notifications require external telephony provider configuration.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
