import React from 'react';
import { BrainCircuit, Activity } from 'lucide-react';
import { IoTLog } from '../types';
import { generateReasoning } from '../utils/aiLogic';

interface ReasoningLogProps {
  data: IoTLog[];
}

export const ReasoningLog: React.FC<ReasoningLogProps> = ({ data }) => {
  const highRiskLogs = data.filter(log => log.Risk_Level === 'High').reverse().slice(0, 50);

  return (
    <div className="h-[400px] flex flex-col bg-black/40 border border-purple-900/50 overflow-hidden">
      <div className="p-4 border-b border-purple-900/50 bg-purple-950/10 flex items-center justify-between">
        <h3 className="text-purple-400 font-cyber text-sm flex items-center gap-2">
          <BrainCircuit className="w-4 h-4" />
          AI REASONING ENGINE
        </h3>
        <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {highRiskLogs.length === 0 ? (
          <div className="text-center text-gray-600 font-mono text-xs mt-10">
            AI Engine Idle: No complex threats to analyze.
          </div>
        ) : (
          highRiskLogs.map((log, idx) => (
            <div key={idx} className="relative pl-4 border-l border-purple-900/30">
              <div className="absolute left-[-5px] top-1.5 w-2 h-2 bg-purple-900 rounded-full"></div>
              <div className="text-xs font-mono text-purple-300 mb-1">
                ANALYSIS_ID_{log.Timestamp.slice(-6)}
              </div>
              <p className="text-xs text-gray-400 font-mono leading-relaxed">
                <span className="text-white font-bold">{log.Device_ID}</span>: {generateReasoning(log)}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};