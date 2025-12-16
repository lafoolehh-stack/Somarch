import React from 'react';

interface LoadingSpinnerProps {
  status: 'searching' | 'thinking' | 'writing' | 'verifying';
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ status }) => {
  const getMessage = () => {
    switch(status) {
      case 'searching': return 'Searching the archives...';
      case 'thinking': return 'Analyzing historical data...';
      case 'writing': return 'Compiling profile...';
      case 'verifying': return 'Performing deep fact & hallucination check...';
      default: return 'Loading...';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-somali-blue/20 border-t-somali-blue rounded-full animate-spin"></div>
        <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-b-somali-gold/50 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '2s' }}></div>
      </div>
      <p className="text-somali-slate font-serif animate-pulse text-lg">{getMessage()}</p>
    </div>
  );
};

export default LoadingSpinner;