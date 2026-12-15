/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from "react";
import { Offer, PantryItem, Recipe, MealPlanDay, ShoppingListItem } from "./lib/types";
import { MOCK_RECIPES, MOCK_OFFERS } from "./lib/mockData";
import { fetchAllOffers } from "./lib/offers/normalize";
import * as storage from "./lib/storage";
import { generateMealPlan } from "./lib/mealplan";
import { generateShoppingList } from "./lib/shoppingList";

// Core UI Components
import AppHeader from "./components/AppHeader";
import BottomNav from "./components/BottomNav";
import OfferCard from "./components/OfferCard";
import PantryManager from "./components/PantryManager";
import MealPlanCard from "./components/MealPlanCard";
import ShoppingList from "./components/ShoppingList";

// Icons specifically for the home page actions
import { Tag, Refrigerator, Calendar, ShoppingCart, Sparkles, Heart, Trash2, RotateCcw } from "lucide-react";

type ViewType = "home" | "offers" | "pantry" | "mealplan" | "shopping-list";

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>("home");
  const [offers, setOffers] = useState<Offer[]>(MOCK_OFFERS); // backup is static mockData
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [mealPlan, setMealPlan] = useState<MealPlanDay[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingOffers, setIsLoadingOffers] = useState(false);

  // Load initial data on mount
  useEffect(() => {
    // 1. Load offers asynchronously (simulating real scraping loading)
    setIsLoadingOffers(true);
    fetchAllOffers()
      .then((data) => {
        if (data && data.length > 0) {
          setOffers(data);
        }
      })
      .catch((err) => console.log("Kunne ikke indlæse friske tilbud, bruger mock:", err))
      .finally(() => setIsLoadingOffers(false));

    // 2. Load pantry items from storage
    const storedPantry = storage.getPantryItems();
    setPantryItems(storedPantry);

    // 3. Load existing meal plan from storage
    const storedMealPlan = storage.getMealPlan();
    if (storedMealPlan) {
      setMealPlan(storedMealPlan);
    }

    // 4. Load existing shopping list
    const storedShoppingList = storage.getShoppingList();
    if (storedShoppingList) {
      setShoppingList(storedShoppingList);
    }
  }, []);

  // Handlers for Pantry
  const handleAddPantryItem = (name: string) => {
    const newItem: PantryItem = {
      id: `pantry-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: name.trim()
    };
    const updated = [...pantryItems, newItem];
    setPantryItems(updated);
    storage.savePantryItems(updated);
  };

  const handleDeletePantryItem = (id: string) => {
    const updated = pantryItems.filter((item) => item.id !== id);
    setPantryItems(updated);
    storage.savePantryItems(updated);
  };

  const handleResetPantry = () => {
    storage.resetDemoData();
    const restarted = storage.getPantryItems();
    setPantryItems(restarted);
  };

  // Handlers for Meal Plan & Shopping List Generation
  const handleGenerateMealPlan = () => {
    setIsGenerating(true);
    
    // Simulating artificial intelligence planning logic timeout (feels professional)
    setTimeout(() => {
      const generated = generateMealPlan(offers, pantryItems, MOCK_RECIPES);
      setMealPlan(generated);
      storage.saveMealPlan(generated);

      // Generate a brand new shopping list aligned with the new plan, clearing old tickboxes
      const newShopping = generateShoppingList(generated, offers);
      setShoppingList(newShopping);
      storage.saveShoppingList(newShopping);

      setIsGenerating(false);
      // Auto redirect to see the meal plan
      setCurrentView("mealplan");
    }, 600);
  };

  // Handlers for Shopping List checkboxes
  const handleToggleShoppingItem = (id: string) => {
    const updated = shoppingList.map((item) => {
      if (item.id === id) {
        return { ...item, checked: !item.checked };
      }
      return item;
    });
    setShoppingList(updated);
    storage.saveShoppingList(updated);
  };

  const handleClearCheckedShoppingItems = () => {
    const remaining = shoppingList.filter((item) => !item.checked);
    setShoppingList(remaining);
    storage.saveShoppingList(remaining);
  };

  const handleResetShoppingList = () => {
    if (window.confirm("Vil du nulstille din indkøbsliste? Dette vil fjerne alle krydser.")) {
      const resetList = shoppingList.map((item) => ({ ...item, checked: false }));
      setShoppingList(resetList);
      storage.saveShoppingList(resetList);
    }
  };

  // App Master Reset
  const handleGlobalReset = () => {
    storage.resetDemoData();
    
    // Reset React States to fallback
    setPantryItems(storage.getPantryItems());
    setMealPlan([]);
    setShoppingList([]);
    setCurrentView("home");
  };

  // Current view rendering helper
  const renderCurrentView = () => {
    switch (currentView) {
      case "home":
        return renderHomeView();
      case "offers":
        return <OfferCard offers={offers} />;
      case "pantry":
        return (
          <PantryManager
            pantryItems={pantryItems}
            onAdd={handleAddPantryItem}
            onDelete={handleDeletePantryItem}
            onReset={handleResetPantry}
          />
        );
      case "mealplan":
        return (
          <MealPlanCard
            mealPlan={mealPlan}
            onGenerate={handleGenerateMealPlan}
            isGenerating={isGenerating}
          />
        );
      case "shopping-list":
        return (
          <ShoppingList
            items={shoppingList}
            onToggleItem={handleToggleShoppingItem}
            onClearChecked={handleClearCheckedShoppingItems}
            onResetTodoList={handleResetShoppingList}
          />
        );
      default:
        return renderHomeView();
    }
  };  // Dedicated Render for Home view as requested by user
  const renderHomeView = () => {
    return (
      <div className="space-y-6">
        {/* Mother Friendly Welcoming Section */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#ecece6] shadow-sm relative overflow-hidden">
          <div className="space-y-3.5 max-w-lg">
            <div className="flex items-center gap-1.5 text-xs text-[#FF6321] font-bold bg-[#FF6321]/10 py-1.5 px-3.5 rounded-full w-max border border-[#FF6321]/15">
              <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500" />
              <span>Særligt lavet til mor</span>
            </div>
            
            <h2 className="text-2xl sm:text-3.5xl font-serif italic text-[#5A5A40] tracking-tight leading-tight m-0 font-bold">
              Hej mor! Hvad skal vi have at spise i denne uge? ❤️
            </h2>
            
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Slip for at bruge tid på planlægning og tilbudsaviser. Med denne app har vi samlet ugens tilbud og matchet dem med dit køleskab, så du nemt kan lave ugens indkøb.
            </p>
          </div>

          {/* Decorative design details */}
          <div className="absolute top-10 right-[-2.5rem] w-32 h-32 rounded-full bg-[#5A5A40]/5 blur-3xl pointer-events-none" />
          <div className="absolute bottom-[-2rem] left-[-2rem] w-40 h-40 rounded-full bg-[#FF6321]/5 blur-3xl pointer-events-none" />
        </div>

        {/* Big tactile Navigation Buttons for elderly usability */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#5A5A40] px-1">
            Gør noget med det samme:
          </h3>

          <div className="grid grid-cols-1 gap-3.5">
            {/* Ugens Tilbud Nav Button */}
            <button
              onClick={() => setCurrentView("offers")}
              className="w-full bg-white hover:bg-[#fbfbf9] hover:border-[#5A5A40] border-2 border-[#ecece6] p-5.5 rounded-3xl flex items-center justify-between text-left shadow-2xs hover:shadow-xs transition-all active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center gap-4.5">
                <div className="p-3 bg-blue-50 text-blue-700 rounded-xl border border-blue-150">
                  <Tag className="h-7 w-7 stroke-[2]" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-base sm:text-lg text-slate-900">Se ugens tilbud</h4>
                  <p className="text-xs sm:text-sm text-slate-500">De bedste tilbud på kød, grønt og mejeri lige nu</p>
                </div>
              </div>
              <span className="text-slate-400 font-extrabold text-xl pr-1">→</span>
            </button>

            {/* Mine Ingredienser Nav Button */}
            <button
              onClick={() => setCurrentView("pantry")}
              className="w-full bg-white hover:bg-[#fbfbf9] hover:border-[#5A5A40] border-2 border-[#ecece6] p-5.5 rounded-3xl flex items-center justify-between text-left shadow-2xs hover:shadow-xs transition-all active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center gap-4.5">
                <div className="p-3 bg-emerald-50 text-emerald-805 rounded-xl border border-emerald-150">
                  <Refrigerator className="h-7 w-7 stroke-[2]" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-base sm:text-lg text-slate-900">Mine ingredienser</h4>
                  <p className="text-xs sm:text-sm text-slate-500">Optælling av varer du har stående herhjemme</p>
                </div>
              </div>
              <span className="text-slate-400 font-extrabold text-xl pr-1">→</span>
            </button>

            {/* Lav Madplan Nav Button */}
            <button
              onClick={() => setCurrentView("mealplan")}
              className="w-full bg-[#FF6321] hover:bg-[#e05210] p-5.5 rounded-3xl flex items-center justify-between text-left shadow-sm transition-all active:scale-[0.99] cursor-pointer border-2 border-[#FF6321]"
            >
              <div className="flex items-center gap-4.5 text-white">
                <div className="p-3 bg-white text-[#FF6321] rounded-2xl">
                  <Calendar className="h-7 w-7 stroke-[2.2]" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-base sm:text-lg">Lav madplan selv ★</h4>
                  <p className="text-xs sm:text-sm text-[#fbfbf9]/85 font-medium">Beregn 7 hverdagsvenlige retter ud fra dit pantry</p>
                </div>
              </div>
              <span className="text-white font-black text-xl pr-1">→</span>
            </button>
          </div>
        </div>

        {/* Real-time State Quick widgets */}
        <div className="bg-white rounded-3xl p-5 border border-[#ecece6] grid grid-cols-2 gap-4 shadow-2xs">
          <div className="text-center p-3.5 bg-[#fbfbf9] rounded-2xl border border-[#ecece6]">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#5A5A40] block mb-1">Varer indtastet</span>
            <span className="text-xl sm:text-2xl font-serif font-semibold italic text-[#5A5A40]">{pantryItems.length} varer</span>
          </div>
          <div className="text-center p-3.5 bg-[#fbfbf9] rounded-2xl border border-[#ecece6]">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#5A5A40] block mb-1">Indkøbsliste</span>
            <span className="text-xl sm:text-2xl font-serif font-semibold italic text-[#5A5A40]">
              {shoppingList.length === 0 ? "Tom" : `${shoppingList.filter(item => item.checked).length}/${shoppingList.length}`}
            </span>
          </div>
        </div>

        {/* Small warm footer signature */}
        <div className="text-center pt-2 pb-6 text-xs text-slate-400">
          Udarbejdet med kærlighed • 100% Offline-forberedt
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#fbfbf9] text-slate-900 flex flex-col font-sans">
      {/* Top Application Bar with global Reset Callback */}
      <AppHeader onReset={handleGlobalReset} />

      {/* Main Container Content */}
      <main className="flex-1 max-w-lg w-full mx-auto px-4 pt-4 pb-24 md:pb-28">
        {renderCurrentView()}
      </main>

      {/* Floating Bottom Navigator Block */}
      <BottomNav
        currentView={currentView}
        onViewChange={(view) => setCurrentView(view)}
        pantryCount={pantryItems.length}
        shoppingListCount={shoppingList.filter(i => !i.checked).length}
      />
    </div>
  );
}
