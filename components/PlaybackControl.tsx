import React from 'react';
import { Play, Pause, Rewind, FastForward, Clock } from 'lucide-react';

interface PlaybackControlProps {
  current: number;
  max: number;
  isPlaying: boolean;
  onPlayPause: () => void;
  onSeek: (val: number) => void;
  currentTimestamp: string;
}

export const PlaybackControl: React.FC<PlaybackControlProps> = ({ 
  current, max, isPlaying, onPlayPause, onSeek, currentTimestamp 
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-950/90 backdrop-blur-md border-t border-cyan-900/50 p-4 z-40 flex flex-col md:flex-row items-center gap-6 shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
      
      {/* Label */}
      <div className="flex items-center gap-2 text-cyan-500 min-w-[150px]">
        <Clock className="w-4 h-4" />
        <span className="font-cyber text-xs tracking-wider">FORENSIC REPLAY</span>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button 
            onClick={() => onSeek(0)}
            className="p-2 text-slate-400 hover:text-white transition-colors"
        >
            <Rewind className="w-4 h-4" />
        </button>
        <button 
          onClick={onPlayPause}
          className={`
            w-10 h-10 rounded-full flex items-center justify-center border transition-all
            ${isPlaying 
                ? 'bg-yellow-500/20 border-yellow-500 text-yellow-500 shadow-[0_0_10px_theme("colors.yellow.500")]' 
                : 'bg-cyan-500/20 border-cyan-500 text-cyan-400 hover:bg-cyan-500/40 shadow-[0_0_10px_theme("colors.cyan.500")]'
            }
          `}
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
        </button>
         <button 
            onClick={() => onSeek(max)}
            className="p-2 text-slate-400 hover:text-white transition-colors"
        >
            <FastForward className="w-4 h-4" />
        </button>
      </div>

      {/* Slider & Time Display */}
      <div className="flex-1 w-full flex flex-col gap-1">
        <div className="flex justify-between text-[10px] font-mono text-slate-400 uppercase">
            <span>Timeline Start</span>
            <span className="text-cyan-400 font-bold">{currentTimestamp || 'LIVE DATA STREAM'}</span>
        </div>
        <input 
          type="range" 
          min="0" 
          max={max} 
          value={current}
          onChange={(e) => onSeek(parseInt(e.target.value))}
          className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500 hover:accent-cyan-400 transition-all"
        />
      </div>
    </div>
  );
};