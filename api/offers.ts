/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { IncomingMessage, ServerResponse } from "http";
import { getHaarbyOffers } from "../server/offers";

interface VercelReq extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
}

interface VercelRes extends ServerResponse {
  status(code: number): VercelRes;
  json(data: unknown): void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Kun GET er tilladt." });
  }

  try {
    const forceRefresh = req.query?.refresh === "true";
    const data = await getHaarbyOffers(forceRefresh);

    res.setHeader(
      "Cache-Control",
      forceRefresh
        ? "no-store"
        : "public, s-maxage=14400, stale-while-revalidate=86400"
    );
    return res.status(200).json(data);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Ukendt fejl ved tilbudshentning";
    console.error("[/api/offers] Fejl:", message);
    return res.status(502).json({ error: message });
  }
}
