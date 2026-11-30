import React, { useState } from 'react';
import { Phone, PhoneOff, Volume2, Hash } from 'lucide-react';

export const IvrPhone: React.FC = () => {
  const [step, setStep] = useState('lang'); // lang, main, booked
  const [lang, setLang] = useState('te');
  const [log, setLog] = useState<string[]>(["IVR Call Connected. Press 1 for Telugu, 2 for Hindi, 3 for Tamil, 4 for English."]);

  const handlePress = (digit: string) => {
    if (step === 'lang') {
      const mapping: Record<string, string> = { '1': 'te', '2': 'hi', '3': 'ta', '4': 'en' };
      const selectedLang = mapping[digit] || 'te';
      setLang(selectedLang);
      setStep('main');
      setLog(prev => [...prev, `Pressed ${digit}`, `Language set to ${selectedLang}. Press 1 to Book General Doctor, 2 for Dentist, 3 for Pediatrician.`]);
    } else if (step === 'main') {
      if (digit === '1' || digit === '2' || digit === '3') {
        setStep('booked');
        setLog(prev => [...prev, `Pressed ${digit}`, `Appointment booked successfully! Reference: VS-IVR-9982.`]);
      }
    }
  };

  const resetCall = () => {
    setStep('lang');
    setLog(["IVR Call Connected. Press 1 for Telugu, 2 for Hindi, 3 for Tamil, 4 for English."]);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8 text-center">
      <div className="bg-gray-900 text-white rounded-[40px] p-8 shadow-2xl border-4 border-gray-700 relative">
        <div className="w-24 h-4 bg-gray-700 rounded-full mx-auto mb-6"></div>

        <div className="bg-gray-800 p-4 rounded-2xl mb-6 text-left font-mono text-xs text-green-400 h-48 overflow-y-auto space-y-2 border border-gray-700">
          <p className="text-gray-400 font-bold">--- Feature Phone IVR Simulation ---</p>
          {log.map((item, idx) => (
            <p key={idx}>&gt; {item}</p>
          ))}
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((digit) => (
            <button
              key={digit}
              onClick={() => handlePress(digit)}
              className="bg-gray-800 hover:bg-gray-700 active:bg-gray-600 text-white text-2xl font-bold py-4 rounded-2xl shadow border border-gray-700 flex items-center justify-center"
            >
              {digit}
            </button>
          ))}
        </div>

        <div className="flex justify-center gap-4">
          <button onClick={resetCall} className="bg-red-600 hover:bg-red-700 text-white p-4 rounded-full shadow">
            <PhoneOff size={24} />
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-4">Simulated IVR for feature phones (requires telephony integration in production).</p>
      </div>
    </div>
  );
};
