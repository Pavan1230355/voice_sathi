import React, { useState, useEffect } from 'react';
import { QrCode, Download, ArrowLeft, Share2, FileText, CheckCircle, AlertCircle, RotateCcw } from 'lucide-react';

interface VisitPassProps {
  bookingData: any;
  onBack: () => void;
}

export const VisitPass: React.FC<VisitPassProps> = ({ bookingData, onBack }) => {
  const reference = bookingData?.reference || "VS-20261201-4821";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [passImgUrl, setPassImgUrl] = useState<string | null>(null);
  const [qrImgUrl, setQrImgUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    loadPassData();
  }, [reference]);

  const loadPassData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch PNG pass for preview
      const qrRes = await fetch(`/api/appointments/${reference}/qr.png`);
      if (!qrRes.ok) throw new Error(`Failed to load QR code (HTTP ${qrRes.status})`);
      const qrBlob = await qrRes.blob();
      setQrImgUrl(URL.createObjectURL(qrBlob));

      const passRes = await fetch(`/api/appointments/${reference}/pass.png`);
      const contentType = passRes.headers.get("content-type") || "";
      if (!passRes.ok || contentType.includes("text/html")) {
        throw new Error(`Server returned HTML page instead of image (HTTP ${passRes.status}) - check API URL`);
      }
      const passBlob = await passRes.blob();
      setPassImgUrl(URL.createObjectURL(passBlob));
    } catch (err: any) {
      setError(err.message || 'Failed to generate visit pass');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (type: 'png' | 'pdf') => {
    try {
      const res = await fetch(`/api/appointments/${reference}/pass.${type}`);
      if (!res.ok) throw new Error(`Download failed with status ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `VoiceSathi-Pass-${reference}.${type}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setToast(`Successfully downloaded pass as .${type}`);
      setTimeout(() => setToast(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Download failed');
    }
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(`🏥 VoiceSathi Visit Pass\nReference: ${reference}\nClinic: ${bookingData?.clinic?.name || 'Sample Clinic'}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className={`max-w-md mx-auto px-4 py-8 text-center ${fullscreen ? 'fixed inset-0 bg-white z-50 overflow-y-auto max-w-none p-6' : ''}`}>
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="flex items-center gap-1 text-gray-600 hover:text-navy font-medium">
          <ArrowLeft size={18} /> Back
        </button>
        <span className="text-xs bg-teal/10 text-teal px-3 py-1 rounded-full font-bold">Demo Visit Pass</span>
      </div>

      {toast && (
        <div className="bg-success text-white px-4 py-2 rounded-2xl mb-4 text-sm font-bold shadow-md animate-bounce">
          {toast}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-3xl p-12 shadow-xl border border-gray-200 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Generating Visit Pass & QR Code...</p>
        </div>
      )}

      {/* Error State with Retry */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center shadow-xl">
          <AlertCircle size={48} className="text-emergency mx-auto mb-3" />
          <h3 className="text-xl font-bold text-navy mb-1">Pass Generation Error</h3>
          <p className="text-sm text-red-700 mb-6 font-mono bg-white p-3 rounded-xl border">{error}</p>
          <button
            onClick={loadPassData}
            className="bg-teal text-white px-6 py-3 rounded-2xl font-bold hover:bg-teal/90 inline-flex items-center gap-2 shadow"
          >
            <RotateCcw size={18} /> Retry
          </button>
        </div>
      )}

      {/* Success Pass Display */}
      {!loading && !error && (
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-200 text-left relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-teal"></div>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-navy">VoiceSathi Pass</h2>
              <p className="text-xs text-gray-500 font-mono">{reference}</p>
            </div>
            <div className="bg-teal text-white w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-xl">
              #{bookingData?.token_no || 7}
            </div>
          </div>

          <div className="space-y-3 mb-6 bg-bglight p-4 rounded-2xl border">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Patient:</span>
              <span className="font-bold text-navy">{bookingData?.booked_by || 'Lakshmamma'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Clinic:</span>
              <span className="font-bold text-navy">{bookingData?.clinic?.name || 'Sample - Sri Sai Family Clinic'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Doctor:</span>
              <span className="font-bold text-navy">{bookingData?.clinic?.doctor || 'Dr. Ramesh Babu'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Location:</span>
              <span className="font-bold text-navy">{bookingData?.clinic?.area || 'Kukatpally'}, Hyderabad</span>
            </div>
          </div>

          {/* QR Code Preview */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 flex flex-col items-center justify-center mb-6">
            {qrImgUrl ? (
              <img src={qrImgUrl} alt="QR Code" className="w-36 h-36 object-contain mb-2" />
            ) : (
              <div className="w-36 h-36 bg-gray-100 flex items-center justify-center text-xs text-gray-400">QR Loading...</div>
            )}
            <p className="text-xs text-gray-400">Scan to verify at reception desk</p>
          </div>

          {/* Pass Image Preview if available */}
          {passImgUrl && (
            <div className="mb-6 rounded-2xl overflow-hidden border shadow-sm">
              <img src={passImgUrl} alt="Visit Pass Preview" className="w-full h-auto object-cover" />
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={() => handleDownload('png')}
              className="w-full bg-teal text-white py-3.5 rounded-2xl font-bold hover:bg-teal/90 shadow flex items-center justify-center gap-2"
            >
              <Download size={18} /> Download Image (PNG)
            </button>
            <button
              onClick={() => handleDownload('pdf')}
              className="w-full bg-navy text-white py-3.5 rounded-2xl font-bold hover:bg-navy/90 shadow flex items-center justify-center gap-2"
            >
              <FileText size={18} /> Download PDF Pass
            </button>
            <button
              onClick={handleWhatsAppShare}
              className="w-full bg-[#25D366] text-white py-3.5 rounded-2xl font-bold hover:bg-[#20ba5a] shadow flex items-center justify-center gap-2"
            >
              <Share2 size={18} /> Share via WhatsApp
            </button>
            <button
              onClick={() => setFullscreen(!fullscreen)}
              className="w-full bg-cyan text-navy py-3.5 rounded-2xl font-bold hover:bg-cyan/90 shadow"
            >
              {fullscreen ? 'Normal View' : 'Show at Reception (Fullscreen)'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
