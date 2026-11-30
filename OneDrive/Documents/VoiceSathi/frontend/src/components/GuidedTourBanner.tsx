import React, { useState, useEffect } from 'react';
import { Sparkles, Play, Pause, SkipForward, X } from 'lucide-react';

interface GuidedTourBannerProps {
  onStep: (stepIndex: number) => void;
  onClose: () => void;
}

export const GuidedTourBanner: React.FC<GuidedTourBannerProps> = ({ onStep, onClose }) => {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const steps = [
    { title: "Step 1: Language & Landing", desc: "Opening VoiceSathi in Telugu for Lakshmamma (68).", tab: "home" },
    { title: "Step 2: Voice Assistant", desc: "Simulating speech: 'Naaku repu morning general doctor kavali, Kukatpally lo'.", tab: "voice" },
    { title: "Step 3: Slot Chips & Clinic Selection", desc: "Recognizing specialty, area, and date as chips. Selecting Sri Sai Family Clinic.", tab: "voice" },
    { title: "Step 4: Read-Back & Confirmation", desc: "Reading back details in Telugu. User says 'avunu' (Yes).", tab: "confirmation" },
    { title: "Step 5: Visit Pass & QR Code", desc: "Generating visit pass with unique reference number and QR code.", tab: "visit-pass" },
    { title: "Step 6: Clinic Staff Portal", desc: "Switching to receptionist view, marking patient Arrived, and calling next token.", tab: "clinic-portal" },
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (step < steps.length - 1) {
        const next = step + 1;
        setStep(next);
        onStep(next);
      } else {
        setIsPlaying(false);
      }
    }, 4500);
    return () => clearTimeout(timer);
  }, [step, isPlaying]);

  return (
    <div className="fixed top-16 left-0 right-0 bg-navy text-white px-6 py-3 shadow-2xl z-50 flex items-center justify-between border-b-2 border-teal">
      <div className="flex items-center gap-3">
        <Sparkles className="text-cyan animate-spin" size={24} />
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-teal px-2 py-0.5 rounded font-bold">Guided Demo Tour ({step + 1}/{steps.length})</span>
            <h4 className="font-bold text-sm">{steps[step].title}</h4>
          </div>
          <p className="text-xs text-cyan">{steps[step].desc}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="bg-white/10 hover:bg-white/20 p-2 rounded-xl text-xs font-bold flex items-center gap-1"
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} />} {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button
          onClick={() => {
            if (step < steps.length - 1) {
              const next = step + 1;
              setStep(next);
              onStep(next);
            }
          }}
          className="bg-teal text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shadow"
        >
          Next <SkipForward size={14} />
        </button>
        <button onClick={onClose} className="text-gray-400 hover:text-white p-1">
          <X size={20} />
        </button>
      </div>
    </div>
  );
};
