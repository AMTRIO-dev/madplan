/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Offer {
  id: string;
  store: "rema" | "netto" | "brugsen";
  storeName: string;
  title: string;
  price: number | null;
  unitPrice?: string;
  category: "kød" | "grønt" | "mejeri" | "brød" | "kolonial" | "frost" | "andet";
  validFrom: string;
  validTo: string;
  requiresMembership: boolean;
  sourceUrl: string;
  imageUrl?: string;
}

export interface PantryItem {
  id: string;
  name: string;
  quantity?: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: string[]; // List of required human-readable ingredients
  categories: string[];  // matching offer categories or general categories
  timeMinutes: number;
  difficulty: "nem" | "middel" | "svær";
  estimatedPrice: number;
  usesOfferCategories: string[]; // e.g. ["kød", "grønt"] to match with active offers
}

export interface MealPlanDay {
  day: string;
  recipe: Recipe;
  usedOffers: Offer[];
  usedPantryItems: PantryItem[];
}

export interface ShoppingListItem {
  id: string;
  name: string;
  store?: "rema" | "netto" | "brugsen";
  storeName?: string;
  checked: boolean;
  estimatedPrice?: number;
}
