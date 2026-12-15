/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PantryItem, MealPlanDay, ShoppingListItem } from "./types";

const PANTRY_KEY = "mors_madplan_pantry";
const MEALPLAN_KEY = "mors_madplan_mealplan";
const SHOPPING_LIST_KEY = "mors_madplan_shopping_list";

const DEFAULT_PANTRY: PantryItem[] = [
  { id: "pantry-1", name: "Æg" },
  { id: "pantry-2", name: "Kartofler" },
  { id: "pantry-3", name: "Løg" },
  { id: "pantry-4", name: "Ris" }
];

export function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getPantryItems(): PantryItem[] {
  if (!isBrowser()) return DEFAULT_PANTRY;
  try {
    const raw = localStorage.getItem(PANTRY_KEY);
    if (!raw) {
      // First-time setup
      localStorage.setItem(PANTRY_KEY, JSON.stringify(DEFAULT_PANTRY));
      return DEFAULT_PANTRY;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error("Fejl ved hentning af pantry fra localStorage:", error);
    return DEFAULT_PANTRY;
  }
}

export function savePantryItems(items: PantryItem[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(PANTRY_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Fejl ved gemning af pantry i localStorage:", error);
  }
}

export function getMealPlan(): MealPlanDay[] | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(MEALPLAN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error("Fejl ved hentning af madplan fra localStorage:", error);
    return null;
  }
}

export function saveMealPlan(plan: MealPlanDay[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(MEALPLAN_KEY, JSON.stringify(plan));
  } catch (error) {
    console.error("Fejl ved gemning af madplan i localStorage:", error);
  }
}

export function getShoppingList(): ShoppingListItem[] | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(SHOPPING_LIST_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error("Fejl ved hentning af indkøbsliste fra localStorage:", error);
    return null;
  }
}

export function saveShoppingList(items: ShoppingListItem[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Fejl ved gemning af indkøbsliste i localStorage:", error);
  }
}

export function resetDemoData(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(PANTRY_KEY);
    localStorage.removeItem(MEALPLAN_KEY);
    localStorage.removeItem(SHOPPING_LIST_KEY);
    // Reload items to trigger defaults
    localStorage.setItem(PANTRY_KEY, JSON.stringify(DEFAULT_PANTRY));
  } catch (error) {
    console.error("Fejl ved nulstilling af demo data:", error);
  }
}
