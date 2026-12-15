/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Offer, PantryItem, Recipe, MealPlanDay } from "./types";

const DANISH_DAYS = [
  "Mandag",
  "Tirsdag",
  "Onsdag",
  "Torsdag",
  "Fredag",
  "Lørdag",
  "Søndag"
];

/**
 * Checks if a recipe uses a specific offer.
 * Matches by exact ingredient name inclusion or category overlaps.
 */
function findMatchingOffersForRecipe(recipe: Recipe, offers: Offer[]): Offer[] {
  const matched: Offer[] = [];
  
  for (const offer of offers) {
    const offerTitleLower = offer.title.toLowerCase();
    
    // Match based on specific recipe ingredients (e.g., "Kartofler" vs "Danske Nye Kartofler")
    const matchesIngredient = recipe.ingredients.some(ing => {
      const ingLower = ing.toLowerCase();
      return offerTitleLower.includes(ingLower) || ingLower.includes(offerTitleLower);
    });

    // Match based on category overlap (e.g., offer is "kød" and recipe uses "kød")
    const matchesCategory = recipe.usesOfferCategories.some(cat => 
      cat.toLowerCase() === offer.category.toLowerCase()
    );

    if (matchesIngredient || matchesCategory) {
      matched.push(offer);
    }
  }

  return matched;
}

/**
 * Checks which pantry items are used by the recipe.
 */
function findMatchingPantryItemsForRecipe(recipe: Recipe, pantry: PantryItem[]): PantryItem[] {
  const matched: PantryItem[] = [];
  
  for (const item of pantry) {
    const itemNameLower = item.name.toLowerCase();
    const isUsed = recipe.ingredients.some(ing => {
      const ingLower = ing.toLowerCase();
      return ingLower.includes(itemNameLower) || itemNameLower.includes(ingLower);
    });
    
    if (isUsed) {
      matched.push(item);
    }
  }
  
  return matched;
}

export function generateMealPlan(
  offers: Offer[],
  pantryItems: PantryItem[],
  recipes: Recipe[]
): MealPlanDay[] {
  // Score each recipe
  const scoredRecipes = recipes.map(recipe => {
    let score = 0;
    
    // Find matching offers
    const usedOffers = findMatchingOffersForRecipe(recipe, offers);
    const hasOffer = usedOffers.length > 0;
    if (hasOffer) {
      score += 3; // +3 if using active offers
    }
    
    // Find matching pantry elements
    const usedPantryItems = findMatchingPantryItemsForRecipe(recipe, pantryItems);
    const hasPantry = usedPantryItems.length > 0;
    if (hasPantry) {
      score += 2; // +2 if using existing pantry ingredients
    }
    
    // Easy difficulty
    if (recipe.difficulty === "nem") {
      score += 1; // +1 if easy
    }
    
    // Cheap price under 40 kr
    if (recipe.estimatedPrice < 40) {
      score += 1; // +1 if under 40 kr
    }

    return {
      recipe,
      score,
      usedOffers,
      usedPantryItems
    };
  });

  // Sort recipes by score (highest first)
  // To make it dynamic and less repetitive, we can add a very minor random noise, e.g., ±0.1, or stable sort. Let's do a stable sort.
  scoredRecipes.sort((a, b) => b.score - a.score);

  // We need to select 7 unique recipes
  // If we have less than 7 recipes, we might have to reuse, but we have 10 mock recipes, so we can pick 7 unique ones.
  const selected: typeof scoredRecipes = [];
  const selectedRecipeIds = new Set<string>();

  for (const scored of scoredRecipes) {
    if (selected.length >= 7) break;
    if (!selectedRecipeIds.has(scored.recipe.id)) {
      selected.push(scored);
      selectedRecipeIds.add(scored.recipe.id);
    }
  }

  // If we still need more to reach 7, allow duplicates
  while (selected.length < 7 && recipes.length > 0) {
    const fallbackRecipe = scoredRecipes[selected.length % scoredRecipes.length];
    selected.push(fallbackRecipe);
  }

  // Let's shuffle / distribute them nicely so same category (e.g. kød) is not strictly grouped together.
  // Map to the 7 Danish days
  const mealPlan: MealPlanDay[] = DANISH_DAYS.map((day, index) => {
    const item = selected[index] || scoredRecipes[0];
    
    // Filter offers to unique stores to keep clean or keep the best offer per store
    const uniqueOffers: Offer[] = [];
    const seenOffers = new Set<string>();
    for (const off of item.usedOffers) {
      if (!seenOffers.has(off.id)) {
        uniqueOffers.push(off);
        seenOffers.add(off.id);
      }
    }

    return {
      day,
      recipe: item.recipe,
      usedOffers: uniqueOffers,
      usedPantryItems: item.usedPantryItems
    };
  });

  return mealPlan;
}
