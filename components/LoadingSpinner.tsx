import React from 'react';

interface LoadingSpinnerProps {
  status: 'searching' | 'thinking' | 'writing' | 'verifying';
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ status, message }) => {
  const getDefaultMessage = () => {
    switch(status) {
      case 'searching': return 'Searching the archives...';
      case 'thinking': return 'Analyzing historical data...';
      case 'writing': return 'Compiling profile...';
      case 'verifying': return 'Performing deep fact & hallucination check...';
      default: return 'Loading...';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-6">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-[#418FDE]/20 border-t-[#418FDE] rounded-full animate-spin"></div>
        <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-b-[#C5A028]/50 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '2s' }}></div>
      </div>
      <div className="text-center">
        <p className="text-[#1e293b] font-serif animate-pulse text-lg mb-1">{message || getDefaultMessage()}</p>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">Archival Processing</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;