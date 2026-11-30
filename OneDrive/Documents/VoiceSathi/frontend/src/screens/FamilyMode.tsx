import React, { useState } from 'react';
import { Users, UserPlus, Trash2, ShieldCheck, CheckSquare, Square } from 'lucide-react';
import { translations } from '../i18n/translations';

interface FamilyModeProps {
  language: string;
}

export const FamilyMode: React.FC<FamilyModeProps> = ({ language }) => {
  const t = translations[language] || translations.en;
  const [links, setLinks] = useState([
    { id: 'fam_01', helper_name: 'Ravi', relation: 'Son', phone: '+91 98XXX XX210', patient_name: 'Lakshmamma' }
  ]);
  const [helperName, setHelperName] = useState('');
  const [relation, setRelation] = useState('Son');
  const [phone, setPhone] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!helperName || !phone || !consentGiven) return;
    setLinks([...links, {
      id: 'fam_' + Date.now(),
      helper_name: helperName,
      relation,
      phone: phone.length > 8 ? phone.substring(0, 5) + 'XXX XX' + phone.slice(-3) : phone,
      patient_name: 'Lakshmamma'
    }]);
    setHelperName('');
    setPhone('');
    setConsentGiven(false);
  };

  const handleRevoke = (id: string, name: string) => {
    if (window.confirm(`Remove ${name}'s access? Yes / No`)) {
      setLinks(links.filter(l => l.id !== id));
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 mb-16">
      <div className="flex items-center gap-3 mb-2">
        <Users className="text-teal" size={32} />
        <h2 className="text-3xl font-bold text-navy">{t.familyMode || 'Family Helper'}</h2>
      </div>
      <p className="text-gray-600 text-sm mb-8">
        Your consent is required and you can remove access anytime. Family helpers can assist in booking and managing your appointments.
      </p>

      {/* Active Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {links.map((link) => (
          <div key={link.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <ShieldCheck size={18} className="text-success" />
                <span className="font-bold text-navy text-lg">{link.helper_name} ({link.relation})</span>
              </div>
              <p className="text-sm text-gray-600">Phone: {link.phone}</p>
              <p className="text-xs text-teal font-medium mt-1">Managing bookings for: {link.patient_name}</p>
            </div>
            <button
              onClick={() => handleRevoke(link.id, link.helper_name)}
              className="text-emergency hover:bg-red-50 p-2 rounded-xl"
              title="Revoke access"
            >
              <Trash2 size={20} />
            </button>
          </div>
        ))}
      </div>

      {/* Add family form */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 max-w-xl">
        <h3 className="text-xl font-bold text-navy mb-4 flex items-center gap-2">
          <UserPlus size={20} className="text-teal" /> Add Family Helper
        </h3>
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Helper Name</label>
            <input
              type="text"
              value={helperName}
              onChange={(e) => setHelperName(e.target.value)}
              placeholder="e.g. Ravi Kumar"
              className="w-full border rounded-xl px-4 py-2 focus:ring-2 focus:ring-teal focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Relation</label>
            <select
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              className="w-full border rounded-xl px-4 py-2 focus:ring-2 focus:ring-teal focus:outline-none bg-white"
            >
              <option value="Son">Son</option>
              <option value="Daughter">Daughter</option>
              <option value="Spouse">Spouse</option>
              <option value="Caregiver">Caregiver</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full border rounded-xl px-4 py-2 focus:ring-2 focus:ring-teal focus:outline-none"
              required
            />
          </div>

          {/* Required Consent Checkbox */}
          <div className="flex items-start gap-3 pt-2">
            <input
              type="checkbox"
              id="consent"
              checked={consentGiven}
              onChange={(e) => setConsentGiven(e.target.checked)}
              className="mt-1 w-5 h-5 text-teal rounded border-gray-300 focus:ring-teal"
              required
            />
            <label htmlFor="consent" className="text-xs text-gray-700 leading-relaxed cursor-pointer">
              I allow this person to view and manage my appointments. Your consent is required and you can remove access anytime.
            </label>
          </div>

          <button
            type="submit"
            disabled={!consentGiven}
            className={`w-full py-3 rounded-2xl font-bold shadow transition ${consentGiven ? 'bg-teal hover:bg-teal/90 text-white' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
          >
            Add helper
          </button>
        </form>
      </div>
    </div>
  );
};
