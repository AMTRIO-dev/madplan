/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { IncomingMessage, ServerResponse } from "http";
import { checkRateLimit, verifyPin } from "../server/auth";
import { generateAiMealPlan } from "../server/gemini";
import { getHaarbyOffers } from "../server/offers";
import type {
  FridgeItem,
  MealPlanPreferences,
  Offer,
  StapleItem,
} from "../src/lib/types";

interface VercelReq extends IncomingMessage {
  body?: {
    offers?: Offer[];
    fridgeItems?: FridgeItem[];
    staples?: StapleItem[];
    preferences?: MealPlanPreferences;
  };
}

interface VercelRes extends ServerResponse {
  status(code: number): VercelRes;
  json(data: unknown): void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Kun POST er tilladt." });
  }

  const pinCheck = verifyPin(req);
  if (!pinCheck.ok) {
    return res.status(401).json({ error: pinCheck.error, pinRequired: true });
  }

  const rate = checkRateLimit(req, "mealplan", 15);
  if (!rate.ok) {
    return res.status(429).json({
      error: `For mange madplaner på kort tid. Prøv igen om ${rate.retryAfterSec} sek.`,
    });
  }

  try {
    const body = req.body || {};
    let offers = Array.isArray(body.offers) ? body.offers : [];

    if (offers.length === 0) {
      try {
        const live = await getHaarbyOffers();
        offers = live.offers;
      } catch (e) {
        console.warn("Kunne ikke hente live tilbud under madplan-generering:", e);
      }
    }

    const result = await generateAiMealPlan({
      offers,
      fridgeItems: Array.isArray(body.fridgeItems) ? body.fridgeItems : [],
      staples: Array.isArray(body.staples) ? body.staples : [],
      preferences: body.preferences || {
        daysCount: 7,
        servings: 2,
        includeLeftovers: true,
      },
    });

    return res.status(200).json(result);
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Kunne ikke generere madplan lige nu.";
    console.error("[/api/mealplan] Fejl:", message);
    return res.status(500).json({ error: message });
  }
}
