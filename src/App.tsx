/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import type {
  FridgeItem,
  MealPlanData,
  MealPlanPreferences,
  Offer,
  PersonalListItem,
  ScannedFridgeItem,
  ShoppingListItem,
  StapleItem,
} from "./lib/types";
import { FALLBACK_OFFERS } from "./lib/mockData";
import { fetchAllOffers } from "./lib/offers/normalize";
import * as storage from "./lib/storage";
import { generateFallbackMealPlan } from "./lib/mealplan";
import {
  checkPinStatus,
  generateAiMealPlanApi,
  PinRequiredError,
  scanFridgeImagesApi,
  swapMealPlanDayApi,
  verifyFamilyPin,
} from "./lib/api";

import AppHeader from "./components/AppHeader";
import BottomNav, { type ViewType } from "./components/BottomNav";
import OfferCard from "./components/OfferCard";
import KitchenManager from "./components/KitchenManager";
import MealPlanCard from "./components/MealPlanCard";
import ShoppingList from "./components/ShoppingList";
import PinModal from "./components/PinModal";

import {
  Calendar,
  Camera,
  Heart,
  MapPin,
  ShoppingCart,
  Tag,
} from "lucide-react";

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>("home");

  // Offers state
  const [offers, setOffers] = useState<Offer[]>(FALLBACK_OFFERS);
  const [offersSource, setOffersSource] = useState<"live" | "fallback">(
    "fallback"
  );
  const [offersFetchedAt, setOffersFetchedAt] = useState<string | undefined>();
  const [isLoadingOffers, setIsLoadingOffers] = useState(false);

  // Kitchen state (separate staples vs current fridge)
  const [staples, setStaples] = useState<StapleItem[]>([]);
  const [fridgeItems, setFridgeItems] = useState<FridgeItem[]>([]);

  // Meal plan & preferences
  const [preferences, setPreferences] = useState<MealPlanPreferences>(
    storage.DEFAULT_PREFS
  );
  const [mealPlan, setMealPlan] = useState<MealPlanData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [swappingDay, setSwappingDay] = useState<string | null>(null);
  const [mealPlanError, setMealPlanError] = useState<string | undefined>();

  // Dual shopping lists
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  const [personalList, setPersonalList] = useState<PersonalListItem[]>([]);

  // Optional family PIN
  const [pinRequired, setPinRequired] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinError, setPinError] = useState<string | undefined>();

  const loadOffers = async (forceRefresh = false) => {
    setIsLoadingOffers(true);
    try {
      const result = await fetchAllOffers(forceRefresh);
      setOffers(result.offers);
      setOffersSource(result.source);
      setOffersFetchedAt(result.fetchedAt);
    } finally {
      setIsLoadingOffers(false);
    }
  };

  useEffect(() => {
    loadOffers(false);
    checkPinStatus()
      .then((res) => setPinRequired(res.pinRequired))
      .catch(() => {});

    setStaples(storage.getStaples());
    setFridgeItems(storage.getFridgeItems());
    setPreferences(storage.getPreferences());
    setMealPlan(storage.getMealPlan());
    setShoppingList(storage.getShoppingList());
    setPersonalList(storage.getPersonalList());
  }, []);

  // PIN submit handler
  const handlePinSubmit = async (pin: string) => {
    setPinError(undefined);
    const ok = await verifyFamilyPin(pin);
    if (ok) {
      storage.savePin(pin);
      setPinModalOpen(false);
    } else {
      setPinError("Koden stemmer ikke. Prøv igen.");
    }
  };

  // Staples handlers
  const handleToggleStaple = (id: string) => {
    const updated = staples.map((s) =>
      s.id === id ? { ...s, inStock: !s.inStock } : s
    );
    setStaples(updated);
    storage.saveStaples(updated);
  };

  const handleAddStaple = (name: string) => {
    if (staples.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      return;
    }
    const updated: StapleItem[] = [
      ...staples,
      {
        id: `staple-${Date.now()}`,
        name,
        category: "tørvarer",
        inStock: true,
        isDefault: false,
      },
    ];
    setStaples(updated);
    storage.saveStaples(updated);
  };

  const handleDeleteStaple = (id: string) => {
    const updated = staples.filter((s) => s.id !== id);
    setStaples(updated);
    storage.saveStaples(updated);
  };

  // Fridge handlers
  const handleAddFridgeItems = (
    incoming: Array<{
      name: string;
      quantity?: string;
      source: "manual" | "photo";
    }>
  ) => {
    const existingNames = new Set(
      fridgeItems.map((i) => i.name.toLowerCase().trim())
    );
    const now = new Date().toISOString();
    const toAdd: FridgeItem[] = [];

    for (const item of incoming) {
      const key = item.name.toLowerCase().trim();
      if (!key || existingNames.has(key)) continue;
      existingNames.add(key);
      toAdd.push({
        id: `fridge-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: item.name.trim(),
        quantity: item.quantity?.trim() || undefined,
        source: item.source,
        addedAt: now,
      });
    }

    if (toAdd.length === 0) return;
    const updated = [...toAdd, ...fridgeItems];
    setFridgeItems(updated);
    storage.saveFridgeItems(updated);
  };

  const handleDeleteFridgeItem = (id: string) => {
    const updated = fridgeItems.filter((i) => i.id !== id);
    setFridgeItems(updated);
    storage.saveFridgeItems(updated);
  };

  const handleClearFridge = () => {
    setFridgeItems([]);
    storage.saveFridgeItems([]);
  };

  const handleScanPhotos = async (
    images: Array<{ base64: string; mimeType: string }>
  ): Promise<ScannedFridgeItem[]> => {
    try {
      return await scanFridgeImagesApi(images);
    } catch (err) {
      if (err instanceof PinRequiredError) {
        setPinError(err.message);
        setPinModalOpen(true);
      }
      throw err;
    }
  };

  // Preferences handler
  const handleChangePreferences = (prefs: MealPlanPreferences) => {
    setPreferences(prefs);
    storage.savePreferences(prefs);
  };

  // Meal plan generation (Gemini AI with clean offline fallback)
  const handleGenerateMealPlan = async () => {
    setIsGenerating(true);
    setMealPlanError(undefined);
    try {
      const result = await generateAiMealPlanApi({
        offers,
        fridgeItems,
        staples,
        preferences,
      });
      setMealPlan(result.plan);
      storage.saveMealPlan(result.plan);
      setShoppingList(result.shoppingList);
      storage.saveShoppingList(result.shoppingList);
      setCurrentView("mealplan");
    } catch (err) {
      if (err instanceof PinRequiredError) {
        setPinError(err.message);
        setPinModalOpen(true);
        return;
      }

      // Clean fallback if API key is missing or offline
      const msg =
        err instanceof Error ? err.message : "AI-tjenesten svarede ikke.";
      const fallback = generateFallbackMealPlan(
        offers,
        fridgeItems,
        staples,
        preferences
      );
      setMealPlan(fallback.plan);
      storage.saveMealPlan(fallback.plan);
      setShoppingList(fallback.shoppingList);
      storage.saveShoppingList(fallback.shoppingList);
      setMealPlanError(
        `AI var ikke tilgængelig (${msg}) — jeg har i stedet lavet en klassisk dansk plan ud fra dine varer og tilbuddene.`
      );
      setCurrentView("mealplan");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSwapDay = async (dayName: string) => {
    if (!mealPlan) return;
    setSwappingDay(dayName);
    setMealPlanError(undefined);
    try {
      const result = await swapMealPlanDayApi({
        dayName,
        currentPlan: mealPlan,
        offers,
        fridgeItems,
        staples,
      });
      setMealPlan(result.updatedPlan);
      storage.saveMealPlan(result.updatedPlan);
      setShoppingList(result.shoppingList);
      storage.saveShoppingList(result.shoppingList);
    } catch (err) {
      if (err instanceof PinRequiredError) {
        setPinError(err.message);
        setPinModalOpen(true);
        return;
      }
      setMealPlanError(
        err instanceof Error
          ? err.message
          : "Kunne ikke udskifte dagen lige nu. Prøv igen."
      );
    } finally {
      setSwappingDay(null);
    }
  };

  // Shopping list handlers (Meal plan items)
  const handleToggleShoppingItem = (id: string) => {
    const updated = shoppingList.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    setShoppingList(updated);
    storage.saveShoppingList(updated);
  };

  const handleClearCheckedShoppingItems = () => {
    const remaining = shoppingList.filter((item) => !item.checked);
    setShoppingList(remaining);
    storage.saveShoppingList(remaining);
  };

  const handleResetShoppingList = () => {
    if (window.confirm("Vil du fjerne alle krydser på madplanens indkøbsliste?")) {
      const resetList = shoppingList.map((item) => ({ ...item, checked: false }));
      setShoppingList(resetList);
      storage.saveShoppingList(resetList);
    }
  };

  // Separate personal shopping list handlers
  const handleAddPersonalItem = (name: string) => {
    const updated: PersonalListItem[] = [
      {
        id: `pers-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name,
        checked: false,
        addedAt: new Date().toISOString(),
      },
      ...personalList,
    ];
    setPersonalList(updated);
    storage.savePersonalList(updated);
  };

  const handleTogglePersonalItem = (id: string) => {
    const updated = personalList.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    setPersonalList(updated);
    storage.savePersonalList(updated);
  };

  const handleDeletePersonalItem = (id: string) => {
    const updated = personalList.filter((item) => item.id !== id);
    setPersonalList(updated);
    storage.savePersonalList(updated);
  };

  const handleClearCheckedPersonal = () => {
    const remaining = personalList.filter((item) => !item.checked);
    setPersonalList(remaining);
    storage.savePersonalList(remaining);
  };

  // Global reset (preserves personal list)
  const handleGlobalReset = () => {
    storage.resetAllAppData();
    setStaples(storage.getStaples());
    setFridgeItems([]);
    setMealPlan(null);
    setShoppingList([]);
    setPreferences(storage.DEFAULT_PREFS);
    setMealPlanError(undefined);
    setCurrentView("home");
  };

  const openShoppingCount =
    shoppingList.filter((i) => !i.checked).length +
    personalList.filter((i) => !i.checked).length;

  const renderHomeView = () => (
    <div className="space-y-6">
      {/* Welcoming hero */}
      <div className="bg-white rounded-3xl p-6 border border-[#ecece6] shadow-sm relative overflow-hidden">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#FF6321] font-bold bg-[#FF6321]/10 py-1 px-3 rounded-full border border-[#FF6321]/15">
              <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500" />
              Særligt lavet til mor
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5A5A40] bg-[#f5f5f0] py-1 px-2.5 rounded-full border border-[#e5e5df]">
              <MapPin className="h-3 w-3 text-[#FF6321]" />
              5683 Haarby
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif italic text-[#5A5A40] tracking-tight leading-tight font-bold">
            Hej mor! Hvad skal vi have at spise i denne uge?
          </h2>

          <p className="text-sm text-slate-600 leading-relaxed">
            Vi holder øje med ugens tilbud i <strong>REMA 1000</strong>,{" "}
            <strong>Netto</strong> og <strong>SuperBrugsen</strong> i Haarby, og
            matcher dem med dit køleskab, så du slipper for besværet.
          </p>
        </div>
      </div>

      {/* Main action buttons */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-[#5A5A40] px-1">
          Start her
        </h3>

        <div className="grid grid-cols-1 gap-3">
          {/* Direct Fridge Photo Shortcut */}
          <button
            type="button"
            onClick={() => setCurrentView("kitchen")}
            className="w-full bg-white hover:bg-[#fbfbf9] hover:border-[#5A5A40] border-2 border-[#ecece6] p-4.5 rounded-3xl flex items-center justify-between text-left shadow-xs transition-all active:scale-[0.99] cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100 shrink-0">
                <Camera className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-base sm:text-lg text-slate-900">
                  Tag billede af køleskabet
                </h4>
                <p className="text-xs sm:text-sm text-slate-500">
                  {fridgeItems.length > 0
                    ? `${fridgeItems.length} varer i køleskabet + ${staples.filter((s) => s.inStock).length} basisvarer`
                    : "Scan ferskvarer med AI – smør & æg er allerede gemt"}
                </p>
              </div>
            </div>
            <span className="text-slate-400 font-extrabold text-xl pl-2">→</span>
          </button>

          {/* Offers */}
          <button
            type="button"
            onClick={() => setCurrentView("offers")}
            className="w-full bg-white hover:bg-[#fbfbf9] hover:border-[#5A5A40] border-2 border-[#ecece6] p-4.5 rounded-3xl flex items-center justify-between text-left shadow-xs transition-all active:scale-[0.99] cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-700 rounded-2xl border border-blue-100 shrink-0">
                <Tag className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-base sm:text-lg text-slate-900">
                  Se ugens tilbud i Haarby
                </h4>
                <p className="text-xs sm:text-sm text-slate-500">
                  {isLoadingOffers
                    ? "Henter friske tilbudsaviser..."
                    : `${offers.length} madtilbud i REMA, Netto & SuperBrugsen`}
                </p>
              </div>
            </div>
            <span className="text-slate-400 font-extrabold text-xl pl-2">→</span>
          </button>

          {/* Generate / View Meal Plan */}
          <button
            type="button"
            onClick={() => setCurrentView("mealplan")}
            className="w-full bg-[#FF6321] hover:bg-[#e05210] p-4.5 rounded-3xl flex items-center justify-between text-left shadow-sm transition-all active:scale-[0.99] cursor-pointer border-2 border-[#FF6321]"
          >
            <div className="flex items-center gap-4 text-white">
              <div className="p-3 bg-white text-[#FF6321] rounded-2xl shrink-0">
                <Calendar className="h-6 w-6 stroke-[2.2]" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-base sm:text-lg">
                  {mealPlan ? "Se ugens madplan" : "Lav ugens AI-madplan"}
                </h4>
                <p className="text-xs sm:text-sm text-white/90 font-medium">
                  {mealPlan
                    ? `${mealPlan.days.length} dage klar • Ca. ${mealPlan.totalEstimatedCost} kr.`
                    : "Nem dansk hverdagsmad samlet i 1–2 butikker"}
                </p>
              </div>
            </div>
            <span className="text-white font-black text-xl pl-2">→</span>
          </button>

          {/* Shopping List Shortcut */}
          <button
            type="button"
            onClick={() => setCurrentView("shopping-list")}
            className="w-full bg-white hover:bg-[#fbfbf9] hover:border-[#5A5A40] border-2 border-[#ecece6] p-4.5 rounded-3xl flex items-center justify-between text-left shadow-xs transition-all active:scale-[0.99] cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-50 text-amber-800 rounded-2xl border border-amber-100 shrink-0">
                <ShoppingCart className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-base sm:text-lg text-slate-900">
                  Indkøbsliste &amp; egen huskeliste
                </h4>
                <p className="text-xs sm:text-sm text-slate-500">
                  {openShoppingCount === 0
                    ? "Klar til næste indkøbstur"
                    : `${openShoppingCount} varer mangler at blive købt`}
                </p>
              </div>
            </div>
            <span className="text-slate-400 font-extrabold text-xl pl-2">→</span>
          </button>
        </div>
      </div>

      {/* Quick status cards */}
      <div className="bg-white rounded-3xl p-4 border border-[#ecece6] grid grid-cols-2 gap-3 shadow-xs">
        <div className="text-center p-3 bg-[#fbfbf9] rounded-2xl border border-[#ecece6]">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#5A5A40] block mb-0.5">
            I køleskabet
          </span>
          <span className="text-lg sm:text-xl font-serif font-bold italic text-[#5A5A40]">
            {fridgeItems.length} varer
          </span>
        </div>
        <div className="text-center p-3 bg-[#fbfbf9] rounded-2xl border border-[#ecece6]">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#5A5A40] block mb-0.5">
            Faste basisvarer
          </span>
          <span className="text-lg sm:text-xl font-serif font-bold italic text-[#5A5A40]">
            {staples.filter((s) => s.inStock).length}/{staples.length} hjemme
          </span>
        </div>
      </div>

      <div className="text-center pt-1 pb-4 text-xs text-slate-400">
        Lavet med kærlighed til mor • 5683 Haarby
      </div>
    </div>
  );

  const renderCurrentView = () => {
    switch (currentView) {
      case "home":
        return renderHomeView();
      case "offers":
        return (
          <OfferCard
            offers={offers}
            isLoading={isLoadingOffers}
            source={offersSource}
            fetchedAt={offersFetchedAt}
            onRefresh={() => loadOffers(true)}
          />
        );
      case "kitchen":
        return (
          <KitchenManager
            staples={staples}
            fridgeItems={fridgeItems}
            onToggleStaple={handleToggleStaple}
            onAddStaple={handleAddStaple}
            onDeleteStaple={handleDeleteStaple}
            onAddFridgeItems={handleAddFridgeItems}
            onDeleteFridgeItem={handleDeleteFridgeItem}
            onClearFridge={handleClearFridge}
            onScanPhotos={handleScanPhotos}
          />
        );
      case "mealplan":
        return (
          <MealPlanCard
            mealPlan={mealPlan}
            preferences={preferences}
            onChangePreferences={handleChangePreferences}
            onGenerate={handleGenerateMealPlan}
            onSwapDay={handleSwapDay}
            isGenerating={isGenerating}
            swappingDay={swappingDay}
            errorMessage={mealPlanError}
            onGoToShopping={() => setCurrentView("shopping-list")}
          />
        );
      case "shopping-list":
        return (
          <ShoppingList
            items={shoppingList}
            personalItems={personalList}
            storeStrategyNote={mealPlan?.storeStrategyNote}
            onToggleItem={handleToggleShoppingItem}
            onClearChecked={handleClearCheckedShoppingItems}
            onResetTodoList={handleResetShoppingList}
            onAddPersonalItem={handleAddPersonalItem}
            onTogglePersonalItem={handleTogglePersonalItem}
            onDeletePersonalItem={handleDeletePersonalItem}
            onClearCheckedPersonal={handleClearCheckedPersonal}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#fbfbf9] text-slate-900 flex flex-col font-sans">
      <AppHeader
        onReset={handleGlobalReset}
        pinRequired={pinRequired}
        onOpenPin={() => {
          setPinError(undefined);
          setPinModalOpen(true);
        }}
      />

      <main className="flex-1 max-w-lg w-full mx-auto px-4 pt-4 pb-24">
        {renderCurrentView()}
      </main>

      <BottomNav
        currentView={currentView}
        onViewChange={setCurrentView}
        kitchenCount={fridgeItems.length}
        shoppingListCount={openShoppingCount}
      />

      <PinModal
        isOpen={pinModalOpen}
        errorMessage={pinError}
        onSubmit={handlePinSubmit}
        onClose={() => setPinModalOpen(false)}
      />
    </div>
  );
}
