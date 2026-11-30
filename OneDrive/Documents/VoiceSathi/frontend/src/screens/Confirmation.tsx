import React from 'react';
import { CheckCircle, Share2, Calendar, Home, QrCode } from 'lucide-react';
import { translations } from '../i18n/translations';

interface ConfirmationProps {
  language: string;
  setTab: (tab: string) => void;
  bookingData?: any;
  onViewPass?: () => void;
}

export const Confirmation: React.FC<ConfirmationProps> = ({ language, setTab, bookingData, onViewPass }) => {
  const t = translations[language] || translations.en;
  const clinic = bookingData?.clinic || {
    name: "Sample - Sri Sai Family Clinic",
    doctor: "Dr. Ramesh Babu",
    specialty: "General Physician",
    area: "Kukatpally",
    fee: 300
  };
  const reference = bookingData?.reference || "VS-20261201-4821";

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(`🏥 VoiceSathi Booking Confirmed!\nReference: ${reference}\nClinic: ${clinic.name}\nDoctor: ${clinic.doctor} (${clinic.specialty})\nArea: ${clinic.area}\nFee: ₹${clinic.fee}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleDownloadICS = () => {
    const icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:Doctor Appointment - ${clinic.name}\nDESCRIPTION:Booked via VoiceSathi. Ref: ${reference}\nLOCATION:${clinic.area}, Hyderabad\nDTSTART:20261201T103000Z\nDTEND:20261201T110000Z\nEND:VEVENT\nEND:VCALENDAR`;
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `appointment-${reference}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8 text-center">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <CheckCircle size={64} className="text-success mx-auto mb-4 animate-bounce" />
        <h2 className="text-3xl font-bold text-navy mb-1">Appointment Confirmed!</h2>
        <p className="text-sm text-gray-500 mb-6 font-mono">Reference: {reference}</p>

        <div className="bg-bglight p-6 rounded-2xl text-left space-y-3 mb-6 border border-gray-200">
          <div className="flex justify-between">
            <span className="text-gray-500 text-sm">Clinic:</span>
            <span className="font-bold text-navy">{clinic.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 text-sm">Doctor:</span>
            <span className="font-bold text-navy">{clinic.doctor} ({clinic.specialty})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 text-sm">Location:</span>
            <span className="font-bold text-navy">{clinic.area}, Hyderabad</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 text-sm">Date & Time:</span>
            <span className="font-bold text-navy">Tomorrow, 1 Dec • 10:30 AM</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 text-sm">Consultation Fee:</span>
            <span className="font-bold text-success">₹{clinic.fee} (Pay at clinic)</span>
          </div>
        </div>

        <div className="space-y-3">
          {onViewPass && (
            <button
              onClick={onViewPass}
              className="w-full bg-cyan text-navy py-3.5 rounded-2xl font-extrabold flex items-center justify-center gap-2 shadow hover:bg-cyan/90"
            >
              <QrCode size={20} /> View QR Visit Pass (Show at Reception)
            </button>
          )}
          <button
            onClick={handleWhatsAppShare}
            className="w-full bg-[#25D366] hover:bg-[#20ba5a] text-white py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 shadow"
          >
            <Share2 size={20} /> {t.shareWhatsApp}
          </button>
          <button
            onClick={handleDownloadICS}
            className="w-full bg-teal hover:bg-teal/95 text-white py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 shadow"
          >
            <Calendar size={20} /> {t.addToCalendar}
          </button>
          <button
            onClick={() => setTab('home')}
            className="w-full bg-navy hover:bg-navy/90 text-white py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 shadow"
          >
            <Home size={20} /> Go Home / హోమ్
          </button>
        </div>
      </div>
    </div>
  );
};
