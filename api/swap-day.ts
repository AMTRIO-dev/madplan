/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { IncomingMessage, ServerResponse } from "http";
import { checkRateLimit, verifyPin } from "../server/auth";
import { swapMealPlanDay } from "../server/gemini";
import { getHaarbyOffers } from "../server/offers";
import type {
  FridgeItem,
  MealPlanData,
  Offer,
  StapleItem,
} from "../src/lib/types";

interface VercelReq extends IncomingMessage {
  body?: {
    dayName?: string;
    currentPlan?: MealPlanData;
    offers?: Offer[];
    fridgeItems?: FridgeItem[];
    staples?: StapleItem[];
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

  const rate = checkRateLimit(req, "swap-day", 30);
  if (!rate.ok) {
    return res.status(429).json({
      error: `For mange udskiftninger på kort tid. Prøv igen om ${rate.retryAfterSec} sek.`,
    });
  }

  try {
    const body = req.body || {};
    if (!body.dayName || !body.currentPlan) {
      return res
        .status(400)
        .json({ error: "Mangler dag eller nuværende madplan." });
    }

    let offers = Array.isArray(body.offers) ? body.offers : [];
    if (offers.length === 0) {
      try {
        const live = await getHaarbyOffers();
        offers = live.offers;
      } catch (e) {
        console.warn("Kunne ikke hente live tilbud ved dag-udskiftning:", e);
      }
    }

    const result = await swapMealPlanDay({
      dayName: body.dayName,
      currentPlan: body.currentPlan,
      offers,
      fridgeItems: Array.isArray(body.fridgeItems) ? body.fridgeItems : [],
      staples: Array.isArray(body.staples) ? body.staples : [],
    });

    return res.status(200).json(result);
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Kunne ikke udskifte dagen lige nu.";
    console.error("[/api/swap-day] Fejl:", message);
    return res.status(500).json({ error: message });
  }
}
