import React from 'react';
import { AlertTriangle, MapPin, Terminal, Wrench } from 'lucide-react';
import { IoTLog } from '../types';

interface AlertFeedProps {
  data: IoTLog[];
  onFix: (log: IoTLog) => void;
}

export const AlertFeed: React.FC<AlertFeedProps> = ({ data, onFix }) => {
  const highRiskLogs = data.filter(log => log.Risk_Level === 'High').reverse(); // Newest first

  return (
    <div className="h-[400px] flex flex-col bg-black/40 border border-red-900/50 overflow-hidden">
      <div className="p-4 border-b border-red-900/50 bg-red-950/10 flex items-center justify-between">
        <h3 className="text-red-500 font-cyber text-sm flex items-center gap-2">
          <Terminal className="w-4 h-4" />
          THREAT LOG FEED
        </h3>
        <span className="text-xs font-mono text-red-400 bg-red-900/20 px-2 py-1 rounded">
          {highRiskLogs.length} EVENTS DETECTED
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {highRiskLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-600 font-mono text-sm opacity-50">
            <div className="mb-2">System Secure</div>
            <div>No Active Threats Detected</div>
          </div>
        ) : (
          highRiskLogs.map((log, idx) => (
            <div 
              key={`${log.Device_ID}-${idx}`} 
              className="p-3 border-l-2 border-red-500 bg-gradient-to-r from-red-950/20 to-transparent hover:bg-red-900/10 transition-colors group relative"
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-red-400 font-bold font-mono text-xs tracking-wider flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {log.Device_ID}
                </span>
                <span className="text-gray-500 text-xs font-mono">
                  {new Date(log.Timestamp).toLocaleTimeString()}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono text-gray-400 mb-2">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-gray-600" />
                  {log.Location}
                </div>
                <div>TYPE: {log.Device_Type}</div>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-red-900/30 pt-2">
                <span className="text-red-500">TRUST: {log.Trust_Score}</span>
                
                {/* AI Fix It Button */}
                <button 
                  onClick={() => onFix(log)}
                  className="flex items-center gap-1 bg-red-600 hover:bg-red-500 text-black px-2 py-1 rounded font-bold uppercase tracking-wide text-[10px] shadow-[0_0_10px_theme('colors.red.600')] transition-all hover:scale-105"
                >
                  <Wrench className="w-3 h-3" />
                  Fix It
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};