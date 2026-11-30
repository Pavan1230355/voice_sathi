import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, RotateCcw, ArrowLeft, Type, CheckCircle, AlertTriangle } from 'lucide-react';
import { sendMessage, resetSession } from '../services/api';
import { translations } from '../i18n/translations';

interface VoiceAssistantProps {
  language: string;
  setTab: (tab: string) => void;
  onBookedData?: (data: any) => void;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ language, setTab, onBookedData }) => {
  const t = translations[language] || translations.en;
  const [sessionId] = useState(() => 'sess_' + Math.random().toString(36).substring(2, 9));
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [assistantReply, setAssistantReply] = useState('');
  const [state, setState] = useState('GREETING');
  const [slots, setSlots] = useState<any>({});
  const [uiPayload, setUiPayload] = useState<any>(null);
  const [textInput, setTextInput] = useState('');
  const [showTypeMode, setShowTypeMode] = useState(true); // default to true or easy toggle for reliability
  const [englishToggle, setEnglishToggle] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    handleSend("Namaste");
  }, []);

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : language === 'ta' ? 'ta-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    setTranscript(textToSend);
    try {
      const res = await sendMessage(sessionId, language, textToSend);
      setState(res.state);
      setAssistantReply(res.reply);
      setSlots(res.slots || {});
      setUiPayload(res.ui_payload || {});
      speakText(res.reply);

      if (res.state === 'BOOKED' && onBookedData) {
        onBookedData(res.ui_payload);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setShowTypeMode(true);
      alert("Speech recognition not supported in this browser. Please use text / quick tap below.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : language === 'ta' ? 'ta-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setIsListening(true);

      const timeout = setTimeout(() => {
        if (isListening) {
          recognition.stop();
          setIsListening(false);
        }
      }, 7000);

      recognition.onresult = (event: any) => {
        clearTimeout(timeout);
        const speechResult = event.results[0][0].transcript;
        setIsListening(false);
        handleSend(speechResult);
      };

      recognition.onerror = () => {
        clearTimeout(timeout);
        setIsListening(false);
      };

      recognition.onend = () => {
        clearTimeout(timeout);
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      setIsListening(false);
      setShowTypeMode(true);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col items-center text-center">
      <div className="w-full flex items-center justify-between mb-4">
        <button onClick={() => setTab('home')} className="flex items-center gap-1 text-gray-600 hover:text-navy font-medium">
          <ArrowLeft size={18} /> {t.back}
        </button>
        <div className="flex items-center gap-2">
          <button onClick={() => setEnglishToggle(!englishToggle)} className="text-xs bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded-lg">
            {englishToggle ? 'Hide English' : 'Show English'}
          </button>
          <button onClick={() => setShowTypeMode(!showTypeMode)} className="text-xs bg-teal/10 text-teal px-3 py-1 rounded-lg font-medium flex items-center gap-1">
            <Type size={14} /> {showTypeMode ? 'Hide Quick Input' : 'Show Quick Input'}
          </button>
        </div>
      </div>

      {/* State badge */}
      <div className="bg-teal/10 text-teal px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
        State: {state}
      </div>

      {/* Assistant Bubble */}
      <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-6 text-left relative">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-teal text-white p-2 rounded-2xl">🤖</div>
            <span className="font-bold text-navy">VoiceSathi Assistant</span>
          </div>
          <button onClick={() => speakText(assistantReply)} className="text-teal hover:bg-teal/10 p-2 rounded-full" title="Repeat audio">
            <Volume2 size={20} />
          </button>
        </div>
        <p className="text-xl font-medium text-navy leading-relaxed mb-4">{assistantReply}</p>

        {transcript && (
          <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-sm">
            <span className="font-semibold text-gray-500">You said:</span> "{transcript}"
          </div>
        )}
      </div>

      {/* Emergency Screen if triggered */}
      {state === 'EMERGENCY' && (
        <div className="w-full bg-emergency text-white p-6 rounded-3xl mb-6 shadow-xl animate-pulse">
          <div className="flex items-center justify-center gap-3 mb-4">
            <AlertTriangle size={40} />
            <h2 className="text-2xl font-bold">Medical Emergency Detected</h2>
          </div>
          <p className="mb-4 text-lg">This may be an emergency. Call ambulance (108) or emergency (112) immediately.</p>
          <div className="flex justify-center gap-4">
            <a href="tel:108" className="bg-white text-emergency px-6 py-3 rounded-2xl font-bold text-lg shadow">Call 108</a>
            <a href="tel:112" className="bg-navy text-white px-6 py-3 rounded-2xl font-bold text-lg shadow">Call 112</a>
          </div>
        </div>
      )}

      {/* Slot Chips */}
      {Object.keys(slots).length > 0 && (
        <div className="w-full mb-6">
          <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Understood Details (Tap to correct):</p>
          <div className="flex flex-wrap justify-center gap-2">
            {Object.entries(slots).map(([k, v]: [string, any]) => (
              <span key={k} className="bg-teal/10 text-teal px-3 py-1.5 rounded-full text-sm font-semibold border border-teal/20">
                {k}: {String(v)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Clinics / Slots UI Payload */}
      {uiPayload && uiPayload.type === 'clinics' && (
        <div className="w-full mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
          {uiPayload.clinics.map((c: any, index: number) => (
            <div key={c.id} className="bg-white p-4 rounded-2xl shadow border border-gray-200 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold bg-teal/10 text-teal px-2 py-0.5 rounded">Sample Clinic #{index + 1}</span>
                <h4 className="font-bold text-navy mt-1">{c.name}</h4>
                <p className="text-sm text-gray-600">{c.doctor} ({c.specialty})</p>
                <p className="text-xs text-gray-500">{c.area} • Fee: ₹{c.fee}</p>
              </div>
              <button
                onClick={() => handleSend(`Select clinic ${index + 1}`)}
                className="mt-4 bg-teal text-white py-2 rounded-xl text-sm font-bold hover:bg-teal/90"
              >
                Pick / ఎంచుకోండి ({index + 1})
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Read Back confirmation buttons */}
      {state === 'READ_BACK' && (
        <div className="w-full flex justify-center gap-4 mb-6">
          <button onClick={() => handleSend("avunu")} className="bg-success text-white px-6 py-3 rounded-2xl font-bold text-lg shadow hover:bg-success/90">
            Avunu / Yes (సరియైనది)
          </button>
          <button onClick={() => handleSend("kaadu")} className="bg-emergency text-white px-6 py-3 rounded-2xl font-bold text-lg shadow hover:bg-emergency/90">
            Kaadu / No (మార్చండి)
          </button>
        </div>
      )}

      {/* Booked Success */}
      {state === 'BOOKED' && (
        <div className="w-full bg-success/10 border border-success/30 p-6 rounded-3xl mb-6 text-center">
          <CheckCircle size={48} className="text-success mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-success mb-1">Appointment Confirmed!</h3>
          <p className="text-sm text-gray-700 mb-4 font-mono">Reference: {uiPayload?.reference}</p>
          <button onClick={() => setTab('appointments')} className="bg-success text-white px-6 py-3 rounded-2xl font-bold shadow hover:bg-success/90">
            View My Appointments
          </button>
        </div>
      )}

      {/* Giant Mic Controller */}
      {state !== 'BOOKED' && state !== 'EMERGENCY' && (
        <div className="my-4 flex flex-col items-center">
          <button
            onClick={startListening}
            className={`w-28 h-28 rounded-full flex flex-col items-center justify-center shadow-2xl transition transform hover:scale-105 active:scale-95 ${isListening ? 'bg-red-500 animate-pulse text-white' : 'bg-teal text-white'}`}
          >
            <Mic size={44} className={isListening ? 'animate-bounce' : ''} />
            <span className="text-xs font-bold mt-1">{isListening ? 'Listening...' : 'Tap to Speak'}</span>
          </button>
          <p className="text-xs text-gray-500 mt-2">Or tap a quick sample command below:</p>
        </div>
      )}

      {/* Quick Tap Demo Chips for seamless testing */}
      <div className="w-full mb-6 flex flex-wrap justify-center gap-2">
        {[
          "Naaku repu morning general doctor kavali, Kukatpally lo",
          "kal subah Kukatpally mein general doctor chahiye",
          "naalai kaalai general doctor venum",
          "general doctor appointment in Kukatpally tomorrow morning"
        ].map((phrase, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(phrase)}
            className="text-xs bg-white border border-teal/30 text-teal hover:bg-teal hover:text-white px-3 py-2 rounded-xl font-medium transition shadow-sm"
          >
            💬 "{phrase}"
          </button>
        ))}
      </div>

      {/* Text Input fallback */}
      {showTypeMode && (
        <div className="w-full mt-2 bg-white p-4 rounded-2xl shadow border flex gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { handleSend(textInput); setTextInput(''); } }}
            placeholder="Type your need (e.g. general doctor Kukatpally)..."
            className="flex-1 border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal text-sm"
          />
          <button onClick={() => { handleSend(textInput); setTextInput(''); }} className="bg-teal text-white px-5 py-2 rounded-xl font-bold text-sm">
            Send
          </button>
        </div>
      )}
    </div>
  );
};
