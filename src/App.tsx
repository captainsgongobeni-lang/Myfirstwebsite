/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, RefreshCw, Info, Lightbulb } from "lucide-react";

// Initial set of facts
const INITIAL_FACTS = [
  "Bananas are berries, but strawberries aren't!",
  "Honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3000 years old and still edible.",
  "A day on Venus is longer than a year on Venus.",
  "Octopuses have three hearts.",
  "Wombat poop is cube-shaped.",
  "The Eiffel Tower can be 15 cm taller during the summer due to thermal expansion.",
  "A group of flamingos is called a 'flamboyance'.",
  "Scotland has 421 words for 'snow'.",
  "The total weight of all the ants on Earth is roughly equal to the total weight of all the humans on Earth.",
  "A shrimp's heart is in its head."
];

export default function App() {
  const [fact, setFact] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const getRandomInitialFact = () => {
    const randomIndex = Math.floor(Math.random() * INITIAL_FACTS.length);
    return INITIAL_FACTS[randomIndex];
  };

  const fetchNewFact = async () => {
    setIsLoading(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Tell me one short, amazing, and verified fun fact that most people don't know. Keep it under 20 words.",
      });
      
      const newFact = response.text || getRandomInitialFact();
      setFact(newFact);
      setHistory(prev => [newFact, ...prev].slice(0, 5));
    } catch (error) {
      console.error("Error fetching fact:", error);
      const fallback = getRandomInitialFact();
      setFact(fallback);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setFact(getRandomInitialFact());
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans selection:bg-indigo-100">
      <div className="w-full max-w-2xl space-y-8">
        {/* Header */}
        <header className="text-center space-y-2">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-sm font-medium"
          >
            <Sparkles size={14} />
            <span>AI-Powered Curiosities</span>
          </motion.div>
          <h1 className="text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            Factify
          </h1>
          <p className="text-slate-500 text-lg">
            Expand your mind, one quirky truth at a time.
          </p>
        </header>

        {/* Main Fact Card */}
        <motion.div 
          layout
          className="relative group"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-white rounded-2xl shadow-xl border border-slate-100 p-8 sm:p-12 min-h-[240px] flex flex-col items-center justify-center text-center space-y-6">
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-4"
                >
                  <RefreshCw className="animate-spin text-indigo-600" size={40} />
                  <p className="text-slate-400 font-medium animate-pulse">Consulting the archives...</p>
                </motion.div>
              ) : (
                <motion.div
                  key={fact}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ type: "spring", damping: 20, stiffness: 100 }}
                  className="space-y-4"
                >
                  <div className="flex justify-center">
                    <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
                      <Lightbulb size={24} />
                    </div>
                  </div>
                  <p className="text-2xl sm:text-3xl font-medium text-slate-800 leading-tight">
                    {fact}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              id="newFactButton"
              onClick={fetchNewFact}
              disabled={isLoading}
              className="mt-4 group/btn relative inline-flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-xl font-semibold transition-all hover:bg-slate-800 active:scale-95 disabled:opacity-50 disabled:pointer-events-none overflow-hidden"
            >
              <RefreshCw className={`transition-transform duration-500 ${isLoading ? 'animate-spin' : 'group-hover/btn:rotate-180'}`} size={18} />
              <span>Get Another Fact</span>
            </button>
          </div>
        </motion.div>

        {/* History Section */}
        {history.length > 0 && (
          <motion.section 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 text-slate-400 font-semibold text-sm uppercase tracking-wider px-2">
              <Info size={14} />
              <span>Recent Discoveries</span>
            </div>
            <div className="grid gap-3">
              {history.map((h, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/50 border border-slate-200 p-4 rounded-xl text-slate-600 text-sm hover:bg-white transition-colors"
                >
                  {h}
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Footer */}
        <footer className="pt-8 text-center text-slate-400 text-xs">
          <p>© {new Date().getFullYear()} Factify. Powered by Gemini AI.</p>
        </footer>
      </div>
    </div>
  );
}
