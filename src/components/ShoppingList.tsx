/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ShoppingListItem } from "../lib/types";
import { ShoppingCart, CheckSquare, Square, CheckSquare2, MapPin, Sparkles, Check } from "lucide-react";

interface ShoppingListProps {
  items: ShoppingListItem[];
  onToggleItem: (id: string) => void;
  onClearChecked: () => void;
  onResetTodoList: () => void;
}

export default function ShoppingList({
  items,
  onToggleItem,
  onClearChecked,
  onResetTodoList
}: ShoppingListProps) {
  
  // Grouping items by store
  const remaItems = items.filter(item => item.store === "rema");
  const nettoItems = items.filter(item => item.store === "netto");
  const brugsenItems = items.filter(item => item.store === "brugsen");
  const otherItems = items.filter(item => !item.store);

  // Stats calculation
  const totalCount = items.length;
  const completedCount = items.filter(item => item.checked).length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  
  const totalEstimatedCost = items.reduce((sum, item) => sum + (item.estimatedPrice || 0), 0);

  const renderGroup = (groupTitle: string, groupItems: ShoppingListItem[], brandColorClass: string) => {
    if (groupItems.length === 0) return null;

    return (
      <div className="bg-white rounded-3xl border border-[#ecece6] shadow-2xs overflow-hidden">
        {/* Market header */}
        <div className={`px-5 py-4 font-serif font-bold italic text-base flex items-center justify-between border-b border-[#ecece6] ${brandColorClass}`}>
          <span className="flex items-center gap-2">
            <MapPin className="h-5 w-5 shrink-0" />
            {groupTitle}
          </span>
          <span className="text-xs font-semibold normal-case bg-white px-2.5 py-1 rounded-lg border border-[#ecece6] text-slate-700 shrink-0">
            {groupItems.length} {groupItems.length === 1 ? "vare" : "varer"}
          </span>
        </div>

        {/* Checked rows */}
        <div className="divide-y divide-[#ecece6]">
          {groupItems.map(item => (
            <button
              key={item.id}
              onClick={() => onToggleItem(item.id)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#fbfbf9] transition-colors text-left cursor-pointer transition-all duration-150"
            >
              <div className="flex items-center gap-3.5 pr-2 select-none">
                {/* Checkbox representation */}
                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                  item.checked
                    ? "bg-[#5A5A40] border-[#5A5A40] text-white"
                    : "border-[#d8d8d0] bg-white"
                }`}>
                  {item.checked && <Check className="h-4.5 w-4.5 stroke-[3]" />}
                </div>

                <span className={`text-[15px] sm:text-base font-semibold ${
                  item.checked
                    ? "line-through text-slate-450 text-slate-400 font-medium"
                    : "text-slate-800"
                }`}>
                  {item.name}
                </span>
              </div>

              {/* Price badge info */}
              {item.estimatedPrice && (
                <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border shrink-0 ${
                  item.checked 
                    ? "bg-slate-50 text-slate-400 border-[#ecece6]"
                    : "bg-[#FF6321]/5 text-[#FF6321] border-[#FF6321]/20 font-extrabold"
                }`}>
                  {item.estimatedPrice} kr
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Intro card with summary of grocery metrics */}
      <div className="bg-white rounded-3xl p-6 border border-[#ecece6] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
        <div className="space-y-1.5">
          <h2 className="text-xl font-serif italic text-[#5A5A40] flex items-center gap-2 font-bold">
            <ShoppingCart className="h-6 w-6 text-[#FF6321]" />
            Ugens Indkøbsliste 🛒
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed max-w-sm">
            Varerne er sorteret efter butik, så du sparer tid og penge ved kun at købe tilbudene de rigtige steder!
          </p>
        </div>

        {totalCount > 0 && (
          <div className="bg-[#fbfbf9] border border-[#ecece6] rounded-2xl p-3 shadow-xs shrink-0 self-stretch sm:self-auto text-center flex flex-col items-center justify-center min-w-[124px]">
            <span className="text-[9px] font-extrabold uppercase text-slate-400 tracking-wider">Estimeret pris</span>
            <span className="text-lg font-extrabold text-[#5A5A40]">~{totalEstimatedCost} kr.</span>
          </div>
        )}
      </div>

      {/* Check Progress Tracker bar */}
      {totalCount > 0 && (
        <div className="bg-[#fbfbf9] rounded-3xl p-5 space-y-2.5 border border-[#ecece6]">
          <div className="flex justify-between items-center text-xs sm:text-sm">
            <span className="font-bold text-slate-700">
              Købt: <strong className="text-slate-900">{completedCount}</strong> af <strong className="text-slate-900">{totalCount}</strong> varer
            </span>
            <span className="font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg text-xs border border-emerald-100">
              {progressPercent}% Færdig
            </span>
          </div>
          <div className="w-full bg-[#e5e5df] rounded-full h-3 overflow-hidden border border-[#ecece6]">
            <div
              className="bg-emerald-600 h-full rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-1 font-semibold">
            {completedCount > 0 && (
              <button
                onClick={onClearChecked}
                className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
              >
                Fjern markerede
              </button>
            )}
            <span className="text-slate-300">•</span>
            <button
              onClick={onResetTodoList}
              className="text-xs text-[#FF6321] hover:underline cursor-pointer"
            >
              Nulstil liste
            </button>
          </div>
        </div>
      )}

      {/* Render Lists grouped by store */}
      {totalCount === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#ecece6] p-8 space-y-3 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-[#fbfbf9] flex items-center justify-center text-[#5A5A40] mx-auto">
            <ShoppingCart className="h-8 w-8 stroke-[1.5]" />
          </div>
          <div>
            <h3 className="font-serif italic font-bold text-xl text-[#5A5A40] leading-snug">Indkøbslisten er tom</h3>
            <p className="text-slate-500 text-xs sm:text-sm max-w-sm mx-auto mt-2 leading-relaxed">
              Din mor har ikke genereret en madplan endnu. Gå til <strong>Ugens Plan</strong> for at oprette en madplan, hvorefter din indkøbsseddel bliver klar automatisk!
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {renderGroup("REMA 1000", remaItems, "bg-blue-50 text-blue-900 border-b border-blue-105")}
          {renderGroup("Netto", nettoItems, "bg-amber-50 text-amber-950 border-b border-amber-105")}
          {renderGroup("Brugsen", brugsenItems, "bg-red-50 text-red-950 border-b border-red-105")}
          {renderGroup("Andre Råvarer", otherItems, "bg-slate-50 text-slate-950 border-b border-slate-105")}
        </div>
      )}
    </div>
  );
}
