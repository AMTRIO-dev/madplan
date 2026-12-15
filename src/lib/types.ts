/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type StoreId = "rema" | "netto" | "superbrugsen";

export type OfferCategory =
  | "kød"
  | "grønt"
  | "mejeri"
  | "brød"
  | "kolonial"
  | "frost"
  | "andet";

export interface Offer {
  id: string;
  store: StoreId;
  storeName: string;
  title: string;
  description?: string;
  price: number | null;
  unitPrice?: string;
  quantityLabel?: string;
  category: OfferCategory;
  validFrom: string;
  validTo: string;
  isUpcoming?: boolean;
  requiresMembership: boolean;
  sourceUrl: string;
  imageUrl?: string;
}

export interface OffersResponse {
  offers: Offer[];
  fetchedAt: string;
  location: string;
  source: "live" | "fallback";
  counts: Record<StoreId, number>;
}

export interface StapleItem {
  id: string;
  name: string;
  category: "køleskab" | "tørvarer" | "krydderi";
  inStock: boolean;
  isDefault?: boolean;
}

export interface FridgeItem {
  id: string;
  name: string;
  quantity?: string;
  source: "manual" | "photo";
  addedAt: string;
}

export interface ScannedFridgeItem {
  name: string;
  quantity?: string;
  confidence?: "høj" | "middel" | "lav";
  selected: boolean;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  status: "fridge" | "staple" | "buy";
  matchedOfferId?: string;
  store?: StoreId;
  storeName?: string;
  estimatedPrice?: number;
}

export interface MealPlanRecipe {
  id: string;
  title: string;
  description: string;
  timeMinutes: number;
  servings: number;
  difficulty: "nem" | "middel" | "svær";
  estimatedPrice: number;
  isLeftoverDay?: boolean;
  leftoverFromDay?: string;
  ingredients: RecipeIngredient[];
  steps: string[];
}

export interface MealPlanDay {
  day: string;
  recipe: MealPlanRecipe;
  usedOffers: Offer[];
  usedFridgeItems: string[];
  usedStaples: string[];
}

export interface ShoppingListItem {
  id: string;
  name: string;
  amount?: string;
  store?: StoreId;
  storeName?: string;
  offerTitle?: string;
  checked: boolean;
  estimatedPrice?: number;
}

export interface PersonalListItem {
  id: string;
  name: string;
  checked: boolean;
  addedAt: string;
}

export interface MealPlanPreferences {
  daysCount: number;
  servings: number;
  includeLeftovers: boolean;
  note?: string;
}

export interface MealPlanData {
  id: string;
  createdAt: string;
  daysCount: number;
  servings: number;
  includeLeftovers: boolean;
  chosenStores: StoreId[];
  storeStrategyNote: string;
  totalEstimatedCost: number;
  days: MealPlanDay[];
  usedAi: boolean;
}
