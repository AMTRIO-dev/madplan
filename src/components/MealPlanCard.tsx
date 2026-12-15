/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import type {
  MealPlanData,
  MealPlanPreferences,
  StoreId,
} from "../lib/types";
import {
  Bookmark,
  Calendar,
  Check,
  ChefHat,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  RefreshCw,
  Repeat,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
} from "lucide-react";

interface MealPlanCardProps {
  mealPlan: MealPlanData | null;
  preferences: MealPlanPreferences;
  onChangePreferences: (prefs: MealPlanPreferences) => void;
  onGenerate: () => void;
  onSwapDay: (dayName: string) => void;
  isGenerating: boolean;
  swappingDay: string | null;
  errorMessage?: string;
  onGoToShopping: () => void;
}

const STORE_LABELS: Record<StoreId, string> = {
  rema: "REMA 1000",
  netto: "Netto",
  superbrugsen: "SuperBrugsen",
};

export default function MealPlanCard({
  mealPlan,
  preferences,
  onChangePreferences,
  onGenerate,
  onSwapDay,
  isGenerating,
  swappingDay,
  errorMessage,
  onGoToShopping,
}: MealPlanCardProps) {
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});
  const [showOptions, setShowOptions] = useState(false);

  const toggleDay = (day: string) => {
    setExpandedDays((prev) => ({ ...prev, [day]: !prev[day] }));
  };

  const days = mealPlan?.days || [];
  const totalFridgeUsed = days.reduce(
    (sum, d) => sum + d.usedFridgeItems.length,
    0
  );
  const totalUniqueOffers = Array.from(
    new Set(days.flatMap((d) => d.usedOffers.map((o) => o.id)))
  ).length;

  return (
    <div className="space-y-6">
      {/* Hero & Generator Card */}
      <div className="bg-[#5A5A40] text-white rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-[#FF6321] text-white font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-widest">
              <Sparkles className="h-3 w-3" />
              Ugens Madplan
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif italic text-white mt-2.5 font-bold">
              Mors Personlige Madplan
            </h2>
            <p className="text-xs sm:text-sm text-[#f0f0e8] leading-relaxed mt-1">
              Klassisk dansk hverdagsmad til{" "}
              <strong>{preferences.servings} pers.</strong>, sammensat af ugens
              Haarby-tilbud og dit køleskab.
            </p>
          </div>
        </div>

        {/* Collapsible preferences */}
        <div className="bg-white/10 rounded-2xl border border-white/15 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowOptions((v) => !v)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-[#f5f5f0] hover:bg-white/5 cursor-pointer"
          >
            <span>
              Indstillinger: {preferences.daysCount} dage •{" "}
              {preferences.servings} pers. •{" "}
              {preferences.includeLeftovers ? "Gerne rester" : "Ingen rester"}
            </span>
            {showOptions ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showOptions && (
            <div className="px-4 pb-4 pt-2 border-t border-white/15 space-y-3 text-xs">
              {/* Days count */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#f5f5f0]">Antal dage</span>
                <div className="flex gap-1.5">
                  {[4, 5, 6, 7].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() =>
                        onChangePreferences({ ...preferences, daysCount: d })
                      }
                      className={`w-9 h-8 rounded-xl font-bold transition-colors cursor-pointer ${
                        preferences.daysCount === d
                          ? "bg-[#FF6321] text-white"
                          : "bg-white/15 text-white hover:bg-white/25"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Servings */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#f5f5f0]">
                  Antal personer
                </span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() =>
                        onChangePreferences({ ...preferences, servings: s })
                      }
                      className={`w-9 h-8 rounded-xl font-bold transition-colors cursor-pointer ${
                        preferences.servings === s
                          ? "bg-[#FF6321] text-white"
                          : "bg-white/15 text-white hover:bg-white/25"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Leftovers toggle */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#f5f5f0]">
                  Planlæg gerne 1–2 rester-dage
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChangePreferences({
                      ...preferences,
                      includeLeftovers: !preferences.includeLeftovers,
                    })
                  }
                  className={`px-3 py-1.5 rounded-full font-bold transition-colors cursor-pointer ${
                    preferences.includeLeftovers
                      ? "bg-emerald-500 text-white"
                      : "bg-white/15 text-white/80"
                  }`}
                >
                  {preferences.includeLeftovers ? "Ja tak ✓" : "Nej"}
                </button>
              </div>

              {/* Optional note */}
              <div className="space-y-1">
                <label className="font-semibold text-[#f5f5f0] block">
                  Særligt ønske denne uge (valgfrit)
                </label>
                <input
                  type="text"
                  value={preferences.note || ""}
                  onChange={(e) =>
                    onChangePreferences({
                      ...preferences,
                      note: e.target.value,
                    })
                  }
                  placeholder="F.eks. gerne fisk tirsdag, ingen svinekød..."
                  className="w-full bg-white text-slate-900 placeholder:text-slate-400 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none"
                  maxLength={100}
                />
              </div>
            </div>
          )}
        </div>

        {/* Summary stats when plan exists */}
        {mealPlan && days.length > 0 && (
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="bg-white/10 border border-white/10 rounded-2xl p-2.5 text-center">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-[#e5e5df]">
                Est. indkøb
              </span>
              <span className="text-sm sm:text-base font-extrabold text-white">
                ~{mealPlan.totalEstimatedCost} kr.
              </span>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-2xl p-2.5 text-center">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-[#e5e5df]">
                Tilbud brugt
              </span>
              <span className="text-sm sm:text-base font-extrabold text-white">
                {totalUniqueOffers} stk
              </span>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-2xl p-2.5 text-center">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-[#e5e5df]">
                Fra køleskab
              </span>
              <span className="text-sm sm:text-base font-extrabold text-white">
                {totalFridgeUsed} varer
              </span>
            </div>
          </div>
        )}

        {/* Generate CTA */}
        <button
          type="button"
          onClick={onGenerate}
          disabled={isGenerating}
          className="w-full py-3.5 px-6 bg-[#FF6321] hover:bg-[#e05210] disabled:opacity-65 text-white font-bold rounded-full transition-all shadow-sm active:scale-[0.98] flex items-center justify-center gap-2 text-base cursor-pointer"
        >
          {isGenerating ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Sparkles className="h-5 w-5" />
          )}
          <span>
            {isGenerating
              ? "AI planlægger ugens mad..."
              : mealPlan
              ? "Lav ny AI-madplan"
              : "Lav ugens AI-madplan"}
          </span>
        </button>

        {errorMessage && (
          <div className="bg-amber-500/20 border border-amber-200/40 text-white text-xs rounded-2xl px-4 py-2.5 leading-relaxed">
            {errorMessage}
          </div>
        )}
      </div>

      {/* Store strategy note */}
      {mealPlan && mealPlan.storeStrategyNote && (
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#ecece6] shadow-sm flex items-start gap-3.5">
          <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100 shrink-0">
            <Store className="h-5 w-5" />
          </div>
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#5A5A40]">
                Smart butiksvalg:
              </span>
              {mealPlan.chosenStores.map((s) => (
                <span
                  key={s}
                  className="text-[11px] font-bold bg-[#f5f5f0] text-[#5A5A40] px-2.5 py-0.5 rounded-full border border-[#e5e5df]"
                >
                  {STORE_LABELS[s]}
                </span>
              ))}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {mealPlan.storeStrategyNote}
            </p>
            <button
              type="button"
              onClick={onGoToShopping}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6321] hover:underline pt-0.5 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Se den færdige indkøbsliste →</span>
            </button>
          </div>
        </div>
      )}

      {/* Days list */}
      {days.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-3xl border border-[#ecece6] p-8 space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-[#f5f5f0] flex items-center justify-center text-[#5A5A40] mx-auto">
            <Calendar className="h-8 w-8 stroke-[1.5]" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif italic font-bold text-xl text-[#5A5A40]">
              Ingen madplan lagt endnu
            </h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
              Tryk på knappen ovenfor, så sammensætter AI&apos;en en hyggelig
              dansk ugeplan ud fra ugens tilbud i Haarby og det, du har i
              køleskabet.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {days.map((dayPlan) => {
            const isExpanded = Boolean(expandedDays[dayPlan.day]);
            const isSwappingThis = swappingDay === dayPlan.day;
            const isLeftover = Boolean(dayPlan.recipe.isLeftoverDay);

            return (
              <div
                key={dayPlan.day}
                className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-sm transition-all space-y-3.5 ${
                  isLeftover
                    ? "border-emerald-200 bg-emerald-50/20"
                    : "border-[#ecece6]"
                }`}
              >
                {/* Day Header */}
                <div className="flex items-center justify-between gap-2 border-b border-[#ecece6] pb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-[#5A5A40]/10 text-[#5A5A40] text-xs font-extrabold px-3 py-1 rounded-xl uppercase tracking-widest">
                      {dayPlan.day}
                    </span>
                    {isLeftover && (
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-xl">
                        <Repeat className="h-3 w-3" />
                        Rester-dag
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#FF6321] font-bold bg-[#FF6321]/10 px-2.5 py-1 rounded-xl">
                      {isLeftover
                        ? "0 kr."
                        : `~${dayPlan.recipe.estimatedPrice} kr.`}
                    </span>
                    <button
                      type="button"
                      disabled={Boolean(swappingDay) || isGenerating}
                      onClick={() => onSwapDay(dayPlan.day)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-[#fbfbf9] hover:bg-[#f0f0e8] text-[#5A5A40] border border-[#d8d8d0] transition-colors disabled:opacity-50 cursor-pointer"
                      title={`Udskift ${dayPlan.day}`}
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${
                          isSwappingThis ? "animate-spin" : ""
                        }`}
                      />
                      <span>{isSwappingThis ? "Skifter..." : "Udskift"}</span>
                    </button>
                  </div>
                </div>

                {/* Title & description */}
                <div className="space-y-1.5">
                  <h3 className="text-lg sm:text-xl font-serif font-bold text-[#1a1a1a] flex items-start gap-2 leading-snug">
                    <Bookmark className="h-5 w-5 text-[#FF6321] fill-[#FF6321] shrink-0 mt-0.5" />
                    <span>{dayPlan.recipe.title}</span>
                  </h3>
                  {dayPlan.recipe.description && (
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {dayPlan.recipe.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-bold text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {dayPlan.recipe.timeMinutes} min
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {dayPlan.recipe.servings} pers.
                    </span>
                    <span>•</span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 uppercase text-[10px]">
                      {dayPlan.recipe.difficulty}
                    </span>
                  </div>
                </div>

                {/* Quick tags: fridge items & offers */}
                {(dayPlan.usedFridgeItems.length > 0 ||
                  dayPlan.usedOffers.length > 0) && (
                  <div className="space-y-2 pt-2 border-t border-[#ecece6]">
                    {dayPlan.usedFridgeItems.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 flex items-center gap-1">
                          <Check className="h-3 w-3 stroke-[3]" />
                          Bruger fra køleskab:
                        </span>
                        {dayPlan.usedFridgeItems.map((name) => (
                          <span
                            key={name}
                            className="text-xs font-semibold text-slate-700 bg-[#fbfbf9] px-2.5 py-0.5 rounded-lg border border-[#ecece6]"
                          >
                            {name}
                          </span>
                        ))}
                      </div>
                    )}

                    {dayPlan.usedOffers.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {dayPlan.usedOffers.map((offer) => (
                          <span
                            key={offer.id}
                            className="inline-flex items-center gap-1.5 bg-[#FFF7F3] text-slate-800 text-[11px] font-bold px-2.5 py-1 rounded-xl border border-[#FF6321]/20"
                          >
                            <span className="text-[#FF6321]">{offer.title}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-[#5A5A40]">
                              {offer.price} kr.
                            </span>
                            <span className="text-[10px] text-slate-500 bg-white px-1.5 py-0.5 rounded-md border border-[#ecece6]">
                              {offer.storeName}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Expandable recipe details & steps */}
                <button
                  type="button"
                  onClick={() => toggleDay(dayPlan.day)}
                  className="w-full py-2.5 px-4 bg-[#fbfbf9] hover:bg-[#f2f2ea] text-[#5A5A40] font-bold text-xs sm:text-sm rounded-2xl border border-[#e5e5df] flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <ChefHat className="h-4 w-4 text-[#FF6321]" />
                    {isExpanded
                      ? "Skjul opskrift & fremgangsmåde"
                      : "Se opskrift, mængder & fremgangsmåde"}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>

                {isExpanded && (
                  <div className="space-y-4 pt-2 border-t border-[#ecece6]">
                    {/* Ingredients with amounts */}
                    {dayPlan.recipe.ingredients.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#5A5A40]">
                          Ingredienser ({dayPlan.recipe.servings} pers.)
                        </h4>
                        <ul className="space-y-1.5">
                          {dayPlan.recipe.ingredients.map((ing, idx) => (
                            <li
                              key={`${ing.name}-${idx}`}
                              className="flex items-center justify-between gap-2 text-sm py-1.5 px-3 rounded-xl bg-[#fbfbf9] border border-[#ecece6]"
                            >
                              <span className="font-medium text-slate-800">
                                <strong className="text-[#5A5A40]">
                                  {ing.amount}
                                </strong>{" "}
                                {ing.name}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                                  ing.status === "fridge"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : ing.status === "staple"
                                    ? "bg-slate-100 text-slate-600"
                                    : "bg-[#FF6321]/10 text-[#FF6321]"
                                }`}
                              >
                                {ing.status === "fridge"
                                  ? "I køleskab"
                                  : ing.status === "staple"
                                  ? "Basisvare"
                                  : ing.storeName
                                  ? `Køb (${ing.storeName})`
                                  : "Købes"}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Step-by-step instructions */}
                    {dayPlan.recipe.steps.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#5A5A40]">
                          Sådan gør du
                        </h4>
                        <ol className="space-y-2.5">
                          {dayPlan.recipe.steps.map((step, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed"
                            >
                              <span className="w-6 h-6 rounded-full bg-[#5A5A40] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
