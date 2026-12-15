/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Offer } from "../../types";
import { MOCK_OFFERS } from "../../mockData";

/**
 * Henter ugens tilbud fra REMA 1000.
 * 
 * TODO: For at lave rigtig automatisk tilbudshentning, skal denne funktion:
 * 1. Kalde REMA 1000's interne REST-API (f.eks. tilbudsavis eller søge-API) eller
 * 2. Læse og parse det rå HTML-indhold fra https://rema1000.dk/avis ved hjælp af f.eks. Cheerio eller Puppeteer, eller
 * 3. Integrere med en åben tilbuds-aggregator som f.eks. salling-group eller tilbuds-API'er.
 */
export async function fetchRemaOffers(): Promise<Offer[]> {
  console.log("Henter REMA 1000 tilbud (Prototype Mock)...");
  
  // Simulerer netværksforsinkelse for at gøre prototypen troværdig
  await new Promise((resolve) => setTimeout(resolve, 350));
  
  // Returnerer mock-data der tilhører REMA 1000
  return MOCK_OFFERS.filter(offer => offer.store === "rema");
}
