/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Offer } from "../lib/types";
import { ListFilter, Store, Calendar, ArrowUpRight, Award } from "lucide-react";

interface OfferCardProps {
  offers: Offer[];
}

type CategoryType = "alle" | "kød" | "grønt" | "mejeri" | "brød" | "kolonial" | "frost" | "andet";

export default function OfferCard({ offers }: OfferCardProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryType>("alle");
  const [selectedStore, setSelectedStore] = useState<"alle" | "rema" | "netto" | "brugsen">("alle");

  const categories: { id: CategoryType; label: string }[] = [
    { id: "alle", label: "Alt Spar" },
    { id: "kød", label: "🥩 Kød" },
    { id: "grønt", label: "🥦 Grønt" },
    { id: "mejeri", label: "🥛 Mejeri" },
    { id: "brød", label: "🍞 Brød" },
    { id: "kolonial", label: "🥫 Kolonial" },
    { id: "frost", label: "❄️ Frost" },
    { id: "andet", label: "🏷️ Andet" }
  ];

  // Filtering offers
  const filteredOffers = offers.filter(offer => {
    const matchesCategory = activeCategory === "alle" || offer.category === activeCategory;
    const matchesStore = selectedStore === "alle" || offer.store === selectedStore;
    return matchesCategory && matchesStore;
  });

  // Unique styling helpers for store badges
  const getStoreBadgeStyles = (store: "rema" | "netto" | "brugsen") => {
    switch (store) {
      case "rema":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "netto":
        return "bg-yellow-100 text-yellow-850 border-yellow-300";
      case "brugsen":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getStoreNameFormatted = (store: "rema" | "netto" | "brugsen") => {
    if (store === "rema") return "REMA 1000";
    if (store === "netto") return "Netto";
    return "Brugsen";
  };

  return (
    <div className="space-y-6">
      {/* Introtekst */}
      <div className="bg-white rounded-3xl p-6 border border-[#ecece6] shadow-sm">
        <h2 className="text-xl font-serif italic text-[#5A5A40] mb-1 font-bold">
          Ugens Tilbudsaviser 📰
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Her kan du bladre i de bedste tilbud til madplanen. Vi opdaterer tilbuddene ugentligt fra dine yndlingsbutikker.
        </p>
      </div>

      {/* Store quick toggle */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-[#5A5A40] block">
          Vælg Butiksvisning
        </label>
        <div className="grid grid-cols-4 gap-2">
          {(["alle", "rema", "netto", "brugsen"] as const).map(store => (
            <button
              key={store}
              onClick={() => setSelectedStore(store)}
              className={`py-2 px-1 text-center rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                selectedStore === store
                  ? "bg-[#5A5A40] text-white border-[#5A5A40] shadow-sm scale-[1.02]"
                  : "bg-white text-slate-700 border-[#d8d8d0] hover:bg-slate-50"
              }`}
            >
              {store === "alle" ? "Alle" : getStoreNameFormatted(store)}
            </button>
          ))}
        </div>
      </div>

      {/* Category Pills Slider/Container */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-[#5A5A40] block">
          Filtrer efter Råvaretype
        </label>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer border ${
                activeCategory === cat.id
                  ? "bg-[#FF6321] text-white border-[#FF6321] font-bold shadow-sm"
                  : "bg-white text-slate-600 border-[#d8d8d0] hover:border-slate-350"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filtered Count Info */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-3 py-2 bg-[#fbfbf9] rounded-xl border border-[#ecece6]">
        <span className="flex items-center gap-1.5 font-medium">
          <ListFilter className="h-3.5 w-3.5 text-[#5A5A40]" />
          Viser {filteredOffers.length} {filteredOffers.length === 1 ? "tilbud" : "tilbud"}
        </span>
        {activeCategory !== "alle" || selectedStore !== "alle" ? (
          <button
            onClick={() => {
              setActiveCategory("alle");
              setSelectedStore("alle");
            }}
            className="text-[#FF6321] font-bold hover:underline cursor-pointer"
          >
            Nulstil filtre
          </button>
        ) : null}
      </div>

      {/* Grid List */}
      {filteredOffers.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-[#ecece6] shadow-sm">
          <p className="text-slate-400 text-base font-medium">Ingen aktuelle tilbud matcher disse filtre.</p>
          <button
            onClick={() => {
              setActiveCategory("alle");
              setSelectedStore("alle");
            }}
            className="mt-3 px-5 py-2.5 bg-[#5A5A40] text-white font-bold text-xs rounded-full hover:bg-[#4a4a34] transition-colors cursor-pointer"
          >
            Se alle tilbud i stedet
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredOffers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white rounded-3xl border border-[#ecece6] shadow-[0_4px_12px_rgba(0,0,0,0.02)] overflow-hidden hover:shadow-[0_8px_20px_rgba(0,0,0,0.05)] hover:border-[#d8d8d0] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Offer Image */}
                {offer.imageUrl && (
                  <div className="h-40 w-full overflow-hidden bg-slate-50 relative border-b border-[#ecece6]">
                    <img
                      src={offer.imageUrl}
                      alt={offer.title}
                      className="w-full h-full object-cover select-none transition-transform duration-500 hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Floating Store Badge */}
                    <span className={`absolute top-3 left-3 px-2.5 py-1 text-xs font-bold rounded-lg border shadow-sm ${getStoreBadgeStyles(offer.store)}`}>
                      {offer.storeName}
                    </span>
                    
                    {/* Requires membership floating warning */}
                    {offer.requiresMembership && (
                      <span className="absolute top-3 right-3 bg-[#FF6321] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm border border-[#FF6321]">
                        <Award className="h-3 w-3 fill-white" />
                        Medlem
                      </span>
                    )}
                  </div>
                )}

                {/* Offer Card details */}
                <div className="p-4 space-y-2">
                  {!offer.imageUrl && (
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${getStoreBadgeStyles(offer.store)}`}>
                        {offer.storeName}
                      </span>
                      {offer.requiresMembership && (
                        <span className="bg-[#FF6321]/10 text-[#FF6321] text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 border border-[#FF6321]/20">
                          <Award className="h-3 w-3 fill-[#FF6321]" />
                          Kræver App
                        </span>
                      )}
                    </div>
                  )}

                  <h3 className="text-base sm:text-lg font-serif font-bold text-[#1a1a1a] line-clamp-2 leading-snug">
                    {offer.title}
                  </h3>

                  <div className="flex items-baseline gap-1.5 pt-1">
                    {offer.price !== null ? (
                      <>
                        <span className="text-2xl sm:text-3xl font-extrabold text-[#5A5A40]">
                          {offer.price} kr,-
                        </span>
                        {offer.unitPrice && (
                          <span className="text-xs text-slate-400 font-medium">
                            / {offer.unitPrice}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-slate-400 italic text-sm">Pris uvis</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Footer with links/validity */}
              <div className="px-4 pb-4 pt-1 bg-[#fbfbf9]/50 border-t border-[#ecece6]/50 flex items-center justify-between mt-2">
                <span className="text-[10px] sm:text-xs text-[#8a8a8a] flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Gælder til d. {offer.validTo.split("-").reverse().join("/")}
                </span>

                <a
                  href={offer.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#5A5A40] hover:text-[#4a4a34] text-xs font-bold flex items-center gap-0.5"
                >
                  Gå til avis
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
