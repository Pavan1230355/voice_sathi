import React from 'react';
import { X, AlertCircle } from 'lucide-react';

interface SpecialtyHelperModalProps {
  onSelectSpecialty: (spec: string) => void;
  onClose: () => void;
}

export const SpecialtyHelperModal: React.FC<SpecialtyHelperModalProps> = ({ onSelectSpecialty, onClose }) => {
  const bodyAreas = [
    { label: 'Eyes (కన్ను / आँख)', spec: 'Eye', icon: '👁️' },
    { label: 'Teeth (పళ్ళు / दाँत)', spec: 'Dentist', icon: '🦷' },
    { label: 'Ear / Nose / Throat (చెవి, ముక్కు)', spec: 'ENT', icon: '👂' },
    { label: 'Skin (చర్మం / त्वचा)', spec: 'Dermatologist', icon: '✨' },
    { label: 'Bones & Joints (ఎముకలు)', spec: 'Ortho', icon: '🦴' },
    { label: 'Child (పిల్లల డాక్టర్)', spec: 'Pediatrician', icon: '👶' },
    { label: 'Women\'s Health (మహిళల ఆరోగ్యం)', spec: 'Gynecologist', icon: '👩' },
    { label: 'Heart (గుండె)', spec: 'Cardiologist', icon: '❤️' },
    { label: 'General / Not Sure (సాధారణ)', spec: 'General Physician', icon: '🩺' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-navy">
          <X size={24} />
        </button>

        <h3 className="text-2xl font-bold text-navy mb-1">Which doctor should I see?</h3>
        <p className="text-sm text-gray-500 mb-6">Tap where you have a problem. (Note: This is an assistant guide, not a medical diagnosis.)</p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {bodyAreas.map((item) => (
            <button
              key={item.spec}
              onClick={() => {
                onSelectSpecialty(item.spec);
                onClose();
              }}
              className="p-4 rounded-2xl border-2 border-gray-100 hover:border-teal hover:bg-teal/5 flex flex-col items-center justify-center text-center transition shadow-sm"
            >
              <span className="text-4xl mb-2">{item.icon}</span>
              <span className="font-bold text-navy text-sm">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-left">
          <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={20} />
          <p className="text-xs text-amber-800 leading-relaxed">
            <strong>Guidance:</strong> If you're not sure, a General Physician can always guide you or refer you to the right specialist. VoiceSathi never diagnoses diseases or suggests medicines.
          </p>
        </div>
      </div>
    </div>
  );
};
