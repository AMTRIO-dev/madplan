/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  FridgeItem,
  MealPlanData,
  MealPlanPreferences,
  PersonalListItem,
  ShoppingListItem,
  StapleItem,
} from "./types";

const STAPLES_KEY = "mors_madplan_staples_v2";
const FRIDGE_KEY = "mors_madplan_fridge_v2";
const MEALPLAN_KEY = "mors_madplan_plan_v2";
const SHOPPING_LIST_KEY = "mors_madplan_shopping_v2";
const PERSONAL_LIST_KEY = "mors_madplan_personal_list_v2";
const PREFS_KEY = "mors_madplan_prefs_v2";
const PIN_KEY = "mors_madplan_pin";

export const DEFAULT_STAPLES: StapleItem[] = [
  { id: "staple-smor", name: "Smør", category: "køleskab", inStock: true, isDefault: true },
  { id: "staple-aeg", name: "Æg", category: "køleskab", inStock: true, isDefault: true },
  { id: "staple-maelk", name: "Mælk", category: "køleskab", inStock: true, isDefault: true },
  { id: "staple-log", name: "Løg", category: "tørvarer", inStock: true, isDefault: true },
  { id: "staple-hvidlog", name: "Hvidløg", category: "tørvarer", inStock: true, isDefault: true },
  { id: "staple-kartofler", name: "Kartofler", category: "tørvarer", inStock: true, isDefault: true },
  { id: "staple-ris", name: "Ris", category: "tørvarer", inStock: true, isDefault: true },
  { id: "staple-pasta", name: "Pasta", category: "tørvarer", inStock: true, isDefault: true },
  { id: "staple-mel", name: "Hvedemel", category: "tørvarer", inStock: true, isDefault: true },
  { id: "staple-olie", name: "Madolie", category: "tørvarer", inStock: true, isDefault: true },
  { id: "staple-sukker", name: "Sukker", category: "tørvarer", inStock: true, isDefault: true },
  { id: "staple-salt-peber", name: "Salt & peber", category: "krydderi", inStock: true, isDefault: true },
  { id: "staple-bouillon", name: "Bouillon", category: "krydderi", inStock: true, isDefault: true },
  { id: "staple-ketchup", name: "Ketchup / sennep", category: "køleskab", inStock: true, isDefault: true },
];

export const DEFAULT_PREFS: MealPlanPreferences = {
  daysCount: 7,
  servings: 2,
  includeLeftovers: true,
  note: "",
};

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.error(`Fejl ved læsning af ${key}:`, err);
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Fejl ved gemning af ${key}:`, err);
  }
}

export function getStaples(): StapleItem[] {
  if (!isBrowser()) return DEFAULT_STAPLES;
  const raw = localStorage.getItem(STAPLES_KEY);
  if (!raw) {
    writeJson(STAPLES_KEY, DEFAULT_STAPLES);
    return DEFAULT_STAPLES;
  }
  return readJson<StapleItem[]>(STAPLES_KEY, DEFAULT_STAPLES);
}

export function saveStaples(items: StapleItem[]): void {
  writeJson(STAPLES_KEY, items);
}

export function getFridgeItems(): FridgeItem[] {
  return readJson<FridgeItem[]>(FRIDGE_KEY, []);
}

export function saveFridgeItems(items: FridgeItem[]): void {
  writeJson(FRIDGE_KEY, items);
}

export function getMealPlan(): MealPlanData | null {
  return readJson<MealPlanData | null>(MEALPLAN_KEY, null);
}

export function saveMealPlan(plan: MealPlanData | null): void {
  if (!isBrowser()) return;
  if (!plan) {
    localStorage.removeItem(MEALPLAN_KEY);
    return;
  }
  writeJson(MEALPLAN_KEY, plan);
}

export function getShoppingList(): ShoppingListItem[] {
  return readJson<ShoppingListItem[]>(SHOPPING_LIST_KEY, []);
}

export function saveShoppingList(items: ShoppingListItem[]): void {
  writeJson(SHOPPING_LIST_KEY, items);
}

export function getPersonalList(): PersonalListItem[] {
  return readJson<PersonalListItem[]>(PERSONAL_LIST_KEY, []);
}

export function savePersonalList(items: PersonalListItem[]): void {
  writeJson(PERSONAL_LIST_KEY, items);
}

export function getPreferences(): MealPlanPreferences {
  return {
    ...DEFAULT_PREFS,
    ...readJson<Partial<MealPlanPreferences>>(PREFS_KEY, {}),
  };
}

export function savePreferences(prefs: MealPlanPreferences): void {
  writeJson(PREFS_KEY, prefs);
}

export function getSavedPin(): string {
  if (!isBrowser()) return "";
  return localStorage.getItem(PIN_KEY) || "";
}

export function savePin(pin: string): void {
  if (!isBrowser()) return;
  if (pin.trim()) {
    localStorage.setItem(PIN_KEY, pin.trim());
  } else {
    localStorage.removeItem(PIN_KEY);
  }
}

export function resetAllAppData(): void {
  if (!isBrowser()) return;
  localStorage.setItem(STAPLES_KEY, JSON.stringify(DEFAULT_STAPLES));
  localStorage.removeItem(FRIDGE_KEY);
  localStorage.removeItem(MEALPLAN_KEY);
  localStorage.removeItem(SHOPPING_LIST_KEY);
  localStorage.removeItem(PREFS_KEY);
  // Note: personal list & saved PIN are preserved unless explicitly cleared
}
