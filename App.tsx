import React, { useState, useRef, useEffect } from 'react';
import { generateProfile, verifyProfileFacts, performGeneralSearch, generateBrandVisual } from './services/geminiService';
import { ArchiveResponse, EXAMPLE_PROMPTS, LoadingState, Language } from './types';
import LoadingSpinner from './components/LoadingSpinner';
import Sources from './components/Sources';
import MarkdownView from './components/MarkdownView';

const DiamondIcon = () => (
  <div className="w-5 h-5 sm:w-7 sm:h-7 bg-[#2D2924] rotate-45 flex-shrink-0"></div>
);

const ArchiveNotice: React.FC = () => (
  <div className="relative overflow-hidden bg-[#2D2924] text-[#DED8D0] p-6 sm:p-12 my-8 sm:my-12 shadow-2xl border-t-[4px] sm:border-t-[6px] border-[#736B5E]">
    <div className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 opacity-[0.05] sm:opacity-[0.07] pointer-events-none select-none">
       <span className="text-[120px] sm:text-[240px] font-serif font-bold italic">i</span>
    </div>
    <div className="relative z-10">
      <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div className="w-2 h-2 sm:w-3 sm:h-3 bg-[#736B5E]"></div>
        <h5 className="text-[9px] sm:text-[11px] font-bold tracking-[0.3em] sm:tracking-[0.5em] uppercase text-[#DED8D0]/90">Archive Notice</h5>
      </div>
      <p className="font-serif italic text-lg sm:text-2xl leading-relaxed max-w-2xl text-[#F9F7F2]">
        "This dossier is synthesized for historical preservation and institutional research verification under digital registry protocols."
      </p>
    </div>
  </div>
);

