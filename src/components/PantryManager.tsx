/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { PantryItem } from "../lib/types";
import { Plus, Trash2, Refrigerator, Info } from "lucide-react";

interface PantryManagerProps {
  pantryItems: PantryItem[];
  onAdd: (name: string) => void;
  onDelete: (id: string) => void;
  onReset: () => void;
}

export default function PantryManager({
  pantryItems,
  onAdd,
  onDelete,
  onReset
}: PantryManagerProps) {
  const [inputValue, setInputValue] = useState("");
  const [errorText, setErrorText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanValue = inputValue.trim();
    
    if (!cleanValue) {
      setErrorText("Skriv venligst navnet på en ingrediens først.");
      return;
    }

    if (cleanValue.length < 2) {
      setErrorText("Ingrediensens navn skal være mindst 2 tegn.");
      return;
    }

    // Check if duplicate
    const isDuplicate = pantryItems.some(
      (item) => item.name.toLowerCase() === cleanValue.toLowerCase()
    );
    if (isDuplicate) {
      setErrorText(`"${cleanValue}" findes allerede på din liste.`);
      return;
    }

    onAdd(cleanValue);
    setInputValue("");
    setErrorText("");
  };

  return (
    <div className="space-y-6">
      {/* Intro section */}
      <div className="bg-white rounded-3xl p-6 border border-[#ecece6] shadow-sm flex items-start gap-4">
        <div className="p-2.5 bg-[#5A5A40]/10 rounded-2xl text-[#5A5A40] shrink-0">
          <Refrigerator className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-serif italic text-[#5A5A40] mb-1 font-bold">
            Mit Pantry 🧊
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Hvad har du allerede stående derhjemme i køleskabet, fryseren eller i kolonialskabet? Skriv det her. Så foreslår programmet retter, der bruger disse råvarer først, så du undgår madspild!
          </p>
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <label htmlFor="pantry-item-input" className="text-xs font-bold uppercase tracking-widest text-[#5A5A40] block">
            Tilføj råvare
          </label>
          <div className="flex gap-2">
            <input
              id="pantry-item-input"
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (errorText) setErrorText("");
              }}
              placeholder="F.eks. smør, mælk, gulerødder..."
              className="flex-1 bg-white border-2 border-[#d8d8d0] rounded-full px-5 py-3 h-12 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5A5A40] font-medium shadow-2xs"
              maxLength={40}
            />
            <button
              type="submit"
              className="px-6 h-12 bg-[#5A5A40] hover:bg-[#4a4a34] text-white font-bold rounded-full transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1 shrink-0 cursor-pointer"
              style={{ minWidth: "100px" }}
            >
              <Plus className="h-5 w-5 stroke-[2.2]" />
              <span>Tilføj</span>
            </button>
          </div>
        </div>
        
        {/* Error Messaging */}
        {errorText && (
          <p className="text-sm text-red-650 font-bold bg-red-50 border border-red-200 rounded-2xl px-4 py-2 flex items-center gap-1.5 animate-fadeIn">
            ⚠️ {errorText}
          </p>
        )}
      </form>

      {/* List Container */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#5A5A40]">
            Dine Varer ({pantryItems.length})
          </h3>
          {pantryItems.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm("Vil du slette alle varer fra dit pantry og starte forfra?")) {
                  onReset();
                }
              }}
              className="text-xs text-[#FF6321] font-bold hover:underline py-1 px-2 cursor-pointer"
            >
              Ryd alle varer
            </button>
          )}
        </div>

        {pantryItems.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-[#ecece6] shadow-sm flex flex-col items-center justify-center p-6 space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#fbfbf9] flex items-center justify-center text-[#5A5A40]">
              <Refrigerator className="h-6 w-6 stroke-[1.5]" />
            </div>
            <p className="text-[#5A5A40] font-serif italic text-base font-bold">Ingen ingredienser indtastet endnu.</p>
            <p className="text-slate-400 text-xs max-w-xs">
              Skriv hvad du har liggende derhjemme ovenfor, så vi kan planlægge maden efter det.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#ecece6] shadow-2xs divide-y divide-[#ecece6] overflow-hidden">
            {pantryItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between px-5 py-3.5 bg-white hover:bg-[#fbfbf9] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FF6321] shrink-0" />
                  <span className="text-base font-semibold text-slate-800 uppercase-first">
                    {item.name}
                  </span>
                </div>
                
                <button
                  onClick={() => onDelete(item.id)}
                  className="p-2 text-slate-400 hover:text-[#FF6321] rounded-full hover:bg-red-50 transition-colors flex items-center justify-center cursor-pointer"
                  title={`Slet ${item.name}`}
                  aria-label={`Slet ${item.name}`}
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Helpful Hint */}
      <div className="p-5 bg-[#fbfbf9] rounded-3xl border border-[#ecece6] text-slate-600 text-xs space-y-2">
        <h4 className="font-serif italic text-[#5A5A40] flex items-center gap-1.5 text-sm font-bold">
          <Info className="h-4 w-4 text-[#5A5A40]" />
          Tip til mor:
        </h4>
        <p className="leading-relaxed">
          Når du tilføjer basisting som f.eks. <strong>æg</strong>, <strong>mælk</strong> eller <strong>pasta</strong>, gemmer systemet det til næste gang, så du ikke behøver at indtaste dem igen og igen.
        </p>
      </div>
    </div>
  );
}
