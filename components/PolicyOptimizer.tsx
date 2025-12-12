import React, { useState, useEffect } from 'react';
import { Scale, ArrowRight, CheckCircle, ShieldCheck, AlertCircle } from 'lucide-react';
import { IoTLog } from '../types';
import { generatePolicyRecommendation } from '../utils/aiLogic';

interface PolicyOptimizerProps {
  data: IoTLog[];
}

export const PolicyOptimizer: React.FC<PolicyOptimizerProps> = ({ data }) => {
  const [applied, setApplied] = useState(false);
  const recommendation = generatePolicyRecommendation(data);

  useEffect(() => {
    setApplied(false); // Reset when data changes
  }, [data]);

  const handleApply = () => {
    setApplied(true);
    // In a real app, this would dispatch to a store or API
  };

  return (
    <div className="bg-black/40 border border-slate-800 rounded-lg p-6 relative overflow-hidden backdrop-blur-sm shadow-xl flex flex-col h-full">
      <div className="flex justify-between items-start mb-6 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-cyan-500 font-cyber text-sm flex items-center gap-2">
            <Scale className="w-4 h-4" />
            ADAPTIVE POLICY OPTIMIZER
          </h3>
          <p className="text-[10px] text-gray-500 font-mono mt-1">REAL-TIME HEURISTIC ANALYSIS</p>
        </div>
        <div className={`px-3 py-1 rounded text-xs font-bold font-mono border ${recommendation.action === 'MAINTAIN' ? 'border-cyan-900 bg-cyan-950/30 text-cyan-400' : 'border-yellow-900 bg-yellow-950/30 text-yellow-400'}`}>
          ACTION: {recommendation.action}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-7 gap-4 items-center mb-6">
        
        {/* Current State */}
        <div className="md:col-span-3 bg-slate-900/50 p-4 rounded border border-slate-700/50 h-full">
          <div className="text-xs text-gray-400 font-mono mb-3 uppercase tracking-wider">Current Ruleset</div>
          <div className="space-y-2 font-mono text-sm">
            <div className="flex justify-between">
              <span>Trust Threshold:</span>
              <span className="text-white font-bold">{recommendation.current.trustThreshold}</span>
            </div>
            <div className="flex justify-between">
              <span>Max Freq/Min:</span>
              <span className="text-white font-bold">{recommendation.current.maxFreq}</span>
            </div>
            <div className="flex justify-between">
              <span>Max Auth Fails:</span>
              <span className="text-white font-bold">{recommendation.current.authFailures}</span>
            </div>
          </div>
        </div>

        {/* Arrow */}
        <div className="md:col-span-1 flex justify-center">
          <ArrowRight className={`w-6 h-6 ${recommendation.action === 'MAINTAIN' ? 'text-gray-700' : 'text-cyan-500 animate-pulse'}`} />
        </div>

        {/* Proposed State */}
        <div className={`md:col-span-3 p-4 rounded border h-full transition-colors ${applied ? 'bg-green-950/10 border-green-900' : 'bg-cyan-950/10 border-cyan-900'}`}>
          <div className="flex justify-between items-center mb-3">
            <div className={`text-xs font-mono uppercase tracking-wider ${recommendation.color}`}>Suggested Ruleset</div>
            {applied && <CheckCircle className="w-4 h-4 text-green-500" />}
          </div>
          <div className="space-y-2 font-mono text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Trust Threshold:</span>
              <span className={`${recommendation.color} font-bold`}>{recommendation.proposed.trustThreshold}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Max Freq/Min:</span>
              <span className={`${recommendation.color} font-bold`}>{recommendation.proposed.maxFreq}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Max Auth Fails:</span>
              <span className={`${recommendation.color} font-bold`}>{recommendation.proposed.authFailures}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/30 p-3 rounded mb-4 border-l-2 border-slate-600">
        <div className="flex gap-2">
            <AlertCircle className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-gray-400 font-mono leading-relaxed">
            <span className="font-bold text-slate-300">AI RATIONALE:</span> {recommendation.reason}
            </p>
        </div>
      </div>

      <button 
        onClick={handleApply}
        disabled={applied || recommendation.action === 'MAINTAIN'}
        className={`w-full py-3 rounded text-xs font-bold font-mono tracking-widest uppercase transition-all flex items-center justify-center gap-2
          ${applied 
            ? 'bg-green-600/20 text-green-400 border border-green-800 cursor-default' 
            : recommendation.action === 'MAINTAIN'
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-cyan-600 hover:bg-cyan-500 text-black shadow-[0_0_15px_theme("colors.cyan.600")]'
          }
        `}
      >
        {applied ? (
          <>
            <ShieldCheck className="w-4 h-4" />
            Optimization Active
          </>
        ) : (
          <>
            <Scale className="w-4 h-4" />
            {recommendation.action === 'MAINTAIN' ? 'System Optimized' : 'Apply Optimization'}
          </>
        )}
      </button>
    </div>
  );
};