/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import "dotenv/config";
import express from "express";
import offersHandler from "../api/offers";
import pinStatusHandler from "../api/pin-status";
import scanFridgeHandler from "../api/scan-fridge";
import mealplanHandler from "../api/mealplan";
import swapDayHandler from "../api/swap-day";

const app = express();
const PORT = Number(process.env.API_PORT || 3001);

app.use(express.json({ limit: "20mb" }));

app.all("/api/offers", (req, res) => offersHandler(req as never, res as never));
app.all("/api/pin-status", (req, res) =>
  pinStatusHandler(req as never, res as never)
);
app.all("/api/scan-fridge", (req, res) =>
  scanFridgeHandler(req as never, res as never)
);
app.all("/api/mealplan", (req, res) =>
  mealplanHandler(req as never, res as never)
);
app.all("/api/swap-day", (req, res) =>
  swapDayHandler(req as never, res as never)
);

app.listen(PORT, () => {
  console.log(`[Mors Madplan API] Kører lokalt på http://localhost:${PORT}`);
});
