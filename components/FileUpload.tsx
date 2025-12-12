import React, { useRef, useState } from 'react';
import { Upload, FileText, AlertTriangle } from 'lucide-react';

interface FileUploadProps {
  onDataLoaded: (data: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File) => {
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Invalid file format. System requires .CSV protocol.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onDataLoaded(text);
    };
    reader.readAsText(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full mb-8">
      <div 
        className={`
          relative border-2 border-dashed rounded-lg p-8 transition-all duration-300
          flex flex-col items-center justify-center cursor-pointer group
          ${isDragging 
            ? 'border-green-400 bg-green-900/10 shadow-[0_0_20px_rgba(74,222,128,0.2)]' 
            : 'border-cyan-800 hover:border-cyan-400 hover:bg-cyan-900/10'
          }
        `}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept=".csv"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        
        <div className="bg-cyan-950/50 p-4 rounded-full mb-4 border border-cyan-700 group-hover:scale-110 transition-transform duration-300">
          <Upload className={`w-8 h-8 ${isDragging ? 'text-green-400' : 'text-cyan-400'}`} />
        </div>
        
        <h3 className="font-cyber text-lg mb-2 text-cyan-100">INITIATE DATA UPLOAD</h3>
        <p className="text-cyan-600 text-sm font-mono text-center">
          DRAG & DROP CSV SEQUENCE OR CLICK TO BROWSE<br/>
          <span className="text-xs opacity-70">REQUIRED COLUMNS: Timestamp, Device_ID, Trust_Score, Risk_Level...</span>
        </p>

        {error && (
          <div className="mt-4 flex items-center gap-2 text-red-500 bg-red-950/30 px-4 py-2 rounded border border-red-900">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-xs font-bold">{error}</span>
          </div>
        )}
        
        {/* Decorative Corner Makers */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cyan-500" />
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cyan-500" />
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-cyan-500" />
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cyan-500" />
      </div>
    </div>
  );
};