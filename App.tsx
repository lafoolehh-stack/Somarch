import React, { useState, useRef, useEffect } from 'react';
import { generateProfile, verifyProfileFacts } from './services/geminiService';
import { ArchiveResponse, EXAMPLE_PROMPTS, LoadingState, Language } from './types';
import LoadingSpinner from './components/LoadingSpinner';
import Sources from './components/Sources';
import MarkdownView from './components/MarkdownView';

function App() {
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState<Language>('Somali');
  const [data, setData] = useState<ArchiveResponse | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>({ status: 'idle' });
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Auto-focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    setQuery(searchQuery);
    setError(null);
    setData(null);
    setCopied(false);
    setLoadingState({ status: 'searching' });

    // Simulate phases of "thinking" for better UX since API can be fast or slow
    const thinkTimeout = setTimeout(() => setLoadingState({ status: 'thinking' }), 1200);
    const writeTimeout = setTimeout(() => setLoadingState({ status: 'writing' }), 2500);

    try {
      const result = await generateProfile(searchQuery, language, selectedImage);
      setData(result);
      setLoadingState({ status: 'complete' });
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setLoadingState({ status: 'error' });
    } finally {
      clearTimeout(thinkTimeout);
      clearTimeout(writeTimeout);
    }
  };

  const handleVerify = async () => {
    if (!data?.markdown || !query) return;
    
    setLoadingState({ status: 'verifying' });
    setError(null);

    try {
      const result = await verifyProfileFacts(query, data.markdown, language);
      setData(result);
      setLoadingState({ status: 'complete' });
    } catch (err: any) {
      setError(err.message || "Verification failed. Please try again.");
      setLoadingState({ status: 'complete' }); // Return to complete to show existing data
    }
  };

  const handleCopy = () => {
    if (data?.markdown) {
      navigator.clipboard.writeText(data.markdown).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  const handleExportPDF = () => {
    if (!contentRef.current || !data) return;

    const element = contentRef.current;
    
    // Check if html2pdf is available (loaded from CDN in index.html)
    if (typeof (window as any).html2pdf === 'undefined') {
      alert("PDF generation library is loading. Please try again in a moment.");
      return;
    }

    const filename = `${(query || 'Profile').replace(/[^a-z0-9]/gi, '_').substring(0, 30)}_${language}_Archive.pdf`;

    const opt = {
      margin:       [10, 10, 10, 10],
      filename:     filename,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    (window as any).html2pdf().set(opt).from(element).save();
  };

  const handleExportWord = () => {
    if (!contentRef.current || !data) return;

    const element = contentRef.current;
    const filename = `${(query || 'Profile').replace(/[^a-z0-9]/gi, '_').substring(0, 30)}_${language}_Archive.doc`;

    // Construct a minimal HTML document for Word
    const preHtml = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${query}</title>
      <style>
        body { font-family: 'Times New Roman', serif; font-size: 12pt; }
        table { border-collapse: collapse; width: 100%; margin-bottom: 20px; }
        td, th { border: 1px solid #000; padding: 5px; }
        h2 { border-bottom: 1px solid #ccc; font-size: 16pt; margin-top: 20px; }
        /* Hide buttons that might have been cloned */
        button { display: none; } 
        /* Hide elements marked to ignore */
        *[data-html2canvas-ignore="true"] { display: none; }
      </style>
    </head><body>`;
    const postHtml = "</body></html>";
    
    // We can use the innerHTML of contentRef. 
    // Note: React components inside might be complex, but innerHTML captures the DOM state.
    const html = preHtml + element.innerHTML + postHtml;

    const blob = new Blob(['\ufeff', html], {
        type: 'application/msword'
    });
    
    const downloadLink = document.createElement("a");
    document.body.appendChild(downloadLink);
    
    if ((navigator as any).msSaveOrOpenBlob) {
        (navigator as any).msSaveOrOpenBlob(blob, filename);
    } else {
        downloadLink.href = URL.createObjectURL(blob);
        downloadLink.download = filename;
        downloadLink.click();
    }
    
    document.body.removeChild(downloadLink);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch(query);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans">
      {/* Header / Brand */}
      <header className="bg-slate-900 text-white border-b-4 border-somali-blue sticky top-0 z-50 shadow-lg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-somali-blue w-10 h-10 rounded flex items-center justify-center text-white font-serif font-bold text-2xl shadow-inner">
              S
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold tracking-wide">Somalipin Archivist</h1>
              <p className="text-xs text-slate-400 uppercase tracking-widest hidden sm:block">National Biography Engine</p>
            </div>
          </div>
          <button 
            onClick={() => {
              setData(null);
              setQuery('');
              setError(null);
              setLoadingState({status: 'idle'});
              setCopied(false);
              setSelectedImage(null);
              if(fileInputRef.current) fileInputRef.current.value = '';
              setTimeout(() => inputRef.current?.focus(), 100);
            }}
            className="text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            New Search
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        
        {/* Search Section (Centered if idle, condensed if active) */}
        <div className={`transition-all duration-500 ease-in-out mb-10 ${loadingState.status === 'idle' && !data ? 'mt-16 sm:mt-24' : 'mt-0'}`}>
          
          {/* Language Selector */}
          <div className="flex justify-center mb-4 space-x-2">
            {(['Somali', 'English', 'Arabic'] as Language[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                disabled={loadingState.status !== 'idle' && loadingState.status !== 'complete' && loadingState.status !== 'error'}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                  language === lang
                    ? 'bg-somali-blue text-white shadow-md transform scale-105'
                    : 'bg-white text-slate-500 border border-slate-200 hover:border-somali-blue/50 hover:text-somali-blue'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="relative group z-10 max-w-2xl mx-auto">
            <div className="absolute -inset-1 bg-gradient-to-r from-somali-blue to-somali-gold opacity-20 group-hover:opacity-40 blur transition duration-200 rounded-lg"></div>
            <div className="relative bg-white rounded-lg shadow-xl flex flex-col sm:flex-row items-center p-2 border border-slate-100">
              
              {/* Left Icon */}
              <div className="pl-4 text-slate-400 hidden sm:block">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Text Input */}
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Enter a name (${language})...`}
                className="w-full bg-transparent border-0 focus:ring-0 text-lg sm:text-xl text-slate-800 placeholder-slate-400 h-12 sm:h-14 font-serif px-4"
                disabled={['searching', 'thinking', 'writing', 'verifying'].includes(loadingState.status)}
              />

              {/* Image Upload Trigger */}
              <div className="flex items-center gap-2 px-2 border-l border-slate-100">
                <input 
                    type="file" 
                    ref={fileInputRef}
                    accept="image/*"
                    className="hidden" 
                    onChange={handleImageUpload}
                />
                
                {selectedImage ? (
                  <div className="relative group/img">
                    <img src={selectedImage} alt="Selected" className="w-10 h-10 object-cover rounded border border-slate-200" />
                    <button 
                      onClick={removeImage}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs opacity-0 group-hover/img:opacity-100 transition-opacity"
                    >
                      &times;
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-slate-400 hover:text-somali-blue hover:bg-slate-50 rounded-full transition-colors"
                    title="Upload image for identification"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </button>
                )}
              </div>

              <button 
                onClick={() => handleSearch(query)}
                disabled={!query.trim() || ['searching', 'thinking', 'writing', 'verifying'].includes(loadingState.status)}
                className={`mt-2 sm:mt-0 ml-0 sm:ml-2 px-6 py-2.5 rounded-md font-medium text-white transition-all shadow-md w-full sm:w-auto ${
                  !query.trim() 
                    ? 'bg-slate-300 cursor-not-allowed' 
                    : 'bg-somali-blue hover:bg-blue-600 active:bg-blue-700'
                }`}
              >
                Search
              </button>
            </div>
             {/* Hint for image */}
             <div className="text-center mt-2 text-xs text-slate-400">
               {selectedImage ? "Image included for identification." : "Optional: Upload photo for better identity matching."}
             </div>
          </div>

          {/* Example Prompts (Only show when idle) */}
          {loadingState.status === 'idle' && !data && (
            <div className="mt-8 text-center animate-fade-in">
              <p className="text-sm text-slate-500 mb-3 uppercase tracking-wide font-medium">Top Archives</p>
              <div className="flex flex-wrap justify-center gap-2">
                {EXAMPLE_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSearch(prompt)}
                    className="px-4 py-1.5 bg-white border border-slate-200 rounded-full text-sm text-slate-600 hover:border-somali-blue hover:text-somali-blue transition-colors shadow-sm"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded shadow-sm mb-8 animate-fade-in-up">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {['searching', 'thinking', 'writing', 'verifying'].includes(loadingState.status) && (
          <LoadingSpinner status={loadingState.status as any} />
        )}

        {/* Results View */}
        {data && loadingState.status === 'complete' && (
          <div 
            ref={contentRef} 
            className="bg-white rounded-xl shadow-2xl overflow-hidden animate-fade-in-up border border-slate-100"
            dir={language === 'Arabic' ? 'rtl' : 'ltr'}
          >
            
            {/* Archive Header Decoration */}
            <div className="h-2 bg-gradient-to-r from-somali-blue via-somali-gold to-somali-blue"></div>
            
            <div className="p-8 sm:p-12">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-slate-100 pb-4 gap-4">
                <div className="inline-block bg-slate-100 text-slate-600 text-xs font-bold px-3 py-1 rounded tracking-wider uppercase">
                  Archival Record
                </div>
                
                {/* 
                   data-html2canvas-ignore="true" tells html2pdf to NOT include this block 
                   in the generated PDF, keeping the document clean.
                */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap" data-html2canvas-ignore="true">
                   {/* Verify Info Button */}
                   <button
                    onClick={handleVerify}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-200 border bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 hover:border-amber-300"
                    title="Run strict fact verification"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Verify Info</span>
                  </button>

                  {/* Copy Button */}
                  <button
                    onClick={handleCopy}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-200 border ${
                      copied 
                        ? 'bg-green-50 text-green-600 border-green-200' 
                        : 'bg-white text-slate-500 border-slate-200 hover:border-somali-blue hover:text-somali-blue hover:bg-slate-50'
                    }`}
                    title="Copy Profile Markdown"
                  >
                    {copied ? (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  {/* Export PDF Button */}
                  <button
                    onClick={handleExportPDF}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-200 border bg-white text-slate-500 border-slate-200 hover:border-somali-blue hover:text-somali-blue hover:bg-slate-50"
                    title="Export as PDF"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    <span>PDF</span>
                  </button>

                  {/* Export Word Button */}
                  <button
                    onClick={handleExportWord}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-200 border bg-white text-blue-700 border-blue-200 hover:border-blue-500 hover:bg-blue-50"
                    title="Export as Word"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span>DOC</span>
                  </button>

                  <div className="text-slate-400 text-xs font-mono hidden sm:block border-l border-slate-200 pl-3">
                    REF: {Math.random().toString(36).substr(2, 9).toUpperCase()}
                  </div>
                </div>
              </div>

              {/* Markdown Content */}
              <div className={language === 'Arabic' ? 'text-right' : 'text-left'}>
                <MarkdownView content={data.markdown} />
              </div>

              {/* Citations / Sources */}
              <Sources sources={data.groundingSources} />
            </div>

            {/* Footer decoration */}
            <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 text-center">
               <p className="text-xs text-slate-400 font-serif italic">
                 Somalipin Branding – Archivist Work Desk Edition.
               </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;