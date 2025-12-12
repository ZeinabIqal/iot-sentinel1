import React, { useState, useMemo, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { DashboardStats } from './components/DashboardStats';
import { TrustTrendChart, RiskDistributionChart, AttackFrequencyChart } from './components/Charts';
import { AlertFeed } from './components/AlertFeed';
import { ReasoningLog } from './components/ReasoningLog';
import { ChatWidget } from './components/ChatWidget';
import { RemediationModal } from './components/RemediationModal';
import { NetworkMap } from './components/NetworkMap';
import { SimulationControl } from './components/SimulationControl';
import { PolicyOptimizer } from './components/PolicyOptimizer';
import { ExecutiveReportModal } from './components/ExecutiveReportModal';
import { VoiceControl } from './components/VoiceControl';
import { PlaybackControl } from './components/PlaybackControl';
import { parseCSV, generateSampleData } from './utils/csvParser';
import { runSimulation } from './utils/simulationEngine';
import { IoTLog, DashboardMetrics } from './types';
import { Database, PlayCircle, RefreshCw, LayoutDashboard, Share2, Menu, FileText } from 'lucide-react';

export default function App() {
  const [rawData, setRawData] = useState<IoTLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRiskLog, setSelectedRiskLog] = useState<IoTLog | null>(null);
  
  // View & Simulation States
  const [loadFactor, setLoadFactor] = useState(1.0);
  const [viewMode, setViewMode] = useState<'dashboard' | 'network'>('dashboard');
  const [showSimPanel, setShowSimPanel] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Forensic Replay & Voice Filter States
  const [replayIndex, setReplayIndex] = useState<number>(-1); // -1 means live (show all)
  const [isReplaying, setIsReplaying] = useState(false);
  const [filterMode, setFilterMode] = useState<'ALL' | 'HIGH_RISK'>('ALL');

  // 1. Process Raw Data -> Simulated Data
  const simulatedData = useMemo(() => {
    if (rawData.length === 0) return [];
    // Sort by timestamp to ensure chronological replay
    const sorted = [...rawData].sort((a, b) => new Date(a.Timestamp).getTime() - new Date(b.Timestamp).getTime());
    if (loadFactor === 1.0) return sorted;
    return runSimulation(sorted, loadFactor);
  }, [rawData, loadFactor]);

  // 2. Process Simulated Data -> Replay Slice
  const visibleData = useMemo(() => {
    if (simulatedData.length === 0) return [];
    
    let dataSlice = simulatedData;
    
    // If Replaying, slice the data
    if (replayIndex >= 0) {
      dataSlice = simulatedData.slice(0, replayIndex + 1);
    } else {
      // If not replaying, ensure we start with full view but allow user to seek
      // We default replayIndex to length when data loads? 
      // Actually, let's keep replayIndex tracked. If -1, we assume full length.
    }

    // Apply Filter
    if (filterMode === 'HIGH_RISK') {
      return dataSlice.filter(d => d.Risk_Level === 'High');
    }
    
    return dataSlice;
  }, [simulatedData, replayIndex, filterMode]);

  // Initialize Replay Index when data loads
  useEffect(() => {
    if (simulatedData.length > 0 && replayIndex === -1) {
      setReplayIndex(simulatedData.length - 1);
    }
  }, [simulatedData.length]);

  // Replay Interval Logic
  useEffect(() => {
    let interval: any;
    if (isReplaying && simulatedData.length > 0) {
      interval = setInterval(() => {
        setReplayIndex(prev => {
          if (prev >= simulatedData.length - 1) {
            setIsReplaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 500); // 500ms per step
    }
    return () => clearInterval(interval);
  }, [isReplaying, simulatedData.length]);

  // Voice Command Handler
  const handleVoiceCommand = (cmd: string) => {
    if (cmd === 'SCAN_NETWORK') {
      setLoading(true);
      setTimeout(() => setLoading(false), 1000); // Simulate scan
    } else if (cmd === 'ISOLATE_HIGH_RISK') {
      setFilterMode('HIGH_RISK');
      setViewMode('network'); // Switch to map to see effect
    } else if (cmd === 'RESET_VIEW') {
      setFilterMode('ALL');
    }
  };

  const handleDataLoaded = (csvText: string) => {
    setLoading(true);
    setTimeout(() => {
      const parsedData = parseCSV(csvText);
      setRawData(parsedData);
      setLoading(false);
    }, 800);
  };

  const loadSample = () => {
    setLoading(true);
    setTimeout(() => {
      setRawData(generateSampleData());
      setLoading(false);
    }, 600);
  };

  const metrics: DashboardMetrics = useMemo(() => {
    // Metrics should reflect the "Visible" state (forensic snapshot)
    if (visibleData.length === 0) return { totalDevices: 0, activeThreats: 0, averageTrustScore: 0 };
    
    // NOTE: For metrics, we usually want the "Current State" of unique devices in the visible window
    // We map to unique IDs and take their latest entry in the visible log
    const uniqueMap = new Map();
    visibleData.forEach(log => uniqueMap.set(log.Device_ID, log));
    const latestDeviceStates = Array.from(uniqueMap.values());

    const activeThreats = latestDeviceStates.filter((d: IoTLog) => d.Risk_Level === 'High').length;
    const avgTrust = latestDeviceStates.reduce((acc, curr: IoTLog) => acc + curr.Trust_Score, 0) / latestDeviceStates.length;

    return {
      totalDevices: latestDeviceStates.length,
      activeThreats,
      averageTrustScore: avgTrust || 0
    };
  }, [visibleData]);

  // Get current timestamp for playback display
  const currentTimestampLabel = visibleData.length > 0 
    ? new Date(visibleData[visibleData.length - 1].Timestamp).toLocaleString()
    : '';

  return (
    <div className="min-h-screen bg-slate-950 text-gray-200 selection:bg-cyan-500/30 font-sans flex overflow-hidden">
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Header */}
        <header className="flex-shrink-0 flex flex-col md:flex-row justify-between items-center p-6 border-b border-cyan-900/50 bg-slate-950/80 backdrop-blur-sm z-20">
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            <div className="w-10 h-10 bg-cyan-950 border border-cyan-500 flex items-center justify-center rounded-lg shadow-[0_0_15px_theme('colors.cyan.500')]">
              <Database className="text-cyan-400 w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-cyber text-white tracking-widest neon-text">
                CYBER<span className="text-cyan-500">SENTINEL</span>
              </h1>
              <p className="text-[10px] font-mono text-cyan-700 tracking-[0.2em]">NET_SEC_OPS // V.4.1.0</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            
            {/* NEW: Voice Control */}
            <VoiceControl onCommand={handleVoiceCommand} />

            {/* Report Button */}
            {simulatedData.length > 0 && (
              <button 
                onClick={() => setShowReportModal(true)}
                className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-900 text-cyan-500 border border-cyan-900 hover:border-cyan-500 hover:text-cyan-400 text-xs font-mono rounded transition-all"
              >
                <FileText className="w-3 h-3" />
                EXEC. BRIEFING
              </button>
            )}

            {/* View Toggles */}
            <div className="flex bg-slate-900 rounded p-1 border border-slate-800">
              <button 
                onClick={() => setViewMode('dashboard')}
                className={`px-3 py-1.5 rounded flex items-center gap-2 text-xs font-mono transition-colors ${viewMode === 'dashboard' ? 'bg-cyan-900 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <LayoutDashboard className="w-3 h-3" />
                DASHBOARD
              </button>
              <button 
                onClick={() => setViewMode('network')}
                className={`px-3 py-1.5 rounded flex items-center gap-2 text-xs font-mono transition-colors ${viewMode === 'network' ? 'bg-cyan-900 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <Share2 className="w-3 h-3" />
                NETWORK MAP
              </button>
            </div>

            {/* Simulation Toggle */}
             <button 
              onClick={() => setShowSimPanel(!showSimPanel)}
              className={`flex items-center gap-2 px-3 py-1.5 border transition-all text-xs font-mono rounded ${showSimPanel ? 'bg-yellow-900/20 border-yellow-500 text-yellow-400' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-yellow-500/50'}`}
            >
              <Menu className="w-3 h-3" />
              SIM
            </button>

            {/* Data Controls */}
            <div className="h-6 w-px bg-slate-800 mx-2"></div>

            <button 
              onClick={loadSample}
              className="p-2 bg-slate-900 border border-slate-700 text-slate-300 hover:border-cyan-500 hover:text-cyan-400 transition-all rounded"
              title="Load Sample Data"
            >
              <PlayCircle className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setRawData([])}
              className="p-2 bg-slate-900 border border-slate-700 text-slate-300 hover:border-red-500 hover:text-red-400 transition-all rounded"
              disabled={rawData.length === 0}
              title="Reset System"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 relative">
          {simulatedData.length === 0 ? (
            <div className="max-w-2xl mx-auto mt-20 fade-in">
              <FileUpload onDataLoaded={handleDataLoaded} />
              <div className="text-center">
                <p className="text-gray-600 font-mono text-xs mt-4">Waiting for telemetry stream...</p>
              </div>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-[1600px] mx-auto pb-24"> {/* Added pb-24 for Footer space */}
              
              {/* Metrics (Reactive to Replay) */}
              <DashboardStats metrics={metrics} />

              {/* View Switching */}
              {viewMode === 'dashboard' ? (
                <>
                  {/* Row 1: Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    <div className="lg:col-span-2 bg-black/40 border border-slate-800 p-4 rounded-lg backdrop-blur-sm shadow-xl">
                      {/* Pass full history to trend chart, but maybe highlight current time? For now, we pass visibleData which grows */}
                      <TrustTrendChart data={visibleData} />
                    </div>
                    <div className="bg-black/40 border border-slate-800 p-4 rounded-lg backdrop-blur-sm shadow-xl flex flex-col justify-center">
                      <RiskDistributionChart data={visibleData} />
                    </div>
                  </div>

                  {/* Row 2: Strategy & Advanced Metrics */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    <div className="lg:col-span-2">
                       <PolicyOptimizer data={visibleData} />
                    </div>
                    <div className="bg-black/40 border border-slate-800 p-4 rounded-lg backdrop-blur-sm shadow-xl">
                      <AttackFrequencyChart data={visibleData} />
                    </div>
                  </div>

                  {/* Row 3: Logs */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="rounded-lg shadow-xl">
                      <ReasoningLog data={visibleData} />
                    </div>
                    <div className="rounded-lg shadow-xl">
                      <AlertFeed data={visibleData} onFix={(log) => setSelectedRiskLog(log)} />
                    </div>
                  </div>
                </>
              ) : (
                /* Network Map View */
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
                  <div className="lg:col-span-3">
                    {/* The Map updates as visibleData changes via Replay */}
                    <NetworkMap data={visibleData} />
                    <div className="mt-6 grid grid-cols-2 gap-6">
                       <div className="rounded-lg shadow-xl">
                          <AlertFeed data={visibleData} onFix={(log) => setSelectedRiskLog(log)} />
                       </div>
                       <div className="lg:col-span-1">
                          <PolicyOptimizer data={visibleData} />
                       </div>
                    </div>
                  </div>
                  <div className="lg:col-span-1">
                     <ReasoningLog data={visibleData} />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer: Forensic Replay Timeline */}
      {simulatedData.length > 0 && (
          <PlaybackControl 
            current={replayIndex} 
            max={simulatedData.length - 1} 
            isPlaying={isReplaying}
            onPlayPause={() => {
                if (replayIndex >= simulatedData.length - 1) setReplayIndex(0); // Restart if at end
                setIsReplaying(!isReplaying);
            }}
            onSeek={(val) => {
                setReplayIndex(val);
                setIsReplaying(false);
            }}
            currentTimestamp={currentTimestampLabel}
          />
      )}

      {/* Right Sidebar: Simulation Panel */}
      <div 
        className={`fixed inset-y-0 right-0 z-50 h-full transform transition-transform duration-300 ease-in-out ${showSimPanel ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <SimulationControl 
          loadFactor={loadFactor} 
          setLoadFactor={setLoadFactor} 
          onClose={() => setShowSimPanel(false)}
        />
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 border-4 border-cyan-900 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
            <p className="text-cyan-500 font-cyber animate-pulse">PROCESSING TELEMETRY...</p>
          </div>
        </div>
      )}
      
      {/* Modals & Overlays */}
      <RemediationModal 
        log={selectedRiskLog} 
        onClose={() => setSelectedRiskLog(null)} 
      />

      <ExecutiveReportModal 
        data={visibleData}
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
      />
      
      {visibleData.length > 0 && <ChatWidget data={visibleData} />}
      
    </div>
  );
}