
import React, { useState, useRef, useEffect } from 'react';
import { generateProfile, verifyProfileFacts, generateBrandVisual, performGeneralSearch } from './services/geminiService';
import { ArchiveResponse, LoadingState, Language, EXAMPLE_PROMPTS } from './types';
import LoadingSpinner from './components/LoadingSpinner';
import Sources from './components/Sources';
import MarkdownView from './components/MarkdownView';
import Quotes from './components/Quotes';

const DiamondIcon = () => (
  <div className="w-5 h-5 sm:w-7 h-7 bg-[#1e293b] rotate-45 flex-shrink-0"></div>
);

const RegistryStamp: React.FC = () => (
  <div className="absolute top-12 right-12 opacity-[0.08] pointer-events-none rotate-[25deg] select-none z-0 hidden sm:block" data-html2canvas-ignore="false">
    <div className="border-[8px] border-red-700 text-red-700 p-4 rounded-xl font-black text-6xl tracking-tighter text-center leading-none">
      CERTIFIED<br/>REGISTRY<br/>2025
    </div>
  </div>
);

const ArchiveNotice: React.FC = () => (
  <div className="relative overflow-hidden bg-[#1e293b] text-[#DED8D0] p-6 sm:p-12 my-8 sm:my-16 shadow-2xl border-l-[10px] border-[#418FDE]">
    <div className="absolute -right-4 top-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none select-none">
       <span className="text-[300px] font-serif font-black italic">A</span>
    </div>
    <div className="relative z-10">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-3 h-3 bg-[#418FDE]"></div>
        <h5 className="text-[10px] font-black tracking-[0.5em] uppercase text-[#418FDE]">Digital Preservation Protocol</h5>
      </div>
      <p className="font-serif italic text-xl sm:text-3xl leading-relaxed max-w-3xl text-slate-100">
        "This narrative dossier is meticulously synthesized for historical preservation and institutional research verification under national digital registry protocols."
      </p>
    </div>
  </div>
);

function App() {
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState<Language>('Somali');
  const [data, setData] = useState<ArchiveResponse | null>(null);
  const [generalResearch, setGeneralResearch] = useState<ArchiveResponse | null>(null);
  const [editableMarkdown, setEditableMarkdown] = useState('');
  const [editableSources, setEditableSources] = useState<Array<{ title: string; url: string }>>([]);
  const [editableQuotes, setEditableQuotes] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [brandVisual, setBrandVisual] = useState<string | null>(null);
  const [visualLoading, setVisualLoading] = useState(false);
  const [loadingState, setLoadingState] = useState<LoadingState>({ status: 'idle' });
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSearch = async (mode: 'dossier' | 'research' = 'dossier') => {
    if (!query.trim()) return;
    setIsEditing(false);
    setBrandVisual(null);
    setLoadingState({ status: mode === 'dossier' ? 'searching' : 'thinking' });

    try {
      if (mode === 'dossier') {
        setGeneralResearch(null);
        const result = await generateProfile(query, language, selectedImage);
        setData(result);
        setEditableMarkdown(result.markdown);
        setEditableSources(result.groundingSources);
        setEditableQuotes(result.quotes || []);
      } else {
        setData(null);
        const result = await performGeneralSearch(query, language);
        setGeneralResearch(result);
      }
      setLoadingState({ status: 'complete' });
    } catch (err: any) {
      setLoadingState({ status: 'error', message: err.message });
    }
  };

  const handleExportPDF = () => {
    if (!contentRef.current) return;
    setLoadingState({ status: 'writing', message: 'Securing High-Fidelity PDF...' });

    const opt = {
      margin: [15, 10, 25, 10], 
      filename: `THE_NARRATIVE_DOSSIER_${query.replace(/\s+/g, '_')}.pdf`,
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: { scale: 6, useCORS: true, letterRendering: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    // @ts-ignore
    html2pdf().from(contentRef.current).set(opt).toPdf().get('pdf').then((pdf: any) => {
      const totalPages = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150);
        pdf.text(`THE NARRATIVE DOSSIER: ${query.toUpperCase()} | Page ${i} of ${totalPages} | Somalipin Archival Registry 2025`, pdf.internal.pageSize.getWidth() / 2, pdf.internal.pageSize.getHeight() - 10, { align: 'center' });
      }
      setLoadingState({ status: 'complete' });
    }).save();
  };

  const handleGenerateVisual = async () => {
    if (!data || !query) return;
    setVisualLoading(true);
    try {
      const img = await generateBrandVisual(query, editableMarkdown);
      setBrandVisual(img);
    } catch (err) { console.error(err); } finally { setVisualLoading(false); }
  };

  const handleVerify = async () => {
    if (!editableMarkdown) return;
    setLoadingState({ status: 'verifying' });
    try {
      const result = await verifyProfileFacts(query, editableMarkdown, language);
      setData(result);
      setEditableMarkdown(result.markdown);
      setEditableSources(result.groundingSources);
      setEditableQuotes(result.quotes || []);
      setLoadingState({ status: 'complete' });
    } catch (err) { setLoadingState({ status: 'complete' }); }
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] flex flex-col font-sans archival-bg">
      <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-2xl border-b-[4px] border-[#418FDE]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="bg-[#418FDE] w-12 h-12 rounded-sm flex items-center justify-center text-white font-serif font-black text-3xl shadow-xl">S</div>
            <div>
              <h1 className="text-xl font-serif font-black tracking-[0.2em] uppercase">Somalipin Archivist</h1>
              <p className="text-[10px] text-slate-400 font-bold tracking-[0.4em] uppercase">Digital Registry Protocol 2.5</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <button onClick={() => window.location.reload()} className="text-[10px] font-black uppercase tracking-[0.3em] border border-slate-700 px-6 py-3 hover:bg-slate-800 transition-all">Registry Reset</button>
          </div>
        </div>
      </header>

      <main className="flex-grow w-full max-w-5xl mx-auto px-4 sm:px-8 py-12">
        <div className={`transition-all duration-700 ${loadingState.status === 'idle' && !data && !generalResearch ? 'mt-16 sm:mt-32 opacity-100 scale-100' : 'mt-0 opacity-100'}`}>
          <div className="flex justify-center mb-8 space-x-2">
            {(['Somali', 'English', 'Arabic'] as Language[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-8 py-3 rounded-sm text-[11px] font-black tracking-[0.3em] uppercase transition-all border shadow-sm ${
                  language === lang ? 'bg-[#418FDE] text-white border-[#418FDE] shadow-xl' : 'bg-white text-slate-500 border-slate-200 hover:border-[#418FDE]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-sm shadow-2xl flex flex-col sm:flex-row items-stretch p-3 border border-slate-200 relative">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch('dossier')}
                placeholder={`ENTER SUBJECT IDENTITY...`}
                className="w-full bg-transparent border-0 focus:ring-0 text-2xl text-slate-900 placeholder-slate-300 font-serif px-6 uppercase tracking-wider"
              />
              <div className="flex items-center gap-3 px-6 py-2 border-t sm:border-t-0 sm:border-l border-slate-100">
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleImageUpload} />
                <button onClick={() => fileInputRef.current?.click()} className="p-3 text-slate-300 hover:text-[#418FDE] bg-slate-50 rounded-sm transition-transform hover:scale-110">
                   {selectedImage ? <img src={selectedImage} className="w-10 h-10 object-cover border-2 border-[#418FDE]" /> : <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                </button>
                <button onClick={() => handleSearch('dossier')} className="px-10 py-5 bg-slate-900 text-white font-black tracking-[0.4em] uppercase text-[11px] hover:bg-black transition-all shadow-xl">Dossier</button>
                <button onClick={() => handleSearch('research')} className="px-8 py-5 bg-[#C5A028] text-white font-black tracking-[0.4em] uppercase text-[11px] hover:bg-black transition-all shadow-xl">Research</button>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
               {EXAMPLE_PROMPTS.map(p => (
                 <button key={p} onClick={() => {setQuery(p); handleSearch('dossier');}} className="text-[9px] font-black text-slate-400 hover:text-[#418FDE] uppercase tracking-widest px-3 py-1 border border-slate-100 rounded-sm hover:border-[#418FDE] transition-all">{p}</button>
               ))}
            </div>
          </div>
        </div>

        {['searching', 'thinking', 'writing', 'verifying'].includes(loadingState.status) && <LoadingSpinner status={loadingState.status as any} message={loadingState.message} />}

        {data && loadingState.status === 'complete' && (
          <div className="animate-fade-in-up mt-16">
            <div className="flex flex-col sm:flex-row justify-end items-center gap-6 mb-10" data-html2canvas-ignore="true">
               <button onClick={handleExportPDF} className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-[#418FDE] hover:text-black transition-colors border-b-2 border-transparent hover:border-black pb-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                ARCHIVAL LINK (PDF)
              </button>
              <div className="flex gap-3">
                <button onClick={handleVerify} className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.3em] border border-amber-500 text-amber-600 bg-white hover:bg-amber-50 transition-all shadow-sm">VERIFY FACTS</button>
                <button onClick={() => setIsEditing(!isEditing)} className={`px-6 py-4 text-[10px] font-black uppercase tracking-[0.3em] border transition-all ${isEditing ? 'bg-[#418FDE] text-white shadow-lg' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>{isEditing ? 'COMMIT EDITS' : 'LIVE EDIT'}</button>
                <button onClick={handleExportPDF} className="px-10 py-4 text-[10px] font-black uppercase tracking-[0.4em] bg-slate-900 text-white hover:bg-black shadow-2xl transition-all">DOWNLOAD PDF</button>
              </div>
            </div>

            <div ref={contentRef} id="the-narrative-dossier" className="bg-white rounded-sm shadow-2xl p-8 sm:p-24 border border-slate-200 relative overflow-hidden">
              <RegistryStamp />
              
              <div className="flex items-center gap-6 mb-16 relative z-10">
                 <DiamondIcon />
                 <h4 className="text-2xl font-sans font-bold tracking-[0.6em] text-slate-900 uppercase">THE NARRATIVE DOSSIER</h4>
              </div>

              <div className="flex flex-col sm:flex-row gap-12 mb-20 items-center sm:items-end relative z-10">
                <div className="w-48 h-48 sm:w-64 sm:h-64 bg-slate-50 border-[2px] border-slate-200 shadow-2xl p-2 flex-shrink-0">
                  {selectedImage ? <img src={selectedImage} alt="Portrait" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-300 text-[10px] font-black tracking-widest uppercase">No Identity Image</div>}
                </div>
                <div className="flex-grow w-full pb-4 text-center sm:text-left">
                   <div className="flex items-center justify-center sm:justify-start gap-3 mb-6">
                     <svg className="w-7 h-7 text-[#418FDE]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M2.166 4.9L10 1.554 17.834 4.9c.42.179.166.4.166.4v.9c0 .44-.36.8-.8.8H2.8c-.44 0-.8-.36-.8-.8v-.9c0 0-.254-.221.166-.4zM10 7a1 1 0 011 1v7h1a1 1 0 110 2H8a1 1 0 110-2h1V8a1 1 0 011-1z" clipRule="evenodd"/></svg>
                     <span className="text-xs font-black tracking-[0.6em] uppercase text-[#418FDE]">Verified Record</span>
                   </div>
                   {isEditing ? <input value={query} onChange={(e) => setQuery(e.target.value)} className="text-4xl sm:text-6xl font-serif font-black text-slate-900 uppercase leading-none bg-transparent border-b-2 border-dashed border-[#418FDE] focus:outline-none w-full text-center sm:text-left" /> : <h2 className="text-4xl sm:text-6xl font-serif font-black text-slate-900 uppercase leading-none break-words">{query}</h2>}
                   <p className="mt-6 text-[11px] font-mono font-bold text-slate-400">REGISTRY IDENTIFIER: SOM-{Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                </div>
              </div>

              <ArchiveNotice />

              <div className="mt-16">
                {isEditing ? <textarea value={editableMarkdown} onChange={(e) => setEditableMarkdown(e.target.value)} className="w-full h-[900px] p-12 font-mono text-base leading-relaxed bg-[#FDFCF9] border-2 border-dashed border-[#418FDE]/40 focus:ring-0 rounded-sm text-slate-800" /> : <div className={`markdown-wrapper ${language === 'Arabic' ? 'text-right' : 'text-left'}`}><MarkdownView content={editableMarkdown} /></div>}
              </div>

              {brandVisual && (
                <div className="mt-24 flex flex-col items-center border-t-2 border-slate-900 pt-20">
                   <div className="p-4 bg-white border border-slate-200 shadow-2xl max-w-2xl w-full">
                      <img src={brandVisual} className="w-full border-[6px] border-slate-900" />
                   </div>
                   <p className="mt-8 text-xs font-black uppercase tracking-[0.6em] text-slate-400 text-center">OFFICIAL DIGITAL MONUMENT PROJECTION</p>
                </div>
              )}

              <Quotes quotes={editableQuotes} isEditing={isEditing} onChange={setEditableQuotes} />
              <Sources sources={editableSources} isEditing={isEditing} onChange={setEditableSources} />
              
              <div className="mt-32 text-center border-t-4 border-slate-900 pt-12">
                <p className="text-xs font-black uppercase tracking-[0.8em] text-slate-400 leading-relaxed px-4">BIOGRAPHER OF NATIONS • SOMALIPIN REGISTRY • ESTABLISHED 2025</p>
              </div>
            </div>

            {!brandVisual && !isEditing && (
              <div className="mt-16 flex justify-center" data-html2canvas-ignore="true">
                <button onClick={handleGenerateVisual} disabled={visualLoading} className="group w-full sm:w-auto px-16 py-6 bg-[#C5A028] text-white font-black tracking-[0.6em] text-xs uppercase hover:bg-black transition-all shadow-2xl relative overflow-hidden">
                  <span className="relative z-10">{visualLoading ? 'Casting Monument...' : 'Commission Monument'}</span>
                  <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-700"></div>
                </button>
              </div>
            )}
          </div>
        )}

        {generalResearch && loadingState.status === 'complete' && (
          <div className="mt-20 bg-white p-10 sm:p-20 shadow-2xl border border-slate-200 animate-fade-in-up relative overflow-hidden">
             <div className="absolute -top-10 -right-10 opacity-[0.05] pointer-events-none select-none">
                <span className="text-[200px] font-serif font-black italic text-[#418FDE]">R</span>
             </div>
             <div className="flex items-center gap-5 mb-12">
               <DiamondIcon />
               <h3 className="text-2xl font-sans font-bold tracking-[0.4em] uppercase">RESEARCH EXCERPT</h3>
             </div>
             <MarkdownView content={generalResearch.markdown} />
             <Sources sources={generalResearch.groundingSources} />
          </div>
        )}

        {/* Fixed: Use loadingState to display errors instead of non-existent 'error' variable */}
        {loadingState.status === 'error' && <div className="mt-10 p-8 bg-red-50 border-l-8 border-red-500 text-red-700 font-bold uppercase tracking-widest text-sm shadow-xl">{loadingState.message || 'An unknown registry error occurred.'}</div>}
      </main>
    </div>
  );
}

export default App;
