/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  FridgeItem,
  MealPlanData,
  MealPlanDay,
  MealPlanPreferences,
  Offer,
  RecipeIngredient,
  ShoppingListItem,
  StapleItem,
  StoreId,
} from "./types";

const DANISH_DAYS = [
  "Mandag",
  "Tirsdag",
  "Onsdag",
  "Torsdag",
  "Fredag",
  "Lørdag",
  "Søndag",
];

const STORE_NAMES: Record<StoreId, string> = {
  rema: "REMA 1000",
  netto: "Netto",
  superbrugsen: "SuperBrugsen",
};

interface FallbackRecipeTemplate {
  id: string;
  title: string;
  description: string;
  timeMinutes: number;
  difficulty: "nem" | "middel";
  ingredients: Array<{ name: string; amount: string }>;
  steps: string[];
}

const CLASSIC_DANISH_RECIPES: FallbackRecipeTemplate[] = [
  {
    id: "classic-kylling-karry",
    title: "Kylling i karry med ris og æble",
    description: "Klassisk, mild karrysauce med mørt kyllingebryst, bløde løg og sprøde æbletern.",
    timeMinutes: 25,
    difficulty: "nem",
    ingredients: [
      { name: "Kyllingebryst", amount: "300 g" },
      { name: "Ris", amount: "2 dl" },
      { name: "Løg", amount: "1 stk" },
      { name: "Æble", amount: "1 stk" },
      { name: "Madlavningsfløde", amount: "2 dl" },
      { name: "Smør", amount: "1 spsk" },
    ],
    steps: [
      "Sæt risene over at koge efter anvisningen på pakken.",
      "Skær kylling i mundrette stykker, og svits den i smør sammen med hakket løg og 1-2 tsk karry.",
      "Tilsæt madlavningsfløde, 1 dl vand og lidt bouillon, og lad det simre 10-12 minutter.",
      "Vend æbletern i lige før servering og smag til med salt og peber.",
    ],
  },
  {
    id: "classic-pasta-kodsovs",
    title: "Pasta med klassisk kødsovs",
    description: "Fyldig og nem kødsovs med hakket oksekød, revne gulerødder og hakkede tomater.",
    timeMinutes: 25,
    difficulty: "nem",
    ingredients: [
      { name: "Hakket oksekød", amount: "350 g" },
      { name: "Pasta", amount: "200 g" },
      { name: "Hakkede tomater", amount: "1 dåse" },
      { name: "Gulerødder", amount: "2 stk" },
      { name: "Løg", amount: "1 stk" },
      { name: "Hvidløg", amount: "1 fed" },
    ],
    steps: [
      "Brun det hakkede oksekød i en gryde med hakket løg og hvidløg.",
      "Riv gulerødderne groft og rør dem i sammen med hakkede tomater og lidt bouillon.",
      "Lad kødsovsen simre 15 minutter, mens pastaen koger.",
      "Smag til med salt, peber og evt. en smule tørret oregano.",
    ],
  },
  {
    id: "classic-fiskefrikadeller",
    title: "Fiskefrikadeller med kartofler og gulerodssalat",
    description: "Lune fiskefrikadeller serveret med kogte kartofler, revet gulerod og remoulade.",
    timeMinutes: 20,
    difficulty: "nem",
    ingredients: [
      { name: "Fiskefrikadeller", amount: "4 stk" },
      { name: "Kartofler", amount: "500 g" },
      { name: "Gulerødder", amount: "3 stk" },
      { name: "Remoulade", amount: "2 spsk" },
      { name: "Smør", amount: "1 spsk" },
    ],
    steps: [
      "Skræl eller skrub kartoflerne og kog dem i letsaltet vand i 18-20 minutter.",
      "Riv gulerødderne groft og vend evt. med lidt citronsaft eller æbletern.",
      "Varm fiskefrikadellerne gyldne på panden i lidt smør.",
      "Server det hele rygende varmt med en klat remoulade.",
    ],
  },
  {
    id: "classic-morbradgryde",
    title: "Mørbradgryde med ris",
    description: "Cremet dansk mørbradgryde med bacon, champignon og mild paprikasauce.",
    timeMinutes: 30,
    difficulty: "nem",
    ingredients: [
      { name: "Svinemørbrad", amount: "350 g" },
      { name: "Bacon i tern", amount: "100 g" },
      { name: "Champignon", amount: "200 g" },
      { name: "Fløde", amount: "2 dl" },
      { name: "Løg", amount: "1 stk" },
      { name: "Ris", amount: "2 dl" },
    ],
    steps: [
      "Sæt risene over at koge. Skær svinemørbrad i skiver og dup dem tørre.",
      "Steg bacon sprød i en gryde, tilsæt løg og skivede champignon, og tag det op.",
      "Brun mørbradskiverne hurtigt, drys med lidt paprika og kom fyldet tilbage med fløde og lidt vand.",
      "Lad det simre blidt i 8-10 minutter og smag til med salt og peber.",
    ],
  },
  {
    id: "classic-kartoffel-porre",
    title: "Kartoffel-porresuppe med ristet brød",
    description: "Varm og cremet hverdagssuppe der næsten passer sig selv i gryden.",
    timeMinutes: 30,
    difficulty: "nem",
    ingredients: [
      { name: "Kartofler", amount: "500 g" },
      { name: "Porrer", amount: "2 stk" },
      { name: "Løg", amount: "1 stk" },
      { name: "Bouillon", amount: "7 dl" },
      { name: "Fløde", amount: "1 dl" },
      { name: "Rugbrød eller flute", amount: "4 skiver" },
    ],
    steps: [
      "Skær kartofler, porrer og løg i grove stykker og svits dem blidt i smør i 3 minutter.",
      "Hæld bouillon på og kog under låg i 18-20 minutter til kartoflerne er helt møre.",
      "Blend suppen glat, rør fløden i og smag til med salt og peber.",
      "Server med ristet brød eller sprøde rugbrødscroutoner.",
    ],
  },
  {
    id: "classic-aeggekage",
    title: "Pande-æggekage med tomat og rugbrød",
    description: "Luftig dansk æggekage med skiver af tomat, purløg og mørkt rugbrød.",
    timeMinutes: 15,
    difficulty: "nem",
    ingredients: [
      { name: "Æg", amount: "5 stk" },
      { name: "Mælk", amount: "1 dl" },
      { name: "Tomater", amount: "2 stk" },
      { name: "Rugbrød", amount: "4 skiver" },
      { name: "Smør", amount: "1 spsk" },
    ],
    steps: [
      "Pisk æg, mælk, salt og peber let sammen i en skål.",
      "Smelt smør på en pande ved lav-middel varme og hæld æggemassen på.",
      "Lad den stivne langsomt under låg (ca. 8-10 min), så den ikke brænder på i bunden.",
      "Pynt med skivede tomater og spis direkte med rugbrød til.",
    ],
  },
  {
    id: "classic-kylling-fad",
    title: "Kylling og broccoli i ovnfad",
    description: "Alt-i-ét fad med kyllingebryst, broccoli og cremet ostesauce i ovnen.",
    timeMinutes: 30,
    difficulty: "nem",
    ingredients: [
      { name: "Kyllingebryst", amount: "300 g" },
      { name: "Broccoli", amount: "300 g" },
      { name: "Madlavningsfløde", amount: "2 dl" },
      { name: "Revet ost", amount: "75 g" },
      { name: "Kartofler", amount: "400 g" },
    ],
    steps: [
      "Tænd ovnen på 200 °C og kog evt. kartoflerne ved siden af.",
      "Læg kyllingestykker og buketter af broccoli i et smurt ovnfast fad.",
      "Hæld fløde over, krydr godt med salt og peber, og drys osten på toppen.",
      "Bag i ca. 22-25 minutter til kyllingen er gennemstegt og osten gylden.",
    ],
  },
];

