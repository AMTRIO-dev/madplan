/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from "react";
import type { FridgeItem, ScannedFridgeItem, StapleItem } from "../lib/types";
import { compressImageFile, type CompressedImage } from "../lib/imageUtils";
import {
  Camera,
  Check,
  ImagePlus,
  Loader2,
  Plus,
  Refrigerator,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

interface KitchenManagerProps {
  staples: StapleItem[];
  fridgeItems: FridgeItem[];
  onToggleStaple: (id: string) => void;
  onAddStaple: (name: string) => void;
  onDeleteStaple: (id: string) => void;
  onAddFridgeItems: (
    items: Array<{ name: string; quantity?: string; source: "manual" | "photo" }>
  ) => void;
  onDeleteFridgeItem: (id: string) => void;
  onClearFridge: () => void;
  onScanPhotos: (
    images: Array<{ base64: string; mimeType: string }>
  ) => Promise<ScannedFridgeItem[]>;
}

export default function KitchenManager({
  staples,
  fridgeItems,
  onToggleStaple,
  onAddStaple,
  onDeleteStaple,
  onAddFridgeItems,
  onDeleteFridgeItem,
  onClearFridge,
  onScanPhotos,
}: KitchenManagerProps) {
  // Manual fridge input
  const [fridgeInput, setFridgeInput] = useState("");
  const [fridgeQty, setFridgeQty] = useState("");
  const [fridgeError, setFridgeError] = useState("");

  // Custom staple input
  const [stapleInput, setStapleInput] = useState("");

  // Photo scanning state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<CompressedImage[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState("");
  const [scannedCandidates, setScannedCandidates] = useState<
    ScannedFridgeItem[] | null
  >(null);

  const handlePhotoFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setScanError("");
    setIsCompressing(true);
    try {
      const remainingSlots = Math.max(0, 5 - photos.length);
      const selectedFiles = files.slice(0, remainingSlots);
      const compressed = await Promise.all(
        selectedFiles.map((f) => compressImageFile(f))
      );
      setPhotos((prev) => [...prev, ...compressed]);
    } catch (err) {
      setScanError(
        err instanceof Error
          ? err.message
          : "Kunne ikke klargøre billedet. Prøv et andet billede."
      );
    } finally {
      setIsCompressing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRunScan = async () => {
    if (photos.length === 0) return;
    setScanError("");
    setIsScanning(true);
    try {
      const found = await onScanPhotos(
        photos.map((p) => ({ base64: p.base64, mimeType: p.mimeType }))
      );
      if (found.length === 0) {
        setScanError(
          "Jeg kunne ikke tydeligt genkende madvarer på billedet. Prøv et lidt lysere billede tættere på."
        );
      } else {
        setScannedCandidates(found);
      }
    } catch (err) {
      setScanError(
        err instanceof Error
          ? err.message
          : "Der skete en fejl under scanningen."
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleToggleCandidate = (index: number) => {
    setScannedCandidates((prev) =>
      prev
        ? prev.map((item, i) =>
            i === index ? { ...item, selected: !item.selected } : item
          )
        : null
    );
  };

  const handleConfirmScanned = () => {
    if (!scannedCandidates) return;
    const chosen = scannedCandidates
      .filter((c) => c.selected)
      .map((c) => ({
        name: c.name,
        quantity: c.quantity,
        source: "photo" as const,
      }));
    if (chosen.length > 0) {
      onAddFridgeItems(chosen);
    }
    setScannedCandidates(null);
    setPhotos([]);
  };

  const handleManualFridgeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = fridgeInput.trim();
    if (!clean) {
      setFridgeError("Skriv navnet på en vare først.");
      return;
    }
    if (clean.length < 2) {
      setFridgeError("Varenavnet skal være mindst 2 tegn.");
      return;
    }
    onAddFridgeItems([
      {
        name: clean.charAt(0).toUpperCase() + clean.slice(1),
        quantity: fridgeQty.trim() || undefined,
        source: "manual",
      },
    ]);
    setFridgeInput("");
    setFridgeQty("");
    setFridgeError("");
  };

  const handleAddStapleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = stapleInput.trim();
    if (clean.length < 2) return;
    onAddStaple(clean.charAt(0).toUpperCase() + clean.slice(1));
    setStapleInput("");
  };

  const inStockStaplesCount = staples.filter((s) => s.inStock).length;
  const missingStaplesCount = staples.length - inStockStaplesCount;

  return (
    <div className="space-y-6">
      {/* Intro */}
      <div className="bg-white rounded-3xl p-6 border border-[#ecece6] shadow-sm flex items-start gap-4">
        <div className="p-3 bg-[#5A5A40]/10 rounded-2xl text-[#5A5A40] shrink-0">
          <Refrigerator className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-serif italic text-[#5A5A40] mb-1 font-bold">
            Mit Køkken
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Tag et billede af køleskabet, eller skriv ferskvarer ind. Dine{" "}
            <strong>faste basisvarer</strong> som smør og æg husker appen
            automatisk.
          </p>
        </div>
      </div>

      {/* SECTION 1: AI FRIDGE PHOTO SCANNER */}
      <div className="bg-gradient-to-br from-[#5A5A40] to-[#464631] text-white rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-[#FF6321] text-white text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full">
              <Sparkles className="h-3 w-3" />
              AI Køleskabs-scan
            </span>
            <h3 className="text-xl font-serif italic font-bold mt-2.5">
              Tag et billede af køleskabet
            </h3>
            <p className="text-xs sm:text-sm text-[#f0f0e8] mt-1 leading-relaxed">
              Tag 1 eller flere billeder (f.eks. køleskab + fryser). AI&apos;en
              genkender varerne, og du godkender listen med ét tryk.
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handlePhotoFilesSelected}
          className="hidden"
          id="fridge-photo-upload"
        />

        {/* Photo previews if attached */}
        {photos.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
            {photos.map((photo, idx) => (
              <div
                key={idx}
                className="relative aspect-square rounded-2xl overflow-hidden border-2 border-white/30 bg-black/20"
              >
                <img
                  src={photo.previewUrl}
                  alt={`Køleskabsbillede ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(idx)}
                  className="absolute top-1 right-1 bg-black/65 hover:bg-black text-white rounded-full p-1 cursor-pointer"
                  aria-label="Fjern billede"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {photos.length < 5 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-2xl border-2 border-dashed border-white/40 hover:border-white flex flex-col items-center justify-center gap-1 text-xs font-bold text-white/90 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ImagePlus className="h-5 w-5" />
                <span>Flere</span>
              </button>
            )}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          {photos.length === 0 ? (
            <button
              type="button"
              disabled={isCompressing}
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3.5 px-5 bg-[#FF6321] hover:bg-[#e05210] text-white font-bold rounded-full shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-base cursor-pointer"
            >
              {isCompressing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Camera className="h-5 w-5" />
              )}
              <span>
                {isCompressing
                  ? "Klargør billede..."
                  : "Tag eller vælg billede"}
              </span>
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={isScanning}
                onClick={handleRunScan}
                className="flex-1 py-3.5 px-5 bg-[#FF6321] hover:bg-[#e05210] disabled:opacity-60 text-white font-bold rounded-full shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-base cursor-pointer"
              >
                {isScanning ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Sparkles className="h-5 w-5" />
                )}
                <span>
                  {isScanning
                    ? "Kigger i køleskabet..."
                    : `Scan ${photos.length} ${photos.length === 1 ? "billede" : "billeder"} med AI`}
                </span>
              </button>
              <button
                type="button"
                disabled={isScanning}
                onClick={() => setPhotos([])}
                className="py-3 px-4 bg-white/15 hover:bg-white/25 text-white font-semibold rounded-full text-sm transition-colors cursor-pointer"
              >
                Ryd billeder
              </button>
            </>
          )}
        </div>

        {scanError && (
          <div className="bg-red-500/20 border border-red-200/40 text-white text-xs sm:text-sm rounded-2xl px-4 py-3 leading-relaxed">
            {scanError}
          </div>
        )}
      </div>

      {/* APPROVAL CHECKLIST AFTER AI SCAN */}
      {scannedCandidates && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-[#FF6321] shadow-md space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-serif italic font-bold text-[#5A5A40]">
                Godkend fundne varer ({scannedCandidates.filter((c) => c.selected).length})
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Fjern flueben hvis noget ikke passer, og tryk derefter Tilføj.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setScannedCandidates(null)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
              aria-label="Luk"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="divide-y divide-[#ecece6] border border-[#ecece6] rounded-2xl overflow-hidden">
            {scannedCandidates.map((item, idx) => (
              <button
                key={`${item.name}-${idx}`}
                type="button"
                onClick={() => handleToggleCandidate(idx)}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-[#fbfbf9] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                      item.selected
                        ? "bg-[#5A5A40] border-[#5A5A40] text-white"
                        : "border-[#d8d8d0] bg-white"
                    }`}
                  >
                    {item.selected && <Check className="h-4 w-4 stroke-[3]" />}
                  </div>
                  <div>
                    <span
                      className={`text-sm sm:text-base font-semibold block ${
                        item.selected
                          ? "text-slate-900"
                          : "line-through text-slate-400"
                      }`}
                    >
                      {item.name}
                    </span>
                    {item.quantity && (
                      <span className="text-xs text-slate-500">
                        {item.quantity}
                      </span>
                    )}
                  </div>
                </div>
                {item.confidence && (
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                      item.confidence === "høj"
                        ? "bg-emerald-50 text-emerald-700"
                        : item.confidence === "middel"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.confidence}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={handleConfirmScanned}
              className="flex-1 py-3 px-5 bg-[#5A5A40] hover:bg-[#4a4a34] text-white font-bold rounded-full shadow-sm transition-colors cursor-pointer"
            >
              Tilføj {scannedCandidates.filter((c) => c.selected).length} varer
              til køleskabet
            </button>
            <button
              type="button"
              onClick={() => setScannedCandidates(null)}
              className="py-3 px-4 bg-[#f5f5f0] hover:bg-[#eaeae0] text-slate-700 font-semibold rounded-full text-sm cursor-pointer"
            >
              Annuller
            </button>
          </div>
        </div>
      )}

      {/* SECTION 2: CURRENT FRIDGE & FREEZER ITEMS */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#ecece6] shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-serif italic font-bold text-[#5A5A40]">
              I køleskab &amp; fryser nu ({fridgeItems.length})
            </h3>
            <p className="text-xs text-slate-500">
              Ferskvarer og rester som madplanen skal bruge først.
            </p>
          </div>
          {fridgeItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    "Vil du tømme listen over køleskabsvarer? Dine faste basisvarer bliver ikke rørt."
                  )
                ) {
                  onClearFridge();
                }
              }}
              className="text-xs text-[#FF6321] font-bold hover:underline shrink-0 cursor-pointer"
            >
              Ryd køleskab
            </button>
          )}
        </div>

        {/* Manual quick-add */}
        <form onSubmit={handleManualFridgeSubmit} className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={fridgeInput}
              onChange={(e) => {
                setFridgeInput(e.target.value);
                if (fridgeError) setFridgeError("");
              }}
              placeholder="Tilføj vare, f.eks. bacon, fløde, gulerødder..."
              className="flex-1 bg-[#fbfbf9] border-2 border-[#d8d8d0] rounded-full px-4 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5A5A40]"
              maxLength={50}
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={fridgeQty}
                onChange={(e) => setFridgeQty(e.target.value)}
                placeholder="Mængde (valgfri)"
                className="flex-1 sm:w-36 bg-[#fbfbf9] border-2 border-[#d8d8d0] rounded-full px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5A5A40]"
                maxLength={25}
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#5A5A40] hover:bg-[#4a4a34] text-white font-bold rounded-full transition-colors flex items-center justify-center gap-1 shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Tilføj</span>
              </button>
            </div>
          </div>
          {fridgeError && (
            <p className="text-xs text-red-600 font-semibold px-2">
              {fridgeError}
            </p>
          )}
        </form>

        {/* Fridge list */}
        {fridgeItems.length === 0 ? (
          <div className="text-center py-8 bg-[#fbfbf9] rounded-2xl border border-dashed border-[#d8d8d0] px-4">
            <p className="text-sm font-semibold text-[#5A5A40]">
              Ingen ekstra ferskvarer tilføjet endnu
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Tag et billede af køleskabet ovenfor eller skriv de varer ind, du
              gerne vil have brugt i denne uge.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#ecece6] border border-[#ecece6] rounded-2xl overflow-hidden">
            {fridgeItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between px-4 py-3 bg-white hover:bg-[#fbfbf9]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      item.source === "photo" ? "bg-[#FF6321]" : "bg-[#5A5A40]"
                    }`}
                  />
                  <div className="min-w-0">
                    <span className="text-sm sm:text-base font-semibold text-slate-800 block truncate">
                      {item.name}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      {item.quantity && <span>{item.quantity}</span>}
                      {item.source === "photo" && (
                        <span className="text-[#FF6321] font-semibold">
                          • Fra foto
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteFridgeItem(item.id)}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-full hover:bg-red-50 transition-colors cursor-pointer"
                  aria-label={`Slet ${item.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 3: PERMANENT BASIC STAPLES */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#ecece6] shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-serif italic font-bold text-[#5A5A40]">
              Faste basisvarer ({inStockStaplesCount}/{staples.length} haves)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Grøn = du har den hjemme. Tryk på en vare hvis du er løbet tør —
              så kommer den automatisk på indkøbslisten, hvis ugens mad bruger
              den.
            </p>
          </div>
        </div>

        {missingStaplesCount > 0 && (
          <div className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-2xl px-3.5 py-2">
            Markeret som mangler:{" "}
            {staples
              .filter((s) => !s.inStock)
              .map((s) => s.name)
              .join(", ")}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {staples.map((item) => (
            <div
              key={item.id}
              className={`inline-flex items-center rounded-full border-2 transition-all ${
                item.inStock
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-slate-50 border-dashed border-slate-300 text-slate-500"
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleStaple(item.id)}
                className="flex items-center gap-1.5 pl-3.5 pr-3 py-2 text-sm font-semibold cursor-pointer"
              >
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center ${
                    item.inStock
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {item.inStock ? (
                    <Check className="h-3 w-3 stroke-[3]" />
                  ) : (
                    <X className="h-2.5 w-2.5 stroke-[3]" />
                  )}
                </span>
                <span className={item.inStock ? "" : "line-through"}>
                  {item.name}
                </span>
              </button>
              {!item.isDefault && (
                <button
                  type="button"
                  onClick={() => onDeleteStaple(item.id)}
                  className="pr-2.5 pl-1 py-2 text-slate-400 hover:text-red-600 cursor-pointer"
                  aria-label={`Fjern basisvare ${item.name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add custom permanent staple */}
        <form
          onSubmit={handleAddStapleSubmit}
          className="flex gap-2 pt-2 border-t border-[#ecece6]"
        >
          <input
            type="text"
            value={stapleInput}
            onChange={(e) => setStapleInput(e.target.value)}
            placeholder="Tilføj egen fast basisvare (f.eks. havregryn)..."
            className="flex-1 bg-[#fbfbf9] border border-[#d8d8d0] rounded-full px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5A5A40]"
            maxLength={35}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#f5f5f0] hover:bg-[#e8e8df] text-[#5A5A40] font-bold text-sm rounded-full border border-[#d8d8d0] transition-colors cursor-pointer shrink-0"
          >
            + Basis
          </button>
        </form>
      </div>
    </div>
  );
}
