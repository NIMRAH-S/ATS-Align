import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Sparkles, CheckCircle2, AlertTriangle, ArrowRight, RefreshCw, Copy, Check } from 'lucide-react';
import api from '../api/axios';

export default function AtsScanPage() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Dynamic parser for PDF/TXT
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setIsParsing(true);
    setError(null);
    setScanResult(null);

    try {
      const text = await extractTextFromFile(selectedFile);
      setExtractedText(text);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to read file. Please try pasting the text manually.');
    } finally {
      setIsParsing(false);
    }
  };

  const extractTextFromFile = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (file.type === 'text/plain') {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = () => reject(new Error('Failed to read text file.'));
        reader.readAsText(file);
      } else if (file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const arrayBuffer = e.target?.result as ArrayBuffer;
            
            if (!(window as any).pdfjsLib) {
              await new Promise<void>((res, rej) => {
                const script = document.createElement('script');
                script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js';
                script.onload = () => res();
                script.onerror = () => rej(new Error('Failed to load PDF parser helper from CDN.'));
                document.head.appendChild(script);
              });
            }
            
            const pdfjsLib = (window as any).pdfjsLib;
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
            
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            let text = '';
            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const content = await page.getTextContent();
              const pageText = content.items.map((item: any) => item.str).join(' ');
              text += pageText + '\n';
            }
            resolve(text);
          } catch (err: any) {
            reject(new Error(err.message || 'Failed to parse PDF file.'));
          }
        };
        reader.onerror = () => reject(new Error('Failed to read PDF file.'));
        reader.readAsArrayBuffer(file);
      } else {
        reject(new Error('Unsupported file type. Please upload a PDF or TXT file.'));
      }
    });
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extractedText.trim() || !jobDescription.trim()) {
      setError('Please provide both resume text and a job description.');
      return;
    }

    setIsScanning(true);
    setError(null);

    try {
      const response = await api.post('/ai/ats-score', {
        resumeText: extractedText,
        jobDescription
      });
      setScanResult(response.data);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred during scanning. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  const copyReport = () => {
    if (!scanResult) return;
    const reportText = `
ATS MATCH REPORT
Score: ${scanResult.score}%
Missing Keywords: ${scanResult.missingKeywords?.join(', ') || 'None'}
Feedback: ${scanResult.feedback}
    `.trim();

    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400 stroke-green-400';
    if (score >= 60) return 'text-[#f59e0b] stroke-amber-500';
    return 'text-red-400 stroke-red-500';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full relative z-10">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-2">
          Direct <span className="bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] bg-clip-text text-transparent">ATS Match Scanner</span> ⚡
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Upload any existing resume, paste your target job description, and instantly scan for keyword alignment and optimization tips.
        </p>
      </motion.div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8 p-4 bg-red-950/40 border border-red-500/30 rounded-2xl flex items-center gap-3 text-red-300 text-sm backdrop-blur-md"
        >
          <AlertTriangle className="text-red-400 shrink-0" size={18} />
          <span>{error}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left pane - inputs */}
        <div className="lg:col-span-7 space-y-6">
          {/* Resume Source Panel */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 relative overflow-hidden">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <FileText size={18} className="text-[#3b82f6]" />
              1. Resume Upload or Pasting
            </h3>

            <div className="space-y-4">
              <div className="border border-dashed border-white/20 hover:border-[#3b82f6]/50 rounded-2xl p-6 transition-all bg-white/5 text-center relative group">
                <input
                  type="file"
                  accept=".pdf,.txt"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="flex flex-col items-center justify-center pointer-events-none">
                  <div className="w-12 h-12 rounded-full bg-[#3b82f6]/10 flex items-center justify-center text-[#3b82f6] mb-3 group-hover:scale-110 transition-transform">
                    {isParsing ? (
                      <RefreshCw size={24} className="animate-spin text-[#8b5cf6]" />
                    ) : (
                      <Upload size={24} />
                    )}
                  </div>
                  <p className="text-sm font-bold text-white mb-1">
                    {file ? file.name : 'Upload PDF or TXT resume'}
                  </p>
                  <p className="text-xs text-gray-400">
                    Drag and drop or click to browse
                  </p>
                </div>
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Extracted Resume Text
                </label>
                <textarea
                  value={extractedText}
                  onChange={(e) => setExtractedText(e.target.value)}
                  placeholder="Extracted text from your resume will appear here, or you can paste your resume content directly..."
                  className="w-full h-48 bg-white/5 border border-white/10 rounded-2xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#3b82f6]/50 text-sm font-medium resize-y"
                />
              </div>
            </div>
          </div>

          {/* Job Description Panel */}
          <div className="glass-card p-6 rounded-3xl border border-white/10">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles size={18} className="text-[#8b5cf6]" />
              2. Job Description
            </h3>

            <div className="flex flex-col">
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description you are targetting (responsibilities, requirements, key skills)..."
                className="w-full h-48 bg-white/5 border border-white/10 rounded-2xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#8b5cf6]/50 text-sm font-medium resize-y"
              />
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={handleScan}
                disabled={isScanning || isParsing || !extractedText.trim() || !jobDescription.trim()}
                className="bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_30px_rgba(139,92,246,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                {isScanning ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    <span>Analyzing Alignment...</span>
                  </>
                ) : (
                  <>
                    <span>Scan Resume Match</span>
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right pane - results */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {isScanning ? (
              <motion.div
                key="scanning"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card p-8 rounded-3xl border border-white/10 flex flex-col items-center justify-center text-center h-[500px]"
              >
                <div className="relative w-24 h-24 mb-6">
                  <div className="absolute inset-0 rounded-full border-4 border-[#3b82f6]/20 border-t-[#8b5cf6] animate-spin"></div>
                  <div className="absolute inset-2 bg-gradient-to-tr from-[#3b82f6]/10 to-[#8b5cf6]/10 rounded-full flex items-center justify-center text-white">
                    <Sparkles className="animate-pulse" size={28} />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Analyzing Resume Match</h3>
                <p className="text-gray-400 text-sm max-w-xs mb-4">
                  Evaluating semantic layout, mapping core keywords, and running ATS alignment heuristics...
                </p>
                <div className="w-full max-w-xs bg-white/5 rounded-full h-1.5 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 3, ease: 'easeInOut' }}
                    className="h-full bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6]"
                  />
                </div>
              </motion.div>
            ) : scanResult ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card p-6 rounded-3xl border border-white/10 space-y-6"
              >
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="text-green-400" size={20} />
                    Scan Results
                  </h3>
                  <button
                    onClick={copyReport}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-gray-300 hover:text-white flex items-center gap-1.5 text-xs font-semibold"
                  >
                    {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                    <span>{copied ? 'Copied' : 'Copy Report'}</span>
                  </button>
                </div>

                <div className="flex flex-col items-center py-4">
                  {/* Circular Match Dial */}
                  <div className="relative w-40 h-40">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        className="stroke-white/5 fill-transparent"
                        strokeWidth="8"
                      />
                      <motion.circle
                        cx="50"
                        cy="50"
                        r="40"
                        className={`fill-transparent ${getScoreColor(scanResult.score)}`}
                        strokeWidth="8"
                        strokeDasharray={251.2}
                        initial={{ strokeDashoffset: 251.2 }}
                        animate={{ strokeDashoffset: 251.2 - (251.2 * scanResult.score) / 100 }}
                        transition={{ duration: 1.5, ease: 'easeOut' }}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-extrabold text-white tracking-tight">
                        {scanResult.score}%
                      </span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                        ATS MATCH
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
                      Missing Keywords
                    </h4>
                    {scanResult.missingKeywords && scanResult.missingKeywords.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {scanResult.missingKeywords.map((word: string, idx: number) => (
                          <span 
                            key={idx}
                            className="text-xs px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 font-medium"
                          >
                            + {word}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-green-300 flex items-center gap-1.5 bg-green-950/20 border border-green-500/20 px-3 py-2 rounded-xl">
                        <CheckCircle2 size={14} className="text-green-400" />
                        Excellent overlap! No major missing keywords identified.
                      </p>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
                      ATS Alignment Feedback
                    </h4>
                    <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-sm text-gray-300 leading-relaxed font-medium">
                      {scanResult.feedback}
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      setScanResult(null);
                      setFile(null);
                      setExtractedText('');
                    }}
                    className="w-full py-3 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all rounded-xl text-sm font-bold text-white text-center"
                  >
                    Scan Another Resume
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="glass-card p-8 rounded-3xl border border-white/10 text-center h-[500px] flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 mb-4 shadow-inner">
                  <Sparkles size={28} />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Scanner Ready</h3>
                <p className="text-gray-400 text-sm max-w-xs">
                  Fill in your resume content and job description on the left, then click scan to get your match analysis.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
