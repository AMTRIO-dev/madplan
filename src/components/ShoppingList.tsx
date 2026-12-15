/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import type { PersonalListItem, ShoppingListItem } from "../lib/types";
import {
  Check,
  ClipboardList,
  Copy,
  MapPin,
  Plus,
  ShoppingCart,
  Store,
  Trash2,
} from "lucide-react";

interface ShoppingListProps {
  items: ShoppingListItem[];
  personalItems: PersonalListItem[];
  storeStrategyNote?: string;
  onToggleItem: (id: string) => void;
  onClearChecked: () => void;
  onResetTodoList: () => void;
  onAddPersonalItem: (name: string) => void;
  onTogglePersonalItem: (id: string) => void;
  onDeletePersonalItem: (id: string) => void;
  onClearCheckedPersonal: () => void;
}

export default function ShoppingList({
  items,
  personalItems,
  storeStrategyNote,
  onToggleItem,
  onClearChecked,
  onResetTodoList,
  onAddPersonalItem,
  onTogglePersonalItem,
  onDeletePersonalItem,
  onClearCheckedPersonal,
}: ShoppingListProps) {
  const [personalInput, setPersonalInput] = useState("");
  const [copiedNotice, setCopiedNotice] = useState(false);

  const remaItems = items.filter((item) => item.store === "rema");
  const nettoItems = items.filter((item) => item.store === "netto");
  const superBrugsenItems = items.filter(
    (item) => item.store === "superbrugsen"
  );
  const otherItems = items.filter((item) => !item.store);

  const totalCount = items.length;
  const completedCount = items.filter((item) => item.checked).length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const totalEstimatedCost = items.reduce(
    (sum, item) => sum + (item.estimatedPrice || 0),
    0
  );

  const handlePersonalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = personalInput.trim();
    if (!clean) return;
    onAddPersonalItem(clean.charAt(0).toUpperCase() + clean.slice(1));
    setPersonalInput("");
  };

  const handleCopyForSms = async () => {
    const lines: string[] = ["🛒 Indkøbsliste (Mors Madplan)"];
    const groups = [
      { title: "REMA 1000", list: remaItems },
      { title: "Netto", list: nettoItems },
      { title: "SuperBrugsen", list: superBrugsenItems },
      { title: "Andre varer", list: otherItems },
    ];
    for (const g of groups) {
      const open = g.list.filter((i) => !i.checked);
      if (open.length === 0) continue;
      lines.push(`\n${g.title}:`);
      for (const item of open) {
        lines.push(
          `- ${item.amount ? `${item.amount} ` : ""}${item.name}${
            item.estimatedPrice ? ` (~${item.estimatedPrice} kr)` : ""
          }`
        );
      }
    }
    const openPersonal = personalItems.filter((p) => !p.checked);
    if (openPersonal.length > 0) {
      lines.push("\nØvrige indkøb:");
      for (const p of openPersonal) {
        lines.push(`- ${p.name}`);
      }
    }

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2500);
    } catch {
      window.alert(lines.join("\n"));
    }
  };

  const renderGroup = (
    groupTitle: string,
    groupItems: ShoppingListItem[],
    brandColorClass: string
  ) => {
    if (groupItems.length === 0) return null;

    return (
      <div className="bg-white rounded-3xl border border-[#ecece6] shadow-sm overflow-hidden">
        <div
          className={`px-5 py-3.5 font-serif font-bold italic text-base flex items-center justify-between border-b border-[#ecece6] ${brandColorClass}`}
        >
          <span className="flex items-center gap-2">
            <MapPin className="h-4.5 w-4.5 shrink-0" />
            {groupTitle}
          </span>
          <span className="text-xs font-semibold not-italic bg-white px-2.5 py-1 rounded-lg border border-[#ecece6] text-slate-700 shrink-0">
            {groupItems.filter((i) => !i.checked).length}/{groupItems.length}{" "}
            tilbage
          </span>
        </div>

        <div className="divide-y divide-[#ecece6]">
          {groupItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleItem(item.id)}
              className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[#fbfbf9] transition-colors text-left cursor-pointer gap-3"
            >
              <div className="flex items-start gap-3.5 min-w-0 select-none">
                <div
                  className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all shrink-0 mt-0.5 ${
                    item.checked
                      ? "bg-[#5A5A40] border-[#5A5A40] text-white"
                      : "border-[#d8d8d0] bg-white"
                  }`}
                >
                  {item.checked && <Check className="h-4 w-4 stroke-[3]" />}
                </div>

                <div className="min-w-0">
                  <span
                    className={`text-sm sm:text-base font-semibold block ${
                      item.checked
                        ? "line-through text-slate-400 font-medium"
                        : "text-slate-800"
                    }`}
                  >
                    {item.amount ? (
                      <>
                        <span className="text-[#5A5A40]">{item.amount}</span>{" "}
                        {item.name}
                      </>
                    ) : (
                      item.name
                    )}
                  </span>
                  {item.offerTitle && !item.checked && (
                    <span className="text-[11px] text-emerald-700 font-semibold block truncate">
                      Tilbud: {item.offerTitle}
                    </span>
                  )}
                </div>
              </div>

              {item.estimatedPrice !== undefined && item.estimatedPrice > 0 && (
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg border shrink-0 ${
                    item.checked
                      ? "bg-slate-50 text-slate-400 border-[#ecece6]"
                      : "bg-[#FF6321]/10 text-[#FF6321] border-[#FF6321]/20"
                  }`}
                >
                  {item.estimatedPrice} kr.
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    );
  };

  const personalCompleted = personalItems.filter((p) => p.checked).length;

  return (
    <div className="space-y-6">
      {/* SEGMENT 1: MADPLANENS INDKØB */}
      <div className="space-y-4">
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#ecece6] shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="space-y-1">
              <h2 className="text-xl font-serif italic text-[#5A5A40] flex items-center gap-2 font-bold">
                <ShoppingCart className="h-5 w-5 text-[#FF6321]" />
                Madplanens Indkøbsliste
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Samlede mængder fra ugens madplan – grupperet efter butik i
                Haarby.
              </p>
            </div>

            {totalCount > 0 && (
              <div className="bg-[#fbfbf9] border border-[#ecece6] rounded-2xl px-4 py-2.5 shrink-0 text-center self-stretch sm:self-auto">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">
                  Estimeret pris
                </span>
                <span className="text-lg font-extrabold text-[#5A5A40]">
                  ~{totalEstimatedCost} kr.
                </span>
              </div>
            )}
          </div>

          {storeStrategyNote && totalCount > 0 && (
            <div className="flex items-start gap-2.5 bg-emerald-50/70 border border-emerald-100 rounded-2xl px-4 py-3 text-xs text-emerald-950 leading-relaxed">
              <Store className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>{storeStrategyNote}</span>
            </div>
          )}

          {(totalCount > 0 || personalItems.length > 0) && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCopyForSms}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#fbfbf9] hover:bg-[#f0f0e8] text-[#5A5A40] border border-[#d8d8d0] transition-colors cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>
                  {copiedNotice
                    ? "Kopieret! Klar til SMS ✓"
                    : "Kopiér liste til SMS"}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Progress tracker */}
        {totalCount > 0 && (
          <div className="bg-[#fbfbf9] rounded-3xl p-4 sm:p-5 space-y-2.5 border border-[#ecece6]">
            <div className="flex justify-between items-center text-xs sm:text-sm">
              <span className="font-bold text-slate-700">
                Købt: <strong className="text-slate-900">{completedCount}</strong>{" "}
                af <strong className="text-slate-900">{totalCount}</strong>{" "}
                varer
              </span>
              <span className="font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg text-xs border border-emerald-100">
                {progressPercent}% færdig
              </span>
            </div>
            <div className="w-full bg-[#e5e5df] rounded-full h-3 overflow-hidden border border-[#ecece6]">
              <div
                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex justify-end gap-3 pt-1 font-semibold text-xs">
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={onClearChecked}
                  className="text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  Fjern afkrydsede
                </button>
              )}
              <button
                type="button"
                onClick={onResetTodoList}
                className="text-[#FF6321] hover:underline cursor-pointer"
              >
                Nulstil krydser
              </button>
            </div>
          </div>
        )}

        {totalCount === 0 ? (
          <div className="text-center py-10 bg-white rounded-3xl border border-[#ecece6] p-6 space-y-2 shadow-sm">
            <h3 className="font-serif italic font-bold text-lg text-[#5A5A40]">
              Ingen varer fra madplanen endnu
            </h3>
            <p className="text-slate-500 text-xs sm:text-sm max-w-sm mx-auto leading-relaxed">
              Gå til <strong>Ugens Plan</strong> og opret en madplan, så fylder
              vi automatisk indkøbslisten her med ugens tilbud i Haarby.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {renderGroup(
              "REMA 1000",
              remaItems,
              "bg-blue-50 text-blue-900"
            )}
            {renderGroup("Netto", nettoItems, "bg-amber-50 text-amber-950")}
            {renderGroup(
              "SuperBrugsen",
              superBrugsenItems,
              "bg-red-50 text-red-950"
            )}
            {renderGroup(
              "Øvrige madvarer",
              otherItems,
              "bg-slate-50 text-slate-900"
            )}
          </div>
        )}
      </div>

      {/* VISUAL DIVIDER BETWEEN SEGMENTS */}
      <div className="flex items-center gap-3 py-1">
        <div className="h-px flex-1 bg-[#d8d8d0]" />
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#8a8a8a]">
          Adskilt huskeliste
        </span>
        <div className="h-px flex-1 bg-[#d8d8d0]" />
      </div>

      {/* SEGMENT 2: SEPARATE PERSONAL / HOUSEHOLD SHOPPING LIST */}
      <div className="bg-white rounded-3xl border-2 border-[#5A5A40]/25 shadow-sm overflow-hidden">
        <div className="bg-[#5A5A40]/5 px-5 py-4 border-b border-[#ecece6] flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-serif italic font-bold text-[#5A5A40] flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-[#5A5A40]" />
              Egen Huskeliste / Øvrige Indkøb
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Til kaffe, toiletpapir, sæbe m.m. — står helt for sig selv og
              slettes <strong>ikke</strong>, når du laver en ny madplan.
            </p>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <form onSubmit={handlePersonalSubmit} className="flex gap-2">
            <input
              type="text"
              value={personalInput}
              onChange={(e) => setPersonalInput(e.target.value)}
              placeholder="Skriv f.eks. kaffe, toiletpapir, tandpasta..."
              className="flex-1 bg-[#fbfbf9] border-2 border-[#d8d8d0] rounded-full px-4 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5A5A40]"
              maxLength={60}
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#5A5A40] hover:bg-[#4a4a34] text-white font-bold rounded-full transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Tilføj</span>
            </button>
          </form>

          {personalItems.length === 0 ? (
            <p className="text-center text-xs text-slate-400 py-4">
              Din egen huskeliste er tom. Skriv ting ind ovenfor, du også skal
              huske at købe.
            </p>
          ) : (
            <>
              <div className="divide-y divide-[#ecece6] border border-[#ecece6] rounded-2xl overflow-hidden">
                {personalItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-4 py-3 bg-white hover:bg-[#fbfbf9] gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => onTogglePersonalItem(item.id)}
                      className="flex items-center gap-3 flex-1 text-left cursor-pointer"
                    >
                      <div
                        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                          item.checked
                            ? "bg-[#5A5A40] border-[#5A5A40] text-white"
                            : "border-[#d8d8d0] bg-white"
                        }`}
                      >
                        {item.checked && <Check className="h-4 w-4 stroke-[3]" />}
                      </div>
                      <span
                        className={`text-sm sm:text-base font-semibold ${
                          item.checked
                            ? "line-through text-slate-400 font-medium"
                            : "text-slate-800"
                        }`}
                      >
                        {item.name}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeletePersonalItem(item.id)}
                      className="p-2 text-slate-400 hover:text-red-600 rounded-full hover:bg-red-50 transition-colors cursor-pointer"
                      aria-label={`Slet ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              {personalCompleted > 0 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onClearCheckedPersonal}
                    className="text-xs font-bold text-[#FF6321] hover:underline cursor-pointer"
                  >
                    Fjern {personalCompleted} afkrydsede fra huskelisten
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
