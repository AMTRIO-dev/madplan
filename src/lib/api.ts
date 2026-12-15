/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  FridgeItem,
  MealPlanData,
  MealPlanPreferences,
  Offer,
  OffersResponse,
  ScannedFridgeItem,
  ShoppingListItem,
  StapleItem,
} from "./types";
import { getSavedPin } from "./storage";

export class PinRequiredError extends Error {
  constructor(message = "Indtast familie-koden for at fortsætte.") {
    super(message);
    this.name = "PinRequiredError";
  }
}

function buildHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const pin = getSavedPin();
  if (pin) {
    headers["X-App-Pin"] = pin;
  }
  return headers;
}

async function handleApiResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && data?.pinRequired) {
    throw new PinRequiredError(data.error || "Forkert familie-kode.");
  }
  if (!res.ok) {
    throw new Error(data?.error || `Serverfejl (HTTP ${res.status})`);
  }
  return data as T;
}

export async function fetchLiveOffers(forceRefresh = false): Promise<OffersResponse> {
  const url = forceRefresh ? "/api/offers?refresh=true" : "/api/offers";
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  return handleApiResponse<OffersResponse>(res);
}

export async function checkPinStatus(): Promise<{ pinRequired: boolean }> {
  const res = await fetch("/api/pin-status");
  if (!res.ok) return { pinRequired: false };
  return (await res.json()) as { pinRequired: boolean };
}

export async function verifyFamilyPin(pin: string): Promise<boolean> {
  const res = await fetch("/api/pin-status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin }),
  });
  return res.ok;
}

export async function scanFridgeImagesApi(
  images: Array<{ base64: string; mimeType: string }>
): Promise<ScannedFridgeItem[]> {
  const res = await fetch("/api/scan-fridge", {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify({ images }),
  });
  const data = await handleApiResponse<{ items: ScannedFridgeItem[] }>(res);
  return data.items || [];
}

export async function generateAiMealPlanApi(payload: {
  offers: Offer[];
  fridgeItems: FridgeItem[];
  staples: StapleItem[];
  preferences: MealPlanPreferences;
}): Promise<{ plan: MealPlanData; shoppingList: ShoppingListItem[] }> {
  const res = await fetch("/api/mealplan", {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  return handleApiResponse<{ plan: MealPlanData; shoppingList: ShoppingListItem[] }>(
    res
  );
}

export async function swapMealPlanDayApi(payload: {
  dayName: string;
  currentPlan: MealPlanData;
  offers: Offer[];
  fridgeItems: FridgeItem[];
  staples: StapleItem[];
}): Promise<{ updatedPlan: MealPlanData; shoppingList: ShoppingListItem[] }> {
  const res = await fetch("/api/swap-day", {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });
  return handleApiResponse<{
    updatedPlan: MealPlanData;
    shoppingList: ShoppingListItem[];
  }>(res);
}
