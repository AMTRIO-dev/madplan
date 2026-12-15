/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MealPlanDay, ShoppingListItem, Offer } from "./types";
import { getPantryItems } from "./storage";
import { MOCK_OFFERS } from "./mockData";

export function generateShoppingList(
  mealPlan: MealPlanDay[],
  offers: Offer[] = MOCK_OFFERS
): ShoppingListItem[] {
  // 1. Get current pantry items to filter out
  const pantry = getPantryItems();
  const pantryNamesLower = pantry.map(item => item.name.toLowerCase().trim());
  
  // 2. Extract and unique-ify all ingredients from the meal plan recipes
  const neededIngredients = new Set<string>();
  for (const day of mealPlan) {
    for (const ingredient of day.recipe.ingredients) {
      neededIngredients.add(ingredient.trim());
    }
  }

  // 3. Filter out ingredients already present in the pantry
  const filteredIngredients = Array.from(neededIngredients).filter(ing => {
    const ingLower = ing.toLowerCase();
    // Case-insensitive direct match or parts match (e.g., "kartofler" matches "Danske Kartofler")
    return !pantryNamesLower.some(pantryName => 
      ingLower === pantryName || 
      ingLower.includes(pantryName) || 
      pantryName.includes(ingLower)
    );
  });

  // 4. Match with offers to group by store or get offer price
  const shoppingList: ShoppingListItem[] = filteredIngredients.map((item, index) => {
    const itemLower = item.toLowerCase();
    
    // Find best matching offer
    let bestOffer: Offer | null = null;
    for (const off of offers) {
      const offTitleLower = off.title.toLowerCase();
      if (offTitleLower.includes(itemLower) || itemLower.includes(offTitleLower)) {
        bestOffer = off;
        break; // prioritize first found offer match
      }
    }

    if (bestOffer) {
      return {
        id: `shop-${index}-${itemLower.replace(/\s+/g, "-")}`,
        name: item,
        store: bestOffer.store,
        storeName: bestOffer.storeName,
        checked: false,
        estimatedPrice: bestOffer.price ?? undefined
      };
    } else {
      // General item (no current offer)
      return {
        id: `shop-${index}-${itemLower.replace(/\s+/g, "-")}`,
        name: item,
        checked: false,
        estimatedPrice: 15 // Default placeholder estimated price for unmatched ingredients
      };
    }
  });

  return shoppingList;
}
