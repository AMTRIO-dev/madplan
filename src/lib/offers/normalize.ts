/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Offer } from "../types";
import { fetchRemaOffers } from "./sources/rema";
import { fetchNettoOffers } from "./sources/netto";
import { fetchBrugsenOffers } from "./sources/brugsen";

/**
 * Samler og normaliserer tilbud på tværs af alle butikker.
 * 
 * TODO: Her kan du tilføje datarensning og ensretning, f.eks.:
 * - Fjerne ulovlige tegn i navne
 * - Konvertere priser til ensartede formater (f.eks. øre eller kr med decimaler)
 * - Mappe butiksspecifikke kategorier til vores standard kategorisæt
 */
export async function fetchAllOffers(): Promise<Offer[]> {
  try {
    const [rema, netto, brugsen] = await Promise.all([
      fetchRemaOffers(),
      fetchNettoOffers(),
      fetchBrugsenOffers()
    ]);

    // Slå dem sammen til én samlet liste
    const combined = [...rema, ...netto, ...brugsen];

    // Eksempel på simpel datering/normalisering
    return combined.map(offer => {
      return {
        ...offer,
        // Sørg for at storeName og titler har pæn formatering
        title: offer.title.trim(),
        storeName: offer.storeName.trim()
      };
    });
  } catch (error) {
    console.error("Fejl i fetchAllOffers tilbuddene kunne ikke hentes:", error);
    // Returner tom liste eller fallback for at undgå at hele appen crasher
    return [];
  }
}
