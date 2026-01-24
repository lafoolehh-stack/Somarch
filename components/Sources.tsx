import React from 'react';

interface Source {
  title: string;
  url: string;
}

interface SourcesProps {
  sources: Source[];
  isEditing?: boolean;
  onChange?: (sources: Source[]) => void;
}

const Sources: React.FC<SourcesProps> = ({ sources, isEditing, onChange }) => {
  const handleUpdate = (index: number, field: keyof Source, value: string) => {
    if (!onChange) return;
    const newSources = [...sources];
    newSources[index][field] = value;
    onChange(newSources);
  };

  const handleAdd = () => {
    if (!onChange) return;
    onChange([...sources, { title: '', url: '' }]);
  };

  const handleRemove = (index: number) => {
    if (!onChange) return;
    onChange(sources.filter((_, i) => i !== index));
  };

  if (!isEditing && sources.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-slate-200">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em]">
          📚 Tixraacyada (Sources)
        </h4>
        {isEditing && (
          <button 
            onClick={handleAdd}
            className="text-[9px] font-black uppercase tracking-widest text-[#418FDE] hover:bg-[#418FDE] hover:text-white px-3 py-1 border border-[#418FDE] rounded-sm transition-all"
          >
            Add Citation
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-3" data-html2canvas-ignore="true">
          {sources.map((source, index) => (
            <div key={index} className="flex flex-col sm:flex-row gap-2 p-3 bg-slate-50 border border-dashed border-slate-200 rounded-sm">
              <input 
                value={source.title}
                onChange={(e) => handleUpdate(index, 'title', e.target.value)}
                placeholder="Source Title (e.g., Wikipedia: Aden Adde)"
                className="flex-grow text-xs font-bold px-3 py-2 border border-slate-200 focus:ring-1 focus:ring-[#418FDE]"
              />
              <input 
                value={source.url}
                onChange={(e) => handleUpdate(index, 'url', e.target.value)}
                placeholder="URL (https://...)"
                className="flex-grow text-xs px-3 py-2 border border-slate-200 focus:ring-1 focus:ring-[#418FDE]"
              />
              <button 
                onClick={() => handleRemove(index)}
                className="px-3 py-2 text-red-500 hover:bg-red-50 transition-colors"
                title="Remove Source"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          ))}
          {sources.length === 0 && (
            <p className="text-[10px] italic text-slate-400">No sources listed. Add one to preserve the record's integrity.</p>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {sources.map((source, index) => (
            <a
              key={index}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 rounded-sm text-[10px] font-black uppercase tracking-wider bg-white border border-slate-200 text-[#418FDE] hover:bg-[#418FDE] hover:text-white transition-all duration-300 truncate max-w-xs shadow-sm"
            >
              <span className="truncate">{source.title || (source.url ? new URL(source.url).hostname : 'Reference')}</span>
              <svg className="ml-2 w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default Sources;