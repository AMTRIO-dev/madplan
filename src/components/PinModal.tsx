/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Lock, X } from "lucide-react";

interface PinModalProps {
  isOpen: boolean;
  errorMessage?: string;
  onSubmit: (pin: string) => Promise<void>;
  onClose: () => void;
}

export default function PinModal({
  isOpen,
  errorMessage,
  onSubmit,
  onClose,
}: PinModalProps) {
  const [pin, setPin] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit(pin.trim());
      setPin("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-[#ecece6] shadow-xl space-y-4 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
          aria-label="Luk"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#5A5A40]/10 text-[#5A5A40] rounded-2xl">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif italic font-bold text-[#5A5A40]">
              Indtast familie-kode
            </h3>
            <p className="text-xs text-slate-500">
              Skal kun indtastes én gang på denne telefon.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="F.eks. 1234"
            autoFocus
            className="w-full text-center tracking-[0.4em] text-2xl font-bold bg-[#fbfbf9] border-2 border-[#d8d8d0] rounded-2xl py-3 px-4 focus:outline-none focus:border-[#5A5A40]"
          />

          {errorMessage && (
            <p className="text-xs text-red-600 font-semibold text-center">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !pin.trim()}
            className="w-full py-3 bg-[#FF6321] hover:bg-[#e05210] disabled:opacity-50 text-white font-bold rounded-full transition-colors cursor-pointer"
          >
            {submitting ? "Tjekker kode..." : "Gem kode og fortsæt"}
          </button>
        </form>
      </div>
    </div>
  );
}
