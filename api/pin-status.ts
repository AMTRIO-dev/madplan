/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { IncomingMessage, ServerResponse } from "http";
import { isPinRequired, verifyPin } from "../server/auth";

interface VercelReq extends IncomingMessage {
  body?: { pin?: string };
}

interface VercelRes extends ServerResponse {
  status(code: number): VercelRes;
  json(data: unknown): void;
}

export default function handler(req: VercelReq, res: VercelRes) {
  if (req.method === "GET") {
    return res.status(200).json({ pinRequired: isPinRequired() });
  }

  if (req.method === "POST") {
    const pin = req.body?.pin;
    const check = verifyPin({
      headers: {
        ...req.headers,
        "x-app-pin": pin ?? (req.headers["x-app-pin"] as string | undefined),
      },
    });
    return res.status(check.ok ? 200 : 401).json({
      ok: check.ok,
      pinRequired: isPinRequired(),
      error: check.error,
    });
  }

  return res.status(405).json({ error: "Metode ikke tilladt." });
}