function App() {
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState<Language>('Somali');
  const [data, setData] = useState<ArchiveResponse | null>(null);
  const [editableMarkdown, setEditableMarkdown] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [brandVisual, setBrandVisual] = useState<string | null>(null);
  const [visualLoading, setVisualLoading] = useState(false);
  const [loadingState, setLoadingState] = useState<LoadingState>({ status: 'idle' });
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const [generalSearchQuery, setGeneralSearchQuery] = useState('');
  const [generalSearchResults, setGeneralSearchResults] = useState<ArchiveResponse | null>(null);
  const [generalSearchLoading, setGeneralSearchLoading] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setQuery(searchQuery);
    setError(null);
    setData(null);
    setBrandVisual(null);
    setIsEditing(false);
    setLoadingState({ status: 'searching' });
    setGeneralSearchResults(null);

    try {
      const result = await generateProfile(searchQuery, language, selectedImage);
      setData(result);
      setEditableMarkdown(result.markdown);
      setLoadingState({ status: 'complete' });
    } catch (err: any) {
      setError(err.message);
      setLoadingState({ status: 'error' });
    }
  };

  const handleExportPDF = () => {
    if (!contentRef.current) return;
    const element = contentRef.current;
    
    // High-fidelity archival options
    const opt = {
      margin: [15, 10, 20, 10], // Increased bottom margin for page numbers
      filename: `Archive_${query.replace(/\s+/g, '_')}.pdf`,
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: { 
        scale: 4, // High resolution (4x) for crisp institutional printing
        useCORS: true, 
        letterRendering: true,
        logging: false
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    setLoadingState({ status: 'writing', message: 'Generating High-Res Archival PDF...' });

    // @ts-ignore
    html2pdf().from(element).set(opt).toPdf().get('pdf').then((pdf: any) => {
      const totalPages = pdf.internal.getNumberOfPages();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150); // Muted gray for footer
        // Page Numbering Footer
        pdf.text(
          `Official Record: ${query.toUpperCase()} | Page ${i} of ${totalPages} | Somalipin Archival Protocol 2025`, 
          pageWidth / 2, 
          pageHeight - 10, 
          { align: 'center' }
        );
      }
      setLoadingState({ status: 'complete' });
    }).save().catch((err: any) => {
      console.error(err);
      setLoadingState({ status: 'complete' });
    });
  };

  const handleGenerateVisual = async () => {
    if (!data || !query) return;
    setVisualLoading(true);
    try {
      const img = await generateBrandVisual(query, editableMarkdown);
      setBrandVisual(img);
    } catch (err) {
      console.error(err);
    } finally {
      setVisualLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!editableMarkdown || !query) return;
    setLoadingState({ status: 'verifying' });
    try {
      const result = await verifyProfileFacts(query, editableMarkdown, language);
      setData(result);
      setEditableMarkdown(result.markdown);
      setLoadingState({ status: 'complete' });
    } catch (err) {
      console.error("Verification failed:", err);
      setLoadingState({ status: 'complete' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] flex flex-col font-sans archival-bg">
      <header className="bg-[#1e293b] text-white sticky top-0 z-50 shadow-2xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="bg-[#418FDE] w-10 h-10 sm:w-12 sm:h-12 rounded-sm flex items-center justify-center text-white font-serif font-black text-2xl sm:text-3xl shadow-lg">S</div>
            <div>
              <h1 className="text-sm sm:text-xl font-serif font-black tracking-widest uppercase">Archivist</h1>
              <p className="hidden sm:block text-[10px] text-slate-400 font-bold tracking-[0.4em] uppercase text-nowrap">Historical Preservation Engine</p>
            </div>
          </div>
          <button onClick={() => window.location.reload()} className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] border border-slate-700 px-4 sm:px-6 py-2 sm:py-3 hover:bg-slate-800 transition-all">Reset</button>
        </div>
      </header>

      <main className="flex-grow w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-16">
        <div className={`transition-all duration-700 mb-8 sm:mb-16 ${loadingState.status === 'idle' && !data && !generalSearchResults ? 'mt-12 sm:mt-24 scale-100 sm:scale-105' : 'mt-0 opacity-100'}`}>
          <div className="flex justify-center mb-6 sm:mb-8 space-x-1 sm:space-x-3 overflow-x-auto pb-2 scrollbar-hide">
            {(['Somali', 'English', 'Arabic'] as Language[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-4 sm:px-8 py-2 sm:py-3 rounded-sm text-[9px] sm:text-[11px] font-black tracking-[0.2em] sm:tracking-[0.3em] uppercase transition-all border whitespace-nowrap ${
                  language === lang ? 'bg-[#418FDE] text-white border-[#418FDE] shadow-xl' : 'bg-white text-slate-500 border-slate-200 hover:border-[#418FDE]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-sm shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center p-2 sm:p-3 border border-slate-200">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(query)}
                placeholder={`ENTER SUBJECT IDENTITY...`}
                className="w-full bg-transparent border-0 focus:ring-0 text-lg sm:text-xl text-slate-900 placeholder-slate-300 h-12 sm:h-16 font-serif px-4 sm:px-6 uppercase tracking-wider"
              />
              <div className="flex items-center justify-between sm:justify-start gap-3 px-4 sm:px-6 py-2 sm:py-0 border-t sm:border-t-0 sm:border-l border-slate-100">
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleImageUpload} />
                <button onClick={() => fileInputRef.current?.click()} className="relative group transition-transform hover:scale-110">
                   {selectedImage ? (
                     <div className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-[#418FDE] p-0.5 rounded-sm">
                        <img src={selectedImage} className="w-full h-full object-cover" />
                     </div>
                   ) : (
                     <div className="p-2 sm:p-3 text-slate-300 hover:text-[#418FDE] bg-slate-50 rounded-sm">
                       <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                     </div>
                   )}
                </button>
                <button 
                  onClick={() => handleSearch(query)}
                  className="sm:ml-3 px-6 sm:px-12 py-3 sm:py-5 bg-[#1e293b] text-white font-black tracking-[0.3em] sm:tracking-[0.4em] uppercase text-[9px] sm:text-[11px] hover:bg-black transition-all shadow-lg flex-grow sm:flex-grow-0"
                >
                  Synthesize
                </button>
              </div>
            </div>
            <p className="mt-4 text-[8px] sm:text-[10px] text-center text-slate-400 font-bold tracking-[0.1em] sm:tracking-[0.2em] uppercase">Upload 1:1 Portrait for Digital Identity Verification</p>
          </div>
        </div>

        {['searching', 'thinking', 'writing', 'verifying'].includes(loadingState.status) && <LoadingSpinner status={loadingState.status as any} />}

        {data && loadingState.status === 'complete' && (
          <div className="animate-fade-in-up">
            <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 mb-6" data-html2canvas-ignore="true">
              <button 
                onClick={handleVerify} 
                className="w-full sm:w-auto px-4 sm:px-6 py-3 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] border border-amber-500 text-amber-600 bg-white hover:bg-amber-50 transition-all shadow-sm"
              >
                VERIFY FACTS
              </button>
              <button 
                onClick={() => setIsEditing(!isEditing)} 
                className={`w-full sm:w-auto px-4 sm:px-6 py-3 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] border transition-all ${isEditing ? 'bg-[#418FDE] text-white shadow-lg' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}
              >
                {isEditing ? 'COMMIT EDITS' : 'LIVE EDIT MODE'}
              </button>
              <button 
                onClick={handleExportPDF} 
                className="w-full sm:w-auto px-4 sm:px-6 py-3 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] bg-[#1e293b] text-white hover:bg-black shadow-xl transition-all"
              >
                DOWNLOAD PDF
              </button>
            </div>

            <div ref={contentRef} className="bg-white rounded-sm shadow-2xl p-6 sm:p-20 border border-slate-200 relative overflow-hidden sm:overflow-visible">
              {/* Institutional Watermark */}
              <div className="absolute top-8 sm:top-16 right-8 sm:right-16 opacity-[0.02] sm:opacity-[0.03] pointer-events-none select-none">
                 <div className="w-32 h-32 sm:w-56 sm:h-56 border-[6px] sm:border-[12px] border-slate-900 rounded-full flex items-center justify-center rotate-[-20deg]">
                    <span className="font-serif text-lg sm:text-3xl font-black text-center leading-none">REGISTRY<br/>VERIFIED</span>
                 </div>
              </div>

              {/* Dossier Header */}
              <div className="flex items-center gap-4 sm:gap-6 mb-8 sm:mb-16">
                 <DiamondIcon />
                 <h4 className="text-lg sm:text-2xl font-sans font-bold tracking-[0.3em] sm:tracking-[0.6em] text-slate-900 uppercase">Registry Sources</h4>
              </div>

              {/* Identity Block */}
              <div className="flex flex-col sm:flex-row gap-6 sm:gap-12 mb-8 sm:mb-16 items-center sm:items-end">
                {selectedImage ? (
                  <div className="w-40 h-40 sm:w-56 sm:h-56 bg-white border-[1px] border-slate-200 shadow-2xl p-1.5 sm:p-2 flex-shrink-0">
                    <img src={selectedImage} alt="Portrait" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-40 h-40 sm:w-56 sm:h-56 bg-slate-50 border-[1px] border-dashed border-slate-200 flex items-center justify-center text-slate-300 flex-shrink-0">
                    <span className="text-[9px] font-bold tracking-widest uppercase">No Portrait</span>
                  </div>
                )}
                <div className="flex-grow w-full pb-2 text-center sm:text-left">
                   <div className="flex items-center justify-center sm:justify-start gap-2 sm:gap-3 mb-4">
                     <svg className="w-5 h-5 sm:w-6 sm:h-6 text-[#418FDE]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M2.166 4.9L10 1.554 17.834 4.9c.42.179.166.4.166.4v.9c0 .44-.36.8-.8.8H2.8c-.44 0-.8-.36-.8-.8v-.9c0 0-.254-.221.166-.4zM10 7a1 1 0 011 1v7h1a1 1 0 110 2H8a1 1 0 110-2h1V8a1 1 0 011-1z" clipRule="evenodd"/></svg>
                     <span className="text-[10px] sm:text-xs font-black tracking-[0.3em] sm:tracking-[0.5em] uppercase text-[#418FDE]">Subject Verified</span>
                   </div>
                   {isEditing ? (
                     <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="text-2xl sm:text-5xl font-serif font-black text-slate-900 uppercase leading-none bg-transparent border-b-2 border-dashed border-[#418FDE] focus:outline-none w-full text-center sm:text-left"
                     />
                   ) : (
                     <h2 className="text-2xl sm:text-5xl font-serif font-black text-slate-900 uppercase leading-none break-words">{query}</h2>
                   )}
                   <p className="mt-4 text-[9px] sm:text-[11px] font-mono font-bold text-slate-400">REGISTRY ID: {Math.random().toString(36).substr(2, 8).toUpperCase()}</p>
                </div>
              </div>

              <ArchiveNotice />

              {/* Editorial Body */}
              <div className="mt-8 sm:mt-12">
                {isEditing ? (
                  <textarea
                    value={editableMarkdown}
                    onChange={(e) => setEditableMarkdown(e.target.value)}
                    className="w-full h-[400px] sm:h-[800px] p-4 sm:p-10 font-mono text-xs sm:text-base leading-relaxed bg-[#FDFCF9] border-2 border-dashed border-[#418FDE]/40 focus:ring-0 rounded-sm text-slate-800"
                  />
                ) : (
                  <div className={`markdown-wrapper ${language === 'Arabic' ? 'text-right' : 'text-left'}`}>
                    <MarkdownView content={editableMarkdown} />
                  </div>
                )}
              </div>

              {brandVisual && (
                <div className="mt-12 sm:mt-20 flex flex-col items-center border-t-2 border-slate-900 pt-8 sm:pt-16">
                   <div className="p-2 sm:p-3 bg-white border border-slate-200 shadow-2xl max-w-full sm:max-w-lg w-full">
                      <img src={brandVisual} className="w-full border-2 sm:border-4 border-slate-900" />
                   </div>
                   <p className="mt-4 sm:mt-6 text-[8px] sm:text-[10px] font-black uppercase tracking-[0.3em] sm:tracking-[0.5em] text-slate-400 text-center">Official Digital Monument projection</p>
                </div>
              )}

              <Sources sources={data.groundingSources} />
              
              <div className="mt-12 sm:mt-20 text-center border-t-2 sm:border-t-4 border-slate-900 pt-6 sm:pt-10">
                <p className="text-[8px] sm:text-[11px] font-black uppercase tracking-[0.3em] sm:tracking-[0.6em] text-slate-400 leading-relaxed px-4">Biographer of Nations • Established 2025 • Digital Preservation protocol</p>
              </div>
            </div>

            {!brandVisual && !isEditing && (
              <div className="mt-8 sm:mt-12 flex justify-center" data-html2canvas-ignore="true">
                <button 
                  onClick={handleGenerateVisual} 
                  disabled={visualLoading} 
                  className="group w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-5 bg-[#C5A028] text-white font-black tracking-[0.3em] sm:tracking-[0.5em] text-[10px] sm:text-[11px] uppercase hover:bg-black transition-all shadow-2xl relative overflow-hidden"
                >
                  <span className="relative z-10">{visualLoading ? 'Casting...' : 'Commission Monument'}</span>
                  <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                </button>
              </div>
            )}
          </div>
        )}

        {generalSearchResults && (loadingState.status === 'idle' || loadingState.status === 'complete') && (
          <div className="mt-12 sm:mt-16 bg-white p-6 sm:p-16 shadow-2xl border border-slate-200 animate-fade-in-up">
             <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
               <DiamondIcon />
               <h3 className="text-lg sm:text-xl font-sans font-bold tracking-[0.2em] sm:tracking-[0.4em] uppercase">Reference Excerpt</h3>
             </div>
             <MarkdownView content={generalSearchResults.markdown} />
             <Sources sources={generalSearchResults.groundingSources} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;