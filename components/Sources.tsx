import React from 'react';

interface SourcesProps {
  sources: Array<{ title: string; url: string }>;
}

const Sources: React.FC<SourcesProps> = ({ sources }) => {
  if (sources.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-slate-200">
      <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
        📚 Tixraacyada (Sources)
      </h4>
      <div className="flex flex-wrap gap-2">
        {sources.map((source, index) => (
          <a
            key={index}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-slate-200 text-somali-blue hover:bg-somali-blue/5 hover:border-somali-blue transition-colors duration-200 truncate max-w-xs"
          >
            <span className="truncate">{source.title || new URL(source.url).hostname}</span>
            <svg className="ml-1.5 w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        ))}
      </div>
    </div>
  );
};

export default Sources;