/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Offer } from "../../types";
import { MOCK_OFFERS } from "../../mockData";

/**
 * Henter ugens tilbud fra Netto.
 * 
 * TODO: For at lave rigtig automatisk tilbudshentning, skal denne funktion:
 * 1. Forbinde til Salling Groups officielle udvikler-API (Salling Group API har endpoints til Netto tilbudsaviser)
 * 2. Alternativt scrape https://netto.dk/netto-avisen/ efter tilbudsdokumenter eller
 * 3. Indlæse JSON-feed som bruges af Salling Group/Netto-appen på mobilen.
 */
export async function fetchNettoOffers(): Promise<Offer[]> {
  console.log("Henter Netto tilbud (Prototype Mock)...");
  
  // Simulerer netværksforsinkelse
  await new Promise((resolve) => setTimeout(resolve, 300));
  
  return MOCK_OFFERS.filter(offer => offer.store === "netto");
}
