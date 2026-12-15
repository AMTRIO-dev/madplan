/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import type { Offer, OfferCategory, StoreId } from "../lib/types";
import {
  ArrowUpRight,
  Award,
  Calendar,
  ListFilter,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";

interface OfferCardProps {
  offers: Offer[];
  isLoading: boolean;
  source: "live" | "fallback";
  fetchedAt?: string;
  onRefresh: () => void;
}

type CategoryType = "alle" | OfferCategory;
type StoreFilter = "alle" | StoreId;

export default function OfferCard({
  offers,
  isLoading,
  source,
  fetchedAt,
  onRefresh,
}: OfferCardProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryType>("alle");
  const [selectedStore, setSelectedStore] = useState<StoreFilter>("alle");
  const [searchQuery, setSearchQuery] = useState("");

  const categories: { id: CategoryType; label: string }[] = [
    { id: "alle", label: "Alt mad" },
    { id: "kød", label: "🥩 Kød & Fisk" },
    { id: "grønt", label: "🥦 Grønt" },
    { id: "mejeri", label: "🥛 Mejeri" },
    { id: "brød", label: "🍞 Brød" },
    { id: "kolonial", label: "🥫 Kolonial" },
    { id: "frost", label: "❄️ Frost" },
    { id: "andet", label: "🏷️ Andet" },
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredOffers = offers.filter((offer) => {
    const matchesCategory =
      activeCategory === "alle" || offer.category === activeCategory;
    const matchesStore =
      selectedStore === "alle" || offer.store === selectedStore;
    const matchesSearch =
      !normalizedQuery ||
      offer.title.toLowerCase().includes(normalizedQuery) ||
      (offer.description || "").toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesStore && matchesSearch;
  });

  const getStoreBadgeStyles = (store: StoreId) => {
    switch (store) {
      case "rema":
        return "bg-blue-50 text-blue-800 border-blue-200";
      case "netto":
        return "bg-amber-100 text-amber-900 border-amber-300";
      case "superbrugsen":
        return "bg-red-50 text-red-800 border-red-200";
    }
  };

  const getStoreLabel = (store: StoreFilter) => {
    if (store === "alle") return `Alle (${offers.length})`;
    const count = offers.filter((o) => o.store === store).length;
    if (store === "rema") return `REMA (${count})`;
    if (store === "netto") return `Netto (${count})`;
    return `SuperBrugsen (${count})`;
  };

  const formatPrice = (price: number) => {
    if (Number.isInteger(price)) return `${price} kr.`;
    return `${price.toFixed(2).replace(".", ",")} kr.`;
  };

  const formattedUpdated = fetchedAt
    ? new Date(fetchedAt).toLocaleTimeString("da-DK", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="space-y-5">
      {/* Header card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#ecece6] shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5A5A40] bg-[#f5f5f0] px-3 py-1 rounded-full border border-[#e5e5df] mb-2">
              <MapPin className="h-3.5 w-3.5 text-[#FF6321]" />
              <span>5683 Haarby</span>
              <span>•</span>
              <span
                className={
                  source === "live" ? "text-emerald-700" : "text-amber-700"
                }
              >
                {source === "live" ? "Live tilbudsaviser" : "Offline visning"}
              </span>
            </div>
            <h2 className="text-xl font-serif italic text-[#5A5A40] font-bold">
              Ugens Tilbudsaviser
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
              Aktuelle madtilbud fra <strong>REMA 1000</strong>,{" "}
              <strong>Netto</strong> og <strong>SuperBrugsen</strong> i Haarby.
              {formattedUpdated && ` Opdateret kl. ${formattedUpdated}.`}
            </p>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2.5 bg-[#fbfbf9] hover:bg-[#f0f0e8] text-[#5A5A40] rounded-full border border-[#d8d8d0] transition-colors shrink-0 cursor-pointer disabled:opacity-50"
            title="Opdatér tilbud"
            aria-label="Opdatér tilbud"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Søg i ugens tilbud (f.eks. kylling, smør, kartofler)..."
            className="w-full bg-[#fbfbf9] border border-[#d8d8d0] rounded-full pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5A5A40]"
          />
        </div>
      </div>

      {/* Store filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-[#5A5A40] block px-1">
          Vælg butik
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(["alle", "rema", "netto", "superbrugsen"] as const).map((store) => (
            <button
              key={store}
              type="button"
              onClick={() => setSelectedStore(store)}
              className={`py-2.5 px-2 text-center rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                selectedStore === store
                  ? "bg-[#5A5A40] text-white border-[#5A5A40] shadow-sm"
                  : "bg-white text-slate-700 border-[#d8d8d0] hover:bg-slate-50"
              }`}
            >
              {getStoreLabel(store)}
            </button>
          ))}
        </div>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
              activeCategory === cat.id
                ? "bg-[#FF6321] text-white border-[#FF6321] shadow-sm"
                : "bg-white text-slate-600 border-[#d8d8d0] hover:border-slate-400"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Count bar */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-3.5 py-2 bg-white rounded-xl border border-[#ecece6]">
        <span className="flex items-center gap-1.5 font-medium">
          <ListFilter className="h-3.5 w-3.5 text-[#5A5A40]" />
          {isLoading
            ? "Henter friske tilbud..."
            : `Viser ${filteredOffers.length} tilbud`}
        </span>
        {(activeCategory !== "alle" ||
          selectedStore !== "alle" ||
          normalizedQuery) && (
          <button
            type="button"
            onClick={() => {
              setActiveCategory("alle");
              setSelectedStore("alle");
              setSearchQuery("");
            }}
            className="text-[#FF6321] font-bold hover:underline cursor-pointer"
          >
            Nulstil filtre
          </button>
        )}
      </div>

      {/* Grid list */}
      {isLoading && offers.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="bg-white rounded-3xl border border-[#ecece6] h-64 animate-pulse"
            />
          ))}
        </div>
      ) : filteredOffers.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-[#ecece6] shadow-sm px-6">
          <p className="text-slate-500 text-sm font-medium">
            Ingen tilbud matcher din søgning lige nu.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("alle");
              setSelectedStore("alle");
              setSearchQuery("");
            }}
            className="mt-3 px-5 py-2.5 bg-[#5A5A40] text-white font-bold text-xs rounded-full hover:bg-[#4a4a34] transition-colors cursor-pointer"
          >
            Se alle tilbud
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredOffers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white rounded-3xl border border-[#ecece6] shadow-sm overflow-hidden hover:border-[#d8d8d0] transition-all flex flex-col justify-between"
            >
              <div>
                {offer.imageUrl && (
                  <div className="h-36 w-full overflow-hidden bg-[#fbfbf9] relative border-b border-[#ecece6] flex items-center justify-center">
                    <img
                      src={offer.imageUrl}
                      alt={offer.title}
                      loading="lazy"
                      className="w-full h-full object-contain p-2 select-none"
                      referrerPolicy="no-referrer"
                    />
                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-1 text-[11px] font-bold rounded-lg border shadow-xs ${getStoreBadgeStyles(
                        offer.store
                      )}`}
                    >
                      {offer.storeName}
                    </span>
                    {offer.requiresMembership && (
                      <span className="absolute top-2.5 right-2.5 bg-[#FF6321] text-white text-[10px] font-extrabold px-2 py-1 rounded-lg flex items-center gap-1 shadow-xs">
                        <Award className="h-3 w-3" />
                        App
                      </span>
                    )}
                    {offer.isUpcoming && !offer.requiresMembership && (
                      <span className="absolute top-2.5 right-2.5 bg-slate-800/85 text-white text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        Snart
                      </span>
                    )}
                  </div>
                )}

                <div className="p-4 space-y-1.5">
                  {!offer.imageUrl && (
                    <span
                      className={`inline-block px-2.5 py-1 text-[11px] font-bold rounded-lg border mb-1 ${getStoreBadgeStyles(
                        offer.store
                      )}`}
                    >
                      {offer.storeName}
                    </span>
                  )}

                  <h3 className="text-base font-serif font-bold text-[#1a1a1a] line-clamp-2 leading-snug">
                    {offer.title}
                  </h3>

                  {offer.quantityLabel && (
                    <p className="text-xs text-slate-500 font-medium">
                      {offer.quantityLabel}
                    </p>
                  )}

                  <div className="flex items-baseline gap-2 pt-1">
                    {offer.price !== null ? (
                      <>
                        <span className="text-2xl font-extrabold text-[#5A5A40]">
                          {formatPrice(offer.price)}
                        </span>
                        {offer.unitPrice && (
                          <span className="text-xs text-slate-400 font-medium">
                            ({offer.unitPrice})
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-slate-400 italic text-sm">
                        Se avis
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="px-4 py-2.5 bg-[#fbfbf9] border-t border-[#ecece6] flex items-center justify-between text-[11px]">
                <span className="text-slate-500 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Til d. {offer.validTo.split("-").reverse().slice(0, 2).join("/")}
                </span>
                <a
                  href={offer.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#5A5A40] hover:text-[#FF6321] font-bold flex items-center gap-0.5"
                >
                  Tilbudsavis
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
