/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { MealPlanDay } from "../lib/types";
import { Calendar, Clock, RefreshCw, Sparkles, CheckCircle2, Bookmark, Check } from "lucide-react";

interface MealPlanCardProps {
  mealPlan: MealPlanDay[];
  onGenerate: () => void;
  isGenerating: boolean;
}

export default function MealPlanCard({
  mealPlan,
  onGenerate,
  isGenerating
}: MealPlanCardProps) {
  
  // Calculate aggregate stats of this meal plan
  const totalEstimatedPrice = mealPlan.reduce((sum, item) => sum + item.recipe.estimatedPrice, 0);
  const totalUniqueOffersUsed = Array.from(
    new Set(mealPlan.flatMap(day => day.usedOffers.map(off => off.id)))
  ).length;
  const totalPantryMatches = mealPlan.reduce((sum, day) => sum + day.usedPantryItems.length, 0);

  return (
    <div className="space-y-6">
      {/* Intro & Summary Section */}
      <div className="bg-[#5A5A40] text-white rounded-3xl p-6 shadow-sm border border-[#5A5A40] space-y-4">
        <div>
          <span className="bg-[#FF6321] text-white font-extrabold text-[9px] sm:text-[10px] px-3 py-1.5 rounded-full uppercase tracking-widest">
            Ugens Madplan 🍽️
          </span>
          <h2 className="text-2xl sm:text-3.5xl font-serif italic text-white mt-3 mb-1.5">
            Mors Personlige Madplan
          </h2>
          <p className="text-xs sm:text-sm text-[#f5f5f0] leading-relaxed">
            Her er din ugentlige plan, optimeret til at bruge dine råvarer derhjemme og ugens stærkeste tilbud!
          </p>
        </div>

        {/* Quick Insights Cards */}
        {mealPlan.length > 0 && (
          <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-white/20">
            <div className="bg-white/10 border border-white/10 rounded-2xl p-2.5 text-center">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-[#e5e5df]">Totalpris</span>
              <span className="text-sm sm:text-base font-extrabold text-[#fff] transition-all">~{totalEstimatedPrice} kr.</span>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-2xl p-2.5 text-center">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-[#e5e5df]">Tilbud spar</span>
              <span className="text-sm sm:text-base font-extrabold text-[#fff]">{totalUniqueOffersUsed} stk</span>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-2xl p-2.5 text-center">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-[#e5e5df]">Pantry match</span>
              <span className="text-sm sm:text-base font-extrabold text-[#fff]">+{totalPantryMatches}</span>
            </div>
          </div>
        )}

        {/* Action Button */}
        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className={`w-full py-3.5 px-6 bg-[#FF6321] hover:bg-[#e05210] disabled:bg-[#d8d8d0]/40 text-white font-bold rounded-full transition-all shadow-sm active:scale-[0.98] flex items-center justify-center gap-2 text-base cursor-pointer ${
            isGenerating ? "animate-pulse cursor-not-allowed" : ""
          }`}
        >
          <RefreshCw className={`h-5 w-5 stroke-[2] ${isGenerating ? "animate-spin" : ""}`} />
          <span className="font-sans font-bold tracking-wide">{isGenerating ? "Planlægger maden..." : "Lav ny madplan ★"}</span>
        </button>
      </div>

      {/* Main MealPlan Calendar list */}
      {mealPlan.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#ecece6] p-8 space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-[#f5f5f0] flex items-center justify-center text-[#5A5A40] mx-auto">
            <Calendar className="h-8 w-8 stroke-[1.5]" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif italic font-bold text-xl text-[#5A5A40]">Ingen madplan lagt endnu</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto">
              Tryk på den store knap ovenfor, så udregner vi lynhurtigt en ugeplan til dig, baseret på dine ingredienser.
            </p>
          </div>
          <button
            onClick={onGenerate}
            className="px-6 py-3 bg-[#5A5A40] hover:bg-[#4a4a34] text-white font-bold text-sm rounded-full transition-colors cursor-pointer"
          >
            Beregn Madplan
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {mealPlan.map((dayPlan) => {
            const hasOffers = dayPlan.usedOffers.length > 0;
            const hasPantry = dayPlan.usedPantryItems.length > 0;

            return (
              <div
                key={dayPlan.day}
                className="bg-white rounded-3xl border border-[#ecece6] p-5 sm:p-6 shadow-[0_4px_12px_rgba(0,0,0,0.01)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.04)] hover:border-[#d8d8d0] transition-all duration-300 space-y-4"
              >
                {/* Day Header */}
                <div className="flex items-center justify-between border-b border-[#e5e5df]/50 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#5A5A40]/10 text-[#5A5A40] text-xs sm:text-sm font-extrabold px-3.5 py-1.5 rounded-xl uppercase tracking-widest">
                      {dayPlan.day}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">Ugens Ret</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#FF6321] font-bold bg-[#FF6321]/10 px-3 py-1.5 rounded-xl border border-[#FF6321]/10">
                    <span>{dayPlan.recipe.estimatedPrice} kr</span>
                  </div>
                </div>

                {/* Recipe Core Info */}
                <div className="space-y-1.5">
                  <h3 className="text-lg sm:text-xl font-serif font-bold text-[#1a1a1a] flex items-center gap-2 leading-snug">
                    <Bookmark className="h-5 w-5 text-[#FF6321] fill-[#FF6321] shrink-0" />
                    {dayPlan.recipe.title}
                  </h3>
                  <p className="text-sm text-slate-605 leading-relaxed">
                    {dayPlan.recipe.description}
                  </p>
                  
                  {/* Preparation details */}
                  <div className="flex items-center gap-3 pt-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {dayPlan.recipe.timeMinutes} MIN
                    </span>
                    <span>•</span>
                    <span className={`px-2 py-0.5 rounded-md font-bold text-[9px] tracking-wider uppercase ${
                      dayPlan.recipe.difficulty === "nem" ? "text-emerald-700 bg-emerald-50" : "text-amber-700 bg-amber-50"
                    }`}>
                      {dayPlan.recipe.difficulty}
                    </span>
                  </div>
                </div>

                {/* Badges and Integrations */}
                <div className="space-y-3.5 pt-3.5 border-t border-[#e5e5df]/55">
                  {/* Pantry matches */}
                  {hasPantry && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-[10px] font-bold uppercase text-emerald-700 tracking-wider flex items-center gap-1 mr-1 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
                        <Check className="h-3 w-3 stroke-[3]" />
                        Pantry Match:
                      </span>
                      {dayPlan.usedPantryItems.map(item => (
                        <span key={item.id} className="text-[11px] font-bold text-slate-700 bg-slate-50 rounded-lg px-2.5 py-1 border border-[#ecece6]">
                          {item.name}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Active offers used */}
                  {hasOffers && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase text-[#FF6321] tracking-wider inline-block bg-[#FF6321]/5 px-2 py-1 rounded-lg border border-[#FF6321]/15 w-max mb-1">
                        Tilbud sparet:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {dayPlan.usedOffers.map(offer => (
                          <div
                            key={offer.id}
                            className="inline-flex items-center gap-1.5 bg-[#fbfbf9] text-slate-800 text-[11px] font-bold px-2.5 py-1 rounded-xl border border-[#ecece6] shadow-2xs"
                          >
                            <span className="text-[#FF6321]">🛍️ {offer.title}</span>
                            <span className="text-slate-300 font-bold">•</span>
                            <span className="text-[#5A5A40] font-extrabold">{offer.price} kr</span>
                            <span className="text-[9px] text-slate-500 bg-[#f5f5f0] px-1.5 py-0.5 rounded-md border border-[#ecece6] font-bold">
                              {offer.storeName}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Complete List of ingredients */}
                  <div className="pt-1 text-xs font-sans">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#8a8a8a] block mb-1.5">Råvarer til retten:</span>
                    <div className="flex flex-wrap gap-1">
                      {dayPlan.recipe.ingredients.map((ing) => {
                        const inPantry = dayPlan.usedPantryItems.some(item => 
                          ing.toLowerCase().includes(item.name.toLowerCase()) ||
                          item.name.toLowerCase().includes(ing.toLowerCase())
                        );
                        return (
                          <span
                            key={ing}
                            className={`px-2.5 py-1 text-[11px] rounded-lg font-medium border ${
                              inPantry
                                ? "bg-emerald-55 text-emerald-950 bg-emerald-50 border-emerald-150 font-bold"
                                : "bg-white text-slate-600 border-[#ecece6]"
                            }`}
                          >
                            {ing}
                            {inPantry && " (Haves ✔)"}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
