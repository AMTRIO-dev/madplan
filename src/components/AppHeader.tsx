/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { HelpCircle, Lock, RotateCcw, Utensils, X } from "lucide-react";

interface AppHeaderProps {
  onReset: () => void;
  pinRequired: boolean;
  onOpenPin: () => void;
}

export default function AppHeader({
  onReset,
  pinRequired,
  onOpenPin,
}: AppHeaderProps) {
  const [showInfo, setShowInfo] = useState(false);

  const handleResetClick = () => {
    if (
      window.confirm(
        "Vil du nulstille madplan, køleskab og indkøbsliste? (Din egen huskeliste bevares.)"
      )
    ) {
      onReset();
    }
  };

  return (
    <header className="bg-white text-slate-900 border-b border-[#e5e5df] sticky top-0 z-40">
      <div className="max-w-lg mx-auto px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#5A5A40] rounded-2xl text-white shadow-xs">
            <Utensils className="h-5 w-5 stroke-[2]" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-serif italic text-[#5A5A40] font-bold leading-tight m-0">
              Mors Madplan
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-[#8a8a8a] font-semibold">
              5683 Haarby • REMA, Netto &amp; SuperBrugsen
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {pinRequired && (
            <button
              type="button"
              onClick={onOpenPin}
              className="p-2 text-[#5A5A40] hover:bg-[#f0f0e8] rounded-full transition-colors cursor-pointer"
              title="Familie-kode"
              aria-label="Familie-kode"
            >
              <Lock className="h-4.5 w-4.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowInfo(!showInfo)}
            className="p-2 text-[#5A5A40] hover:bg-[#f0f0e8] rounded-full transition-colors cursor-pointer"
            title="Om appen"
            aria-label="Om appen"
          >
            <HelpCircle className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={handleResetClick}
            className="px-3 py-1.5 bg-[#fbfbf9] hover:bg-[#f0f0e8] text-[#5A5A40] rounded-full text-xs font-semibold transition-colors flex items-center gap-1 border border-[#d8d8d0] cursor-pointer"
            title="Nulstil ugen"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Nulstil</span>
          </button>
        </div>
      </div>

      {showInfo && (
        <div className="bg-[#fbfbf9] border-t border-[#e5e5df] text-slate-800 text-xs sm:text-sm">
          <div className="max-w-lg mx-auto px-4 py-4 relative space-y-2">
            <button
              type="button"
              onClick={() => setShowInfo(false)}
              className="absolute top-3 right-3 p-1 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
              aria-label="Luk info"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="font-serif italic font-bold text-[#5A5A40] text-sm">
              Sådan bruger du Mors Madplan
            </h3>
            <p className="text-slate-600 leading-relaxed">
              Appen henter ugens aktuelle tilbud fra <strong>REMA 1000</strong>,{" "}
              <strong>Netto</strong> og <strong>SuperBrugsen</strong> i 5683
              Haarby, genkender varer fra et foto af dit køleskab, og laver en
              nem dansk madplan med indkøbsliste samlet i færrest mulige
              butikker.
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
