/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { IncomingMessage, ServerResponse } from "http";
import { checkRateLimit, verifyPin } from "../server/auth";
import { scanFridgePhotos } from "../server/gemini";

interface VercelReq extends IncomingMessage {
  body?: {
    images?: Array<{ base64: string; mimeType: string }>;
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

  const rate = checkRateLimit(req, "scan-fridge", 20);
  if (!rate.ok) {
    return res.status(429).json({
      error: `For mange scanninger lige nu. Prøv igen om ${rate.retryAfterSec} sek.`,
    });
  }

  try {
    const images = req.body?.images;
    if (!Array.isArray(images) || images.length === 0) {
      return res
        .status(400)
        .json({ error: "Vedhæft mindst ét billede af køleskabet." });
    }

    const items = await scanFridgePhotos(images);
    return res.status(200).json({ items });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Kunne ikke analysere billedet.";
    console.error("[/api/scan-fridge] Fejl:", message);
    return res.status(500).json({ error: message });
  }
}
