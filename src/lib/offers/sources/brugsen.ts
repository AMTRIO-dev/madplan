/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Offer } from "../../types";
import { MOCK_OFFERS } from "../../mockData";

/**
 * Henter ugens tilbud fra Brugsen (Coop).
 * 
 * TODO: For at lave rigtig automatisk tilbudshentning, skal denne funktion:
 * 1. Forbinde til Coop Danmarks API'er, som bruges af Coop-appen/Brugsen til at vise ugetilbud, eller
 * 2. Læse og parse tilbudsavis-dataen fra Coop PDF'en på https://brugsen.coop.dk/avis-pdf/ eller
 * 3. Hente kampagne-API'et fra Coop Danmarks offentlige hjemmeside.
 */
export async function fetchBrugsenOffers(): Promise<Offer[]> {
  console.log("Henter Brugsen tilbud (Prototype Mock)...");
  
  // Simulerer netværksforsinkelse
  await new Promise((resolve) => setTimeout(resolve, 400));
  
  return MOCK_OFFERS.filter(offer => offer.store === "brugsen");
}
