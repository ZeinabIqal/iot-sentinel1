import React from 'react';
import { Sliders, Zap, Activity, X } from 'lucide-react';

interface SimulationControlProps {
  loadFactor: number;
  setLoadFactor: (val: number) => void;
  onClose: () => void;
}

export const SimulationControl: React.FC<SimulationControlProps> = ({ loadFactor, setLoadFactor, onClose }) => {
  // Convert factor (e.g. 1.5) to percentage increase (50%)
  const percentage = Math.round((loadFactor - 1) * 100);

  return (
    <div className="bg-black/95 border-l border-slate-800 p-6 h-full flex flex-col w-[350px] backdrop-blur-xl shadow-2xl relative">
      
      {/* Header with Close Button */}
      <div className="flex items-center justify-between mb-8 border-b border-slate-700 pb-4">
        <div className="flex items-center gap-2">
          <Zap className="text-yellow-400 w-5 h-5" />
          <h2 className="text-yellow-100 font-cyber tracking-wider text-sm">SIMULATION LAB</h2>
        </div>
        <button 
          onClick={onClose}
          className="text-slate-500 hover:text-white transition-colors p-1 rounded hover:bg-slate-800"
          aria-label="Close Simulation Panel"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="mb-10">
        <label className="text-xs font-mono text-cyan-500 mb-4 block flex justify-between items-end">
          <span>NETWORK TRAFFIC LOAD</span>
          <span className={`font-bold text-lg ${percentage > 50 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
            {percentage > 0 ? `+${percentage}%` : 'NORMAL'}
          </span>
        </label>
        
        <input 
          type="range" 
          min="1.0" 
          max="3.0" 
          step="0.1"
          value={loadFactor}
          onChange={(e) => setLoadFactor(parseFloat(e.target.value))}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500 hover:accent-cyan-400 transition-all"
        />
        
        <div className="flex justify-between text-[10px] font-mono text-gray-500 mt-3 uppercase tracking-wider">
          <span>Normal Ops</span>
          <span>DDoS Spike</span>
        </div>
      </div>

      <div className="bg-slate-900/50 p-5 rounded border border-slate-800 mb-6">
        <h4 className="text-xs text-gray-400 font-mono mb-3 flex items-center gap-2 font-bold">
          <Activity className="w-3 h-3 text-cyan-500" />
          STRESS TEST LOGIC
        </h4>
        <p className="text-[11px] text-gray-500 leading-relaxed font-mono">
          Increasing load factor simulates volumetric traffic spikes across all endpoints immediately.
          <br/><br/>
          <span className="text-red-400 block mb-1">> Threshold 120 req/min triggers HIGH RISK.</span>
          <span className="text-yellow-400 block">> Threshold 80 req/min triggers MED RISK.</span>
        </p>
      </div>
      
      <div className="mt-auto">
        <button 
           onClick={() => setLoadFactor(1.0)}
           className="w-full py-3 border border-slate-600 text-slate-400 hover:text-white hover:border-white hover:bg-slate-800 text-xs font-mono rounded transition-all uppercase tracking-widest"
        >
          Reset Simulation
        </button>
      </div>
    </div>
  );
};