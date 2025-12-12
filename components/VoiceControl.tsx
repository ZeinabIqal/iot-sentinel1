import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Radio } from 'lucide-react';

interface VoiceControlProps {
  onCommand: (command: string) => void;
}

export const VoiceControl: React.FC<VoiceControlProps> = ({ onCommand }) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [transcript, setTranscript] = useState('');

  useEffect(() => {
    // Initialize Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      // @ts-ignore
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);
      
      rec.onresult = (event: any) => {
        const last = event.results.length - 1;
        const text = event.results[last][0].transcript.toLowerCase();
        setTranscript(text);
        
        // Command Matching Logic
        if (text.includes('scan') || text.includes('refresh')) {
          onCommand('SCAN_NETWORK');
        } else if (text.includes('isolate') && (text.includes('high') || text.includes('risk'))) {
          onCommand('ISOLATE_HIGH_RISK');
        } else if (text.includes('show all') || text.includes('reset')) {
          onCommand('RESET_VIEW');
        }
        
        // Clear transcript after a delay
        setTimeout(() => setTranscript(''), 2000);
      };

      setRecognition(rec);
    }
  }, [onCommand]);

  const toggleListen = () => {
    if (!recognition) return;
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  if (!recognition) return null; // Hide if not supported

  return (
    <div className="flex items-center gap-4 bg-slate-900 border border-slate-700 rounded-full px-4 py-2 relative overflow-hidden">
      {/* Visual Feedback for Voice State */}
      {isListening && (
        <div className="absolute inset-0 bg-red-900/20 animate-pulse pointer-events-none" />
      )}
      
      <div className="flex flex-col items-end">
         <span className={`text-[10px] font-mono font-bold uppercase ${isListening ? 'text-red-500' : 'text-gray-500'}`}>
           {isListening ? 'Listening...' : 'Voice Command'}
         </span>
         {transcript && (
           <span className="text-[10px] text-cyan-400 font-mono absolute top-8 right-4 whitespace-nowrap animate-in fade-in slide-in-from-top-2">
             "{transcript}"
           </span>
         )}
      </div>

      <button
        onClick={toggleListen}
        className={`
          w-8 h-8 rounded-full flex items-center justify-center transition-all
          ${isListening 
            ? 'bg-red-600 text-white shadow-[0_0_15px_theme("colors.red.600")] scale-110' 
            : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
          }
        `}
      >
        {isListening ? <Mic className="w-4 h-4 animate-pulse" /> : <MicOff className="w-4 h-4" />}
      </button>

      {/* Waveform Animation Simulation */}
      {isListening && (
        <div className="flex gap-1 items-end h-4">
          <div className="w-1 bg-red-500 animate-[bounce_1s_infinite] h-2"></div>
          <div className="w-1 bg-red-500 animate-[bounce_1.2s_infinite] h-4"></div>
          <div className="w-1 bg-red-500 animate-[bounce_0.8s_infinite] h-3"></div>
        </div>
      )}
    </div>
  );
};