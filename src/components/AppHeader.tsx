/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Utensils, RotateCcw, HelpCircle, X } from "lucide-react";

interface AppHeaderProps {
  onReset: () => void;
}

export default function AppHeader({ onReset }: AppHeaderProps) {
  const [showInfo, setShowInfo] = useState(false);

  const handleResetClick = () => {
    if (window.confirm("Vil du nulstille appen til standard test-data?")) {
      onReset();
    }
  };

  return (
    <header className="bg-white text-slate-900 border-b border-[#e5e5df] sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 py-4 sm:py-6 flex items-center justify-between">
        {/* Logo & Headline */}
        <div className="flex items-center gap-3">
          <div className="p-2 sm:p-2.5 bg-[#5A5A40] rounded-2xl text-white shadow-sm transition-transform duration-200 hover:scale-105">
            <Utensils className="h-5 w-5 sm:h-6 sm:w-6 stroke-[2]" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif italic text-[#5A5A40] font-bold leading-tight m-0">
              Mors Madplan
            </h1>
            <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#8a8a8a] mt-0.5 font-medium">
              Planlæg ugen med kærlighed og fornuft
            </p>
          </div>
        </div>

        {/* Header Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowInfo(!showInfo)}
            className="p-2 text-[#5A5A40] hover:bg-[#f0f0e8] rounded-full transition-colors flex items-center justify-center cursor-pointer"
            title="Om appen"
            aria-label="Om appen"
          >
            <HelpCircle className="h-5 w-5" />
          </button>
          
          <button
            onClick={handleResetClick}
            className="px-3 py-1.5 bg-[#fbfbf9] hover:bg-[#f0f0e8] text-[#5A5A40] rounded-full text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 border border-[#d8d8d0]"
            title="Nulstil Demo-data"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Nulstil</span>
          </button>
        </div>
      </div>

      {/* Info Modal / Box */}
      {showInfo && (
        <div className="bg-[#fbfbf9] border-b border-[#e5e5df] text-[#1a1a1a] text-xs sm:text-sm transition-all duration-300">
          <div className="max-w-4xl mx-auto px-4 py-4 relative">
            <button
              onClick={() => setShowInfo(false)}
              className="absolute top-3 right-3 p-1 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="font-serif italic font-bold text-[#5A5A40] text-sm mb-1 sm:text-base flex items-center gap-1.5">
              💡 Velkommen til Mors Madplan!
            </h3>
            <p className="text-slate-650 leading-relaxed max-w-2xl mb-2">
              Dette er en fuldt interaktiv prototype designet specielt til mor. Den hjælper med at sammensætte lynbyg-madplaner ved at matche ugens gode tilbud fra <strong>REMA 1000</strong>, <strong>Netto</strong> og <strong>Brugsen</strong> med de råvarer, hun allerede har stående i køleskabet (sit Pantry).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-550">
              <div className="flex items-start gap-1">
                <span>✓</span>
                <span>Regel-baseret sortering prioriterer de mest økonomiske retter.</span>
              </div>
              <div className="flex items-start gap-1">
                <span>✓</span>
                <span>Shoppinglisten sorterer automatisk indkøb efter butikskæde.</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
