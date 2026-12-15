/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { OffersResponse } from "../types";
import { fetchLiveOffers } from "../api";
import { FALLBACK_OFFERS } from "../mockData";

export async function fetchAllOffers(forceRefresh = false): Promise<OffersResponse> {
  try {
    const live = await fetchLiveOffers(forceRefresh);
    if (live && Array.isArray(live.offers) && live.offers.length > 0) {
      return live;
    }
  } catch (error) {
    console.warn("Live tilbudshentning fejlede, bruger lokal fallback:", error);
  }

  return {
    offers: FALLBACK_OFFERS,
    fetchedAt: new Date().toISOString(),
    location: "5683 Haarby",
    source: "fallback",
    counts: {
      rema: FALLBACK_OFFERS.filter((o) => o.store === "rema").length,
      netto: FALLBACK_OFFERS.filter((o) => o.store === "netto").length,
      superbrugsen: FALLBACK_OFFERS.filter((o) => o.store === "superbrugsen").length,
    },
  };
}
