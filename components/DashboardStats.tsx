import React from 'react';
import { Shield, AlertOctagon, Activity } from 'lucide-react';
import { DashboardMetrics } from '../types';

interface DashboardStatsProps {
  metrics: DashboardMetrics;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* Card 1: Total Devices */}
      <div className="bg-black/40 border border-cyan-800 p-6 relative overflow-hidden group hover:border-cyan-400 transition-colors duration-300">
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-cyan-500/10 rounded-full blur-xl group-hover:bg-cyan-500/20 transition-all"></div>
        <div className="flex justify-between items-start relative z-10">
          <div>
            <p className="text-cyan-600 text-xs font-bold tracking-widest mb-1">MONITORED DEVICES</p>
            <h2 className="text-4xl font-cyber text-white neon-text">{metrics.totalDevices}</h2>
          </div>
          <Shield className="w-8 h-8 text-cyan-400" />
        </div>
        <div className="w-full bg-cyan-900/30 h-1 mt-4 rounded-full overflow-hidden">
          <div className="bg-cyan-400 h-full w-[75%] shadow-[0_0_10px_theme('colors.cyan.400')] animate-pulse"></div>
        </div>
      </div>

      {/* Card 2: Active Threats */}
      <div className={`bg-black/40 border p-6 relative overflow-hidden group transition-colors duration-300 ${metrics.activeThreats > 0 ? 'border-red-900 hover:border-red-500 neon-danger' : 'border-green-900 hover:border-green-500'}`}>
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-red-500/10 rounded-full blur-xl group-hover:bg-red-500/20 transition-all"></div>
        <div className="flex justify-between items-start relative z-10">
          <div>
            <p className={`${metrics.activeThreats > 0 ? 'text-red-500' : 'text-green-500'} text-xs font-bold tracking-widest mb-1`}>ACTIVE THREATS</p>
            <h2 className={`text-4xl font-cyber ${metrics.activeThreats > 0 ? 'text-red-500' : 'text-green-500'}`}>{metrics.activeThreats}</h2>
          </div>
          <AlertOctagon className={`w-8 h-8 ${metrics.activeThreats > 0 ? 'text-red-500' : 'text-green-500'}`} />
        </div>
         <div className="w-full bg-gray-900 h-1 mt-4 rounded-full overflow-hidden">
          <div className={`h-full transition-all duration-500 ${metrics.activeThreats > 0 ? 'bg-red-600 w-full animate-pulse' : 'bg-green-600 w-0'}`}></div>
        </div>
      </div>

      {/* Card 3: Avg Trust Score */}
      <div className="bg-black/40 border border-purple-900 p-6 relative overflow-hidden group hover:border-purple-500 transition-colors duration-300">
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all"></div>
        <div className="flex justify-between items-start relative z-10">
          <div>
            <p className="text-purple-500 text-xs font-bold tracking-widest mb-1">AVG. TRUST SCORE</p>
            <h2 className="text-4xl font-cyber text-white">{metrics.averageTrustScore.toFixed(1)}<span className="text-lg text-gray-500">/100</span></h2>
          </div>
          <Activity className="w-8 h-8 text-purple-400" />
        </div>
         <div className="w-full bg-purple-900/30 h-1 mt-4 rounded-full overflow-hidden">
          <div 
            className="bg-purple-500 h-full shadow-[0_0_10px_theme('colors.purple.500')]" 
            style={{ width: `${metrics.averageTrustScore}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};