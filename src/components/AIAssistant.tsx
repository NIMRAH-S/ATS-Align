import React, { useState } from 'react';
import { Sparkles, Loader2, X, RefreshCw, Check } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

export default function AIAssistant({ sectionName, currentText, onApply }: any) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  // According to AI Studio setup guidelines, we call Gemini directly from frontend
  const handleImprove = async () => {
    if (!currentText || currentText.trim().length < 5) {
      toast.error('Please enter more text before using AI to improve it.');
      return;
    }

    setLoading(true);
    setIsOpen(true);
    setSuggestion('');
    try {
      // In Vite, environment variables with VITE_ are exposed to the client.
      // Or in the AI studio, process.env.GEMINI_API_KEY is replaced.
      const apiKey = typeof process !== 'undefined' && process.env && process.env.GEMINI_API_KEY 
        ? process.env.GEMINI_API_KEY 
        : import.meta.env.VITE_GEMINI_API_KEY;

      if (!apiKey) {
        throw new Error('Gemini API key is not configured.');
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are a professional resume coach. Improve the following text for the "${sectionName}" section of a resume to be more impactful, ATS-friendly, and professional. Only return the improved text, without formatting or conversational filler.\n\nOriginal text:\n${currentText}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt
      });

      const improvedText = response.text?.trim() || '';
      setSuggestion(improvedText);

      // Save history to backend
      try {
        await api.post('/ai/history', {
          section: sectionName,
          originalText: currentText,
          suggestedText: improvedText
        });
      } catch (err) {
        console.warn('Failed to save AI history, but generation succeeded', err);
      }
      
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to generate suggestion');
      setIsOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.div
            key="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              onClick={handleImprove}
              className="flex items-center gap-2 text-sm text-[#f59e0b] hover:text-[#fbbf24] transition-all font-bold px-4 py-2 rounded-xl bg-[#f59e0b]/10 border border-[#f59e0b]/20 hover:border-[#f59e0b]/40 hover:shadow-[0_0_15px_rgba(245,158,11,0.2)] ml-auto"
            >
              <Sparkles size={16} className="animate-pulse" /> 
              <span className="text-glow">Improve with AI</span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="panel"
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            className="overflow-hidden"
          >
            <div className="glass-card border border-[#f59e0b]/30 bg-gradient-to-br from-[#1e293b]/80 to-[#f59e0b]/5 p-5 rounded-2xl relative shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
              {/* Decorative AI background element */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#f59e0b]/10 blur-[40px] rounded-full pointer-events-none" />

              <div className="flex justify-between items-center mb-4 relative z-10">
                <h4 className="font-bold text-[#f59e0b] flex items-center gap-2 text-glow">
                  <Sparkles size={16} /> 
                  AI Suggestion
                </h4>
                <button 
                  type="button" 
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {loading ? (
                <div className="flex flex-col items-center gap-3 py-8 justify-center relative z-10">
                  <Loader2 className="animate-spin text-[#f59e0b]" size={28} />
                  <span className="text-gray-300 font-medium text-sm animate-pulse">Analyzing & generating professional improvements...</span>
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="relative z-10"
                >
                  <textarea
                    className="w-full h-32 p-4 border border-white/10 rounded-xl bg-black/40 text-gray-200 text-sm focus:outline-none focus:border-[#f59e0b]/50 focus:bg-black/60 transition-all resize-none shadow-inner"
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                  />
                  <div className="flex flex-wrap justify-end gap-3 mt-4">
                    <button
                      type="button"
                      onClick={() => handleImprove()} // Retry
                      className="px-4 py-2 text-sm font-bold text-gray-300 hover:text-white border border-white/10 rounded-xl bg-white/5 hover:bg-white/10 transition-all flex items-center gap-2"
                    >
                      <RefreshCw size={14} /> Regenerate
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onApply(suggestion);
                        setIsOpen(false);
                        toast.success('Applied AI suggestion!');
                      }}
                      className="px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-[#f59e0b] to-[#d97706] shadow-[0_0_15px_rgba(245,158,11,0.3)] hover:shadow-[0_0_25px_rgba(245,158,11,0.5)] rounded-xl transition-all active:scale-95 flex items-center gap-2"
                    >
                      <Check size={14} /> Apply
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
