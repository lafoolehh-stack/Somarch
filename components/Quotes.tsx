import React from 'react';

interface QuotesProps {
  quotes: string[];
  isEditing?: boolean;
  onChange?: (quotes: string[]) => void;
}

const Quotes: React.FC<QuotesProps> = ({ quotes, isEditing, onChange }) => {
  const handleUpdate = (index: number, value: string) => {
    if (!onChange) return;
    const newQuotes = [...quotes];
    newQuotes[index] = value;
    onChange(newQuotes);
  };

  const handleAdd = () => {
    if (!onChange) return;
    onChange([...quotes, ""]);
  };

  const handleRemove = (index: number) => {
    if (!onChange) return;
    onChange(quotes.filter((_, i) => i !== index));
  };

  if (!isEditing && quotes.length === 0) return null;

  return (
    <div className="my-12 sm:my-20">
      <div className="flex items-center justify-between mb-8 sm:mb-12 border-b border-slate-200 pb-4">
        <h4 className="text-sm sm:text-base font-black text-slate-900 uppercase tracking-[0.3em]">
          💬 Oraahaha Laga Soo Xigtey (Notable Quotes)
        </h4>
        {isEditing && (
          <button 
            onClick={handleAdd}
            className="text-[10px] font-black uppercase tracking-widest text-[#418FDE] hover:bg-[#418FDE] hover:text-white px-4 py-2 border border-[#418FDE] rounded-sm transition-all"
          >
            Add Quote
          </button>
        )}
      </div>

      <div className="space-y-8 sm:space-y-12">
        {isEditing ? (
          <div className="space-y-4" data-html2canvas-ignore="true">
            {quotes.map((quote, index) => (
              <div key={index} className="flex gap-4 items-start p-4 bg-[#FDFCF9] border border-dashed border-[#418FDE]/30 rounded-sm">
                <textarea 
                  value={quote}
                  onChange={(e) => handleUpdate(index, e.target.value)}
                  placeholder="Enter famous quote..."
                  className="flex-grow text-sm sm:text-base font-serif italic p-3 border border-slate-200 focus:ring-1 focus:ring-[#418FDE] bg-white min-h-[80px]"
                />
                <button 
                  onClick={() => handleRemove(index)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            ))}
          </div>
        ) : (
          quotes.map((quote, index) => (
            <blockquote key={index} className="relative pl-12 sm:pl-20 py-4 group">
              <span className="absolute left-0 top-0 text-7xl sm:text-9xl font-serif text-[#418FDE]/20 select-none group-hover:text-[#418FDE]/30 transition-colors">“</span>
              <p className="text-xl sm:text-3xl font-serif italic font-medium leading-relaxed text-[#1e293b]">
                {quote}
              </p>
              <div className="mt-4 w-12 h-1 bg-[#C5A028]"></div>
            </blockquote>
          ))
        )}
      </div>
    </div>
  );
};

export default Quotes;