function matchName(a: string, b: string): boolean {
  const al = a.toLowerCase().trim();
  const bl = b.toLowerCase().trim();
  return al === bl || al.includes(bl) || bl.includes(al);
}

/**
 * Lokal fallback-madplan (bruges kun hvis AI-kaldet ikke er tilgængeligt eller offline).
 */
export function generateFallbackMealPlan(
  offers: Offer[],
  fridgeItems: FridgeItem[],
  staples: StapleItem[],
  preferences: MealPlanPreferences
): { plan: MealPlanData; shoppingList: ShoppingListItem[] } {
  const daysCount = Math.min(7, Math.max(3, preferences.daysCount || 7));
  const activeStaples = staples.filter((s) => s.inStock);

  // Pick top 2 stores with the most food offers to keep shopping consolidated
  const storeCounts: Array<{ store: StoreId; count: number }> = (
    ["rema", "netto", "superbrugsen"] as StoreId[]
  ).map((s) => ({
    store: s,
    count: offers.filter((o) => o.store === s).length,
  }));
  storeCounts.sort((a, b) => b.count - a.count);
  const chosenStores: StoreId[] = storeCounts
    .filter((s) => s.count > 0)
    .slice(0, 2)
    .map((s) => s.store);
  if (chosenStores.length === 0) chosenStores.push("rema");

  const consolidatedOffers = offers.filter((o) =>
    chosenStores.includes(o.store)
  );

  const days: MealPlanDay[] = [];
  let recipeIdx = 0;

  for (let i = 0; i < daysCount; i++) {
    const dayName = DANISH_DAYS[i];
    const shouldBeLeftover =
      preferences.includeLeftovers && daysCount >= 5 && (i === 2 || i === 5) && days.length > 0;

    if (shouldBeLeftover) {
      const prev = days[i - 1];
      days.push({
        day: dayName,
        recipe: {
          id: `leftover-${i}`,
          title: `Rester: ${prev.recipe.title}`,
          description: `Nem aften! Genopvarm den ekstra portion fra ${prev.day.toLowerCase()}.`,
          timeMinutes: 10,
          servings: preferences.servings || 2,
          difficulty: "nem",
          estimatedPrice: 0,
          isLeftoverDay: true,
          leftoverFromDay: prev.day,
          ingredients: [],
          steps: [
            `Tag resterne fra ${prev.day.toLowerCase()} ud af køleskabet.`,
            "Varm retten roligt igennem i gryde, ovn eller mikroovn, og server evt. med lidt frisk grønt eller rugbrød.",
          ],
        },
        usedOffers: [],
        usedFridgeItems: [],
        usedStaples: [],
      });
      continue;
    }

    const template =
      CLASSIC_DANISH_RECIPES[recipeIdx % CLASSIC_DANISH_RECIPES.length];
    recipeIdx++;

    const usedOffers: Offer[] = [];
    const usedFridgeItems: string[] = [];
    const usedStaples: string[] = [];

    const ingredients: RecipeIngredient[] = template.ingredients.map((ing) => {
      const inFridge = fridgeItems.find((f) => matchName(f.name, ing.name));
      if (inFridge) {
        if (!usedFridgeItems.includes(inFridge.name)) {
          usedFridgeItems.push(inFridge.name);
        }
        return { name: ing.name, amount: ing.amount, status: "fridge" };
      }

      const inStaple = activeStaples.find((s) => matchName(s.name, ing.name));
      if (inStaple) {
        if (!usedStaples.includes(inStaple.name)) {
          usedStaples.push(inStaple.name);
        }
        return { name: ing.name, amount: ing.amount, status: "staple" };
      }

      const matchedOffer = consolidatedOffers.find((o) =>
        matchName(o.title, ing.name)
      );
      if (matchedOffer && !usedOffers.some((u) => u.id === matchedOffer.id)) {
        usedOffers.push(matchedOffer);
      }

      const store = matchedOffer?.store || chosenStores[0];
      return {
        name: ing.name,
        amount: ing.amount,
        status: "buy",
        matchedOfferId: matchedOffer?.id,
        store,
        storeName: STORE_NAMES[store],
        estimatedPrice: matchedOffer?.price ?? 18,
      };
    });

    const est = ingredients
      .filter((i) => i.status === "buy")
      .reduce((sum, i) => sum + (i.estimatedPrice || 0), 0);

    days.push({
      day: dayName,
      recipe: {
        id: `${template.id}-${i}`,
        title: template.title,
        description: template.description,
        timeMinutes: template.timeMinutes,
        servings: preferences.servings || 2,
        difficulty: template.difficulty,
        estimatedPrice: est,
        ingredients,
        steps: template.steps,
      },
      usedOffers,
      usedFridgeItems,
      usedStaples,
    });
  }

  // Build deduplicated shopping list
  const shopMap = new Map<string, ShoppingListItem>();
  for (const d of days) {
    for (const ing of d.recipe.ingredients) {
      if (ing.status !== "buy") continue;
      const key = ing.name.toLowerCase().trim();
      const existing = shopMap.get(key);
      if (existing) {
        if (ing.amount && existing.amount && !existing.amount.includes(ing.amount)) {
          existing.amount = `${existing.amount} + ${ing.amount}`;
        }
      } else {
        const store = ing.store || chosenStores[0];
        const offer = d.usedOffers.find((o) => o.id === ing.matchedOfferId);
        shopMap.set(key, {
          id: `shop-${key.replace(/[^a-zæøå0-9]+/gi, "-")}-${shopMap.size}`,
          name: ing.name,
          amount: ing.amount,
          store,
          storeName: STORE_NAMES[store],
          offerTitle: offer?.title,
          checked: false,
          estimatedPrice: ing.estimatedPrice ?? 18,
        });
      }
    }
  }

  const shoppingList = Array.from(shopMap.values());
  const totalEstimatedCost = shoppingList.reduce(
    (sum, item) => sum + (item.estimatedPrice || 0),
    0
  );

  return {
    plan: {
      id: `fallback-plan-${Date.now()}`,
      createdAt: new Date().toISOString(),
      daysCount,
      servings: preferences.servings || 2,
      includeLeftovers: preferences.includeLeftovers,
      chosenStores,
      storeStrategyNote: `Indkøbene er samlet i ${chosenStores
        .map((s) => STORE_NAMES[s])
        .join(" og ")} for at spare tid og køre færre steder (offline-plan).`,
      totalEstimatedCost,
      days,
      usedAi: false,
    },
    shoppingList,
  };
}
