import React from 'react';
import { X, Code, Terminal, ShieldAlert } from 'lucide-react';
import { IoTLog } from '../types';
import { generateRemediation } from '../utils/aiLogic';
import { Typewriter } from './Typewriter';

interface RemediationModalProps {
  log: IoTLog | null;
  onClose: () => void;
}

export const RemediationModal: React.FC<RemediationModalProps> = ({ log, onClose }) => {
  if (!log) return null;

  const remediation = generateRemediation(log);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-950 border border-cyan-500 w-full max-w-2xl shadow-[0_0_50px_rgba(6,182,212,0.15)] rounded-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-cyan-950/30 p-4 border-b border-cyan-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <ShieldAlert className="text-cyan-400 w-6 h-6 animate-pulse" />
            <h2 className="text-cyan-100 font-cyber tracking-wider">AI REMEDIATION PROTOCOL</h2>
          </div>
          <button onClick={onClose} className="text-cyan-700 hover:text-cyan-400 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          <div className="flex items-center gap-2 mb-2 text-cyan-600 font-mono text-sm">
            <Terminal className="w-4 h-4" />
            <span>TARGET: {log.Device_ID}</span>
            <span className="text-gray-500">|</span>
            <span>RISK: {log.Risk_Level}</span>
          </div>

          <h3 className="text-xl text-white font-bold mb-2">{remediation.title}</h3>
          <p className="text-gray-400 mb-6 font-mono text-sm border-l-2 border-cyan-800 pl-4">
            {remediation.description}
          </p>

          <div className="bg-black border border-slate-800 rounded-lg p-4 relative group">
            <div className="absolute top-2 right-2 text-xs text-slate-600 font-mono uppercase">{remediation.language}</div>
            <pre className="font-mono text-sm text-green-400 whitespace-pre-wrap">
              <Typewriter text={remediation.code} speed={10} />
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-cyan-900/30 bg-cyan-950/10 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-xs font-mono text-cyan-500 hover:bg-cyan-900/20 rounded">
            CANCEL
          </button>
          <button 
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-black text-xs font-bold font-mono rounded flex items-center gap-2 shadow-[0_0_10px_theme('colors.cyan.600')]"
            onClick={() => {
              alert("Command transmitted to edge node.");
              onClose();
            }}
          >
            <Code className="w-4 h-4" />
            EXECUTE PATCH
          </button>
        </div>
      </div>
    </div>
  );
};