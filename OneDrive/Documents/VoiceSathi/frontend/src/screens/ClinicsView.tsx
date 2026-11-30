import React, { useState, useEffect, useRef } from 'react';
import { Stethoscope, MapPin, DollarSign, Volume2, Calendar, AlertCircle, RotateCcw, List, Map as MapIcon } from 'lucide-react';
import { getClinics } from '../services/api';
import { translations } from '../i18n/translations';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Custom teal pin divIcon
const customIcon = L.divIcon({
  className: 'custom-leaflet-pin',
  html: `<div style="background-color: #0D9488; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

function MapController({ clinics }: { clinics: any[] }) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    if (clinics.length > 0) {
      const validPoints = clinics.filter(c => c.lat && c.lng).map(c => [c.lat, c.lng] as [number, number]);
      if (validPoints.length > 0) {
        const bounds = L.latLngBounds(validPoints);
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
      }
    }
  }, [clinics, map]);
  return null;
}

interface ClinicsViewProps {
  language: string;
  setTab: (tab: string) => void;
}

export const ClinicsView: React.FC<ClinicsViewProps> = ({ language, setTab }) => {
  const t = translations[language] || translations.en;
  const [clinics, setClinics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [areaFilter, setAreaFilter] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const [viewMode, setViewMode] = useState<'both' | 'list' | 'map'>('both');

  useEffect(() => {
    loadClinics();
  }, [areaFilter, specialtyFilter]);

  const loadClinics = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getClinics(areaFilter || undefined, specialtyFilter || undefined);
      setClinics(Array.isArray(data) ? data.slice(0, 40) : []);
    } catch (err: any) {
      setError(err.message || 'Failed to load clinics');
    } finally {
      setLoading(false);
    }
  };

  const speakClinic = (c: any) => {
    if ('speechSynthesis' in window) {
      const text = `${c.name}, doctor ${c.doctor}, specialty ${c.specialty}, located in ${c.area}, fee ${c.fee} rupees.`;
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 mb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-bold text-navy">Sample Clinic Directory</h2>
          <p className="text-gray-600 text-sm">Sample clinics across Hyderabad areas with sample slots.</p>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          {/* Mobile view toggle */}
          <div className="flex md:hidden bg-gray-200 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${viewMode === 'list' ? 'bg-teal text-white' : 'text-gray-700'}`}
            >
              <List size={14} /> List
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${viewMode === 'map' ? 'bg-teal text-white' : 'text-gray-700'}`}
            >
              <MapIcon size={14} /> Map
            </button>
          </div>

          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="bg-white border border-gray-300 rounded-xl px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-teal"
          >
            <option value="">All Areas / అన్ని ప్రాంతాలు</option>
            <option value="Kukatpally">Kukatpally</option>
            <option value="Ameerpet">Ameerpet</option>
            <option value="Secunderabad">Secunderabad</option>
            <option value="Gachibowli">Gachibowli</option>
            <option value="Madhapur">Madhapur</option>
            <option value="Dilsukhnagar">Dilsukhnagar</option>
            <option value="LB Nagar">LB Nagar</option>
            <option value="Miyapur">Miyapur</option>
            <option value="Uppal">Uppal</option>
            <option value="Begumpet">Begumpet</option>
          </select>

          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            className="bg-white border border-gray-300 rounded-xl px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-teal"
          >
            <option value="">All Specialties / అన్ని వైద్యాలు</option>
            <option value="General Physician">General Physician</option>
            <option value="Pediatrician">Pediatrician</option>
            <option value="Dentist">Dentist</option>
            <option value="Eye">Eye / Nethra</option>
            <option value="Ortho">Ortho / Bone</option>
            <option value="Gynecologist">Gynecologist</option>
            <option value="ENT">ENT</option>
            <option value="Cardiologist">Cardiologist</option>
            <option value="Dermatologist">Dermatologist</option>
          </select>
        </div>
      </div>

      {/* Map View (Visible on desktop or when map view selected on mobile) */}
      {(viewMode === 'both' || viewMode === 'map') && (
        <div className="w-full h-[260px] md:h-[360px] rounded-3xl overflow-hidden shadow-sm border border-gray-200 mb-8 z-10">
          <MapContainer center={[17.3850, 78.4867]} zoom={11} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapController clinics={clinics} />
            {clinics.map((c: any) => (
              c.lat && c.lng ? (
                <Marker key={c.id} position={[c.lat, c.lng]} icon={customIcon}>
                  <Popup>
                    <div className="text-navy">
                      <strong>{c.name}</strong><br />
                      {c.doctor} ({c.specialty})<br />
                      Fee: ₹{c.fee}<br />
                      <button onClick={() => setTab('voice')} className="mt-2 bg-teal text-white px-3 py-1 rounded text-xs font-bold">
                        View slots & book
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ) : null
            ))}
          </MapContainer>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 animate-pulse h-48">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
              <div className="h-10 bg-gray-200 rounded-2xl w-full"></div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center">
          <AlertCircle size={48} className="text-emergency mx-auto mb-3" />
          <h3 className="text-xl font-bold text-navy mb-1">Failed to load clinics</h3>
          <p className="text-sm text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadClinics}
            className="bg-teal text-white px-6 py-2.5 rounded-xl font-bold hover:bg-teal/90 inline-flex items-center gap-2 shadow"
          >
            <RotateCcw size={16} /> Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && clinics.length === 0 && (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
          <Stethoscope size={48} className="text-gray-400 mx-auto mb-3" />
          <h3 className="text-xl font-bold text-navy mb-1">No clinics match your filters</h3>
          <p className="text-sm text-gray-500 mb-6">Try changing your area or specialty selection.</p>
          <button
            onClick={() => { setAreaFilter(''); setSpecialtyFilter(''); }}
            className="bg-teal text-white px-6 py-2.5 rounded-xl font-bold hover:bg-teal/90 shadow"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Clinic Cards (Visible on desktop or when list view selected on mobile) */}
      {!loading && !error && clinics.length > 0 && (viewMode === 'both' || viewMode === 'list') && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clinics.map((c: any) => (
            <div key={c.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold bg-teal/10 text-teal px-3 py-1 rounded-full">Sample Data</span>
                  <button onClick={() => speakClinic(c)} className="text-teal hover:bg-teal/10 p-1.5 rounded-full" title="Read aloud">
                    <Volume2 size={18} />
                  </button>
                </div>
                <h3 className="text-xl font-bold text-navy mb-1">{c.name}</h3>
                <p className="text-sm font-medium text-gray-700 mb-2">{c.doctor} • <span className="text-teal">{c.specialty}</span></p>

                <div className="space-y-1.5 text-xs text-gray-500 mb-4">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-gray-400" /> {c.area}, Hyderabad
                  </div>
                  <div className="flex items-center gap-1.5">
                    <DollarSign size={14} className="text-gray-400" /> Consultation Fee: ₹{c.fee}
                  </div>
                  <div>Languages: {c.languages.join(', ')}</div>
                  <div>Hours: {c.hours}</div>
                </div>
              </div>

              <button
                onClick={() => setTab('voice')}
                className="w-full bg-teal text-white py-3 rounded-2xl font-bold hover:bg-teal/90 shadow transition flex items-center justify-center gap-2"
              >
                <Calendar size={18} /> Book with Voice
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
