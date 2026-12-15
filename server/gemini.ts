/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import type {
  FridgeItem,
  MealPlanData,
  MealPlanDay,
  MealPlanPreferences,
  Offer,
  RecipeIngredient,
  ScannedFridgeItem,
  ShoppingListItem,
  StapleItem,
  StoreId,
} from "../src/lib/types";

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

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

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY mangler på serveren. Tilføj din Gemini API-nøgle i .env (lokalt) eller under Environment Variables i Vercel."
    );
  }
  return new GoogleGenAI({ apiKey });
}

function parseJsonFromResponse(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // Strip markdown code fences if present
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch?.[1]) {
      return JSON.parse(fenceMatch[1].trim());
    }
    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("Kunne ikke læse gyldigt JSON-svar fra AI'en.");
  }
}

function curateOffersForPrompt(offers: Offer[]): Offer[] {
  const perStore: Record<StoreId, Offer[]> = {
    rema: [],
    netto: [],
    superbrugsen: [],
  };

  for (const offer of offers) {
    if (perStore[offer.store] && perStore[offer.store].length < 30) {
      perStore[offer.store].push(offer);
    }
  }

  return [...perStore.rema, ...perStore.netto, ...perStore.superbrugsen];
}

function normalizeStoreId(raw: unknown): StoreId | undefined {
  if (typeof raw !== "string") return undefined;
  const val = raw.toLowerCase().trim();
  if (val === "rema" || val.includes("rema")) return "rema";
  if (val === "netto") return "netto";
  if (val === "superbrugsen" || val.includes("brugsen")) return "superbrugsen";
  return undefined;
}

export async function scanFridgePhotos(
  images: Array<{ base64: string; mimeType: string }>
): Promise<ScannedFridgeItem[]> {
  if (!images || images.length === 0) {
    throw new Error("Ingen billeder modtaget.");
  }

  const ai = getClient();

  const prompt = `Du hjælper en dansk mor med at se, hvad hun har i sit køleskab og sin fryser, så hun nemt kan lave en ugentlig madplan og undgå madspild.

Se grundigt på det/de vedhæftede billede(r) og lav en overskuelig dansk liste over alle genkendelige madvarer, ingredienser, mejeriprodukter, grøntsager, kød, pålæg, saucer og rester, du kan se.

Regler:
- Skriv korte, naturlige danske varenavne (f.eks. "Letmælk", "Gulerødder", "Piskefløde", "Bacon i tern", "Revet ost", "Hakket oksekød").
- Giv et simpelt, realistisk skøn på mængden hvis synligt (f.eks. "ca. ½ liter", "1 pose", "4 stk", "1 pakke"), ellers tom streng "".
- Ignorér ikke-madvarer og rene krydderiglas hvis de er utydelige, og undgå dubletter på tværs af billederne.
- Angiv confidence som "høj", "middel" eller "lav".

Svar KUN med valid JSON i dette præcise format:
{
  "items": [
    { "name": "Gulerødder", "quantity": "ca. ½ pose", "confidence": "høj" }
  ]
}`;

  const parts: Array<
    { text: string } | { inlineData: { data: string; mimeType: string } }
  > = [{ text: prompt }];

  for (const img of images.slice(0, 5)) {
    const cleanBase64 = img.base64.includes(",")
      ? img.base64.split(",")[1]
      : img.base64;
    parts.push({
      inlineData: {
        data: cleanBase64,
        mimeType: img.mimeType || "image/jpeg",
      },
    });
  }

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: [{ role: "user", parts }],
    config: {
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  const text = response.text || "";
  const parsed = parseJsonFromResponse(text) as {
    items?: Array<{ name?: string; quantity?: string; confidence?: string }>;
  };

  const seen = new Set<string>();
  const results: ScannedFridgeItem[] = [];

  for (const raw of parsed.items || []) {
    const name = (raw.name || "").trim();
    if (!name || name.length < 2) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const conf =
      raw.confidence === "høj" ||
      raw.confidence === "middel" ||
      raw.confidence === "lav"
        ? raw.confidence
        : "middel";

    results.push({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      quantity: raw.quantity?.trim() || undefined,
      confidence: conf,
      selected: true,
    });
  }

  return results;
}

interface RawAiDay {
  day?: string;
  title?: string;
  description?: string;
  timeMinutes?: number;
  servings?: number;
  difficulty?: "nem" | "middel" | "svær";
  estimatedPrice?: number;
  isLeftoverDay?: boolean;
  leftoverFromDay?: string;
  usedOfferIds?: string[];
  usedFridgeItems?: string[];
  usedStaples?: string[];
  ingredients?: Array<{
    name?: string;
    amount?: string;
    status?: "fridge" | "staple" | "buy";
    matchedOfferId?: string | null;
    store?: string | null;
    estimatedPrice?: number | null;
  }>;
  steps?: string[];
}

interface RawAiPlan {
  chosenStores?: string[];
  storeStrategyNote?: string;
  days?: RawAiDay[];
  shoppingList?: Array<{
    name?: string;
    amount?: string;
    store?: string | null;
    matchedOfferId?: string | null;
    estimatedPrice?: number | null;
  }>;
}

function hydrateDay(
  raw: RawAiDay,
  fallbackDay: string,
  offerMap: Map<string, Offer>,
  defaultServings: number
): MealPlanDay {
  const usedOffers: Offer[] = [];
  const seenOfferIds = new Set<string>();

  const ingredients: RecipeIngredient[] = (raw.ingredients || []).map((ing) => {
    const matched = ing.matchedOfferId
      ? offerMap.get(ing.matchedOfferId)
      : undefined;
    if (matched && !seenOfferIds.has(matched.id)) {
      usedOffers.push(matched);
      seenOfferIds.add(matched.id);
    }

    const store = matched?.store || normalizeStoreId(ing.store);
    const status =
      ing.status === "fridge" || ing.status === "staple" || ing.status === "buy"
        ? ing.status
        : "buy";

    return {
      name: (ing.name || "Ingrediens").trim(),
      amount: (ing.amount || "efter behov").trim(),
      status,
      matchedOfferId: matched?.id,
      store,
      storeName: store ? STORE_NAMES[store] : undefined,
      estimatedPrice:
        matched?.price ??
        (typeof ing.estimatedPrice === "number" ? ing.estimatedPrice : undefined),
    };
  });

  for (const oid of raw.usedOfferIds || []) {
    const matched = offerMap.get(oid);
    if (matched && !seenOfferIds.has(matched.id)) {
      usedOffers.push(matched);
      seenOfferIds.add(matched.id);
    }
  }

  const difficulty =
    raw.difficulty === "nem" ||
    raw.difficulty === "middel" ||
    raw.difficulty === "svær"
      ? raw.difficulty
      : "nem";

  return {
    day: raw.day?.trim() || fallbackDay,
    recipe: {
      id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: (raw.title || "Hverdagsret").trim(),
      description: (raw.description || "").trim(),
      timeMinutes:
        typeof raw.timeMinutes === "number" && raw.timeMinutes > 0
          ? Math.round(raw.timeMinutes)
          : 25,
      servings:
        typeof raw.servings === "number" && raw.servings > 0
          ? Math.round(raw.servings)
          : defaultServings,
      difficulty,
      estimatedPrice:
        typeof raw.estimatedPrice === "number" && raw.estimatedPrice >= 0
          ? Math.round(raw.estimatedPrice)
          : raw.isLeftoverDay
          ? 0
          : 45,
      isLeftoverDay: Boolean(raw.isLeftoverDay),
      leftoverFromDay: raw.leftoverFromDay?.trim() || undefined,
      ingredients,
      steps: (raw.steps || [])
        .map((s) => s.trim())
        .filter((s) => s.length > 0),
    },
    usedOffers,
    usedFridgeItems: (raw.usedFridgeItems || [])
      .map((x) => x.trim())
      .filter(Boolean),
    usedStaples: (raw.usedStaples || []).map((x) => x.trim()).filter(Boolean),
  };
}

export function buildShoppingListFromDays(
  days: MealPlanDay[],
  offerMap: Map<string, Offer>,
  preferredStores: StoreId[]
): ShoppingListItem[] {
  const byKey = new Map<string, ShoppingListItem>();

  for (const day of days) {
    if (day.recipe.isLeftoverDay) continue;
    for (const ing of day.recipe.ingredients) {
      if (ing.status !== "buy") continue;
      const key = ing.name.toLowerCase().trim();
      const matched = ing.matchedOfferId
        ? offerMap.get(ing.matchedOfferId)
        : undefined;
      const store = matched?.store || ing.store || preferredStores[0];

      const existing = byKey.get(key);
      if (existing) {
        if (ing.amount && existing.amount && !existing.amount.includes(ing.amount)) {
          existing.amount = `${existing.amount} + ${ing.amount}`;
        }
        if (!existing.store && store) {
          existing.store = store;
          existing.storeName = STORE_NAMES[store];
        }
        if (!existing.offerTitle && matched) {
          existing.offerTitle = matched.title;
          existing.estimatedPrice = matched.price ?? existing.estimatedPrice;
        }
      } else {
        byKey.set(key, {
          id: `shop-${key.replace(/[^a-zæøå0-9]+/gi, "-")}-${byKey.size}`,
          name: ing.name,
          amount: ing.amount,
          store,
          storeName: store ? STORE_NAMES[store] : undefined,
          offerTitle: matched?.title,
          checked: false,
          estimatedPrice: matched?.price ?? ing.estimatedPrice ?? 18,
        });
      }
    }
  }

  return Array.from(byKey.values());
}

export async function generateAiMealPlan(params: {
  offers: Offer[];
  fridgeItems: FridgeItem[];
  staples: StapleItem[];
  preferences: MealPlanPreferences;
}): Promise<{ plan: MealPlanData; shoppingList: ShoppingListItem[] }> {
  const ai = getClient();
  const { offers, fridgeItems, staples, preferences } = params;

  const daysCount = Math.min(7, Math.max(3, preferences.daysCount || 7));
  const servings = Math.min(6, Math.max(1, preferences.servings || 2));
  const targetDays = DANISH_DAYS.slice(0, daysCount);

  const curatedOffers = curateOffersForPrompt(offers);
  const offerMap = new Map(offers.map((o) => [o.id, o]));

  const activeStaples = staples.filter((s) => s.inStock).map((s) => s.name);
  const missingStaples = staples.filter((s) => !s.inStock).map((s) => s.name);

  const offersText = curatedOffers
    .map(
      (o) =>
        `- [${o.id}] (${o.storeName}) ${o.title}${o.quantityLabel ? ` (${o.quantityLabel})` : ""}: ${o.price} kr [${o.category}]`
    )
    .join("\n");

  const fridgeText =
    fridgeItems.length > 0
      ? fridgeItems
          .map((f) => `- ${f.name}${f.quantity ? ` (${f.quantity})` : ""}`)
          .join("\n")
      : "Ingen ekstra køleskabsvarer indtastet.";

  const prompt = `Du er en varm, praktisk dansk madplanlægger, som hjælper en mor i 5683 Haarby (Fyn) med at få hverdagen og indkøbene til at hænge nemt og billigt sammen.

OPGAVE:
Lav en madplan for disse ${daysCount} dage: ${targetDays.join(", ")}.

KRAV TIL MADEN:
- Portioner: ${servings} personer (hvis der planlægges rester til dagen efter, så angiv dobbelt portion på madlavningsdagen).
- Stil: Klassisk, genkendelig dansk hverdagsmad som mor kender og kan lide (f.eks. boller i karry, karbonader, frikadeller, mørbradgryde, kylling i fad, pasta kødsovs, fiskefrikadeller, kartoffel-porresuppe, biksemad, æggekage, laks i ovn, brændende kærlighed, koteletter i fad osv.).
- Tilberedningstid: Helst 15–35 minutter og nemt at gå til.
- ${
    preferences.includeLeftovers && daysCount >= 4
      ? "RESTER: Indlæg meget gerne 1–2 dage som 'Rester fra [forrige dag]' (sæt isLeftoverDay: true og leftoverFromDay til den forrige dag, estimatedPrice: 0, kort 1-2 trins genopvarmning). Sørg så for at den forrige dag har dobbelt mængde ingredienser!"
      : "Lav en frisk ret til hver dag (ingen rester-dage)."
  }
${preferences.note ? `- Særligt ønske fra mor denne uge: "${preferences.note}"` : ""}

MORS KØLESKAB & FRYSER LIGE NU (PRIORITÉR AT BRUGE DISSE FØRST FOR AT UNDGÅ MADSPILD):
${fridgeText}

FASTE BASISVARER SOM MOR ALLEREDE HAR HJEMME (skal IKKE på indkøbslisten, marker status: "staple"):
${activeStaples.length > 0 ? activeStaples.join(", ") : "Ingen"}

BASISVARER SOM MOR ER LØBET TØR FOR (hvis en ret bruger disse, SKAL de have status: "buy" og komme på indkøbslisten):
${missingStaples.length > 0 ? missingStaples.join(", ") : "Ingen"}

UGENS AKTUELLE TILBUD I 5683 HAARBY (REMA 1000, Netto og SuperBrugsen):
${offersText || "Ingen live tilbud tilgængelige."}

VIGTIG REGEL FOR BUTIKSVALG (SUND FORNUFT):
- Tag udgangspunkt i de billigste og bedste tilbud til maden.
- MEN din mor gider IKKE køre rundt i alle 3 supermarkeder bare for at spare få kroner på 1 småvare!
- Lav en fornuftig helhedsvurdering og saml ugens indkøb i typisk **1 eller 2 butikker** (vælg kun 3 butikker hvis den 3. butik har et markant hovedtilbud der reelt sparer mange penge).
- Sæt alle øvrige nødvendige indkøb (varer der ikke er på tilbud) til mors primære valgte butik, så hun kun skal ind de valgte steder!
- Skriv en kort, varm og klar dansk forklaring i "storeStrategyNote" (1-2 sætninger), f.eks.: "Denne uge klarer du alle indkøb i REMA 1000 og SuperBrugsen, hvor de største tilbud på kød og grønt ligger – så slipper du for en ekstra tur i Netto."

OUTPUTFORMAT:
Svar KUN med valid JSON i præcis dette format:
{
  "chosenStores": ["rema", "superbrugsen"],
  "storeStrategyNote": "Kort varm forklaring på hvorfor netop disse 1-2 butikker er valgt.",
  "days": [
    {
      "day": "Mandag",
      "title": "Kylling i karry med ris og æble",
      "description": "Klassisk cremet karrysauce med mørt kyllingebryst og sprøde æbletern.",
      "timeMinutes": 25,
      "servings": 2,
      "difficulty": "nem",
      "estimatedPrice": 54,
      "isLeftoverDay": false,
      "leftoverFromDay": null,
      "usedOfferIds": ["rema-xxxx"],
      "usedFridgeItems": ["Gulerødder"],
      "usedStaples": ["Ris", "Løg", "Smør"],
      "ingredients": [
        { "name": "Kyllingebryst", "amount": "300 g", "status": "buy", "matchedOfferId": "rema-xxxx", "store": "rema", "estimatedPrice": 39 },
        { "name": "Ris", "amount": "2 dl", "status": "staple", "matchedOfferId": null, "store": null, "estimatedPrice": 0 },
        { "name": "Gulerødder", "amount": "2 stk", "status": "fridge", "matchedOfferId": null, "store": null, "estimatedPrice": 0 }
      ],
      "steps": [
        "Sæt risene over at koge efter anvisningen på pakken.",
        "Skær kyllingebryst i tern og svits i smør med hakket løg og karry i 3 minutter.",
        "Tilsæt vand/bouillon og evt. lidt fløde eller mælk, og lad det simre i 12 minutter.",
        "Smag til med salt og peber og server med ris og revet gulerod."
      ]
    }
  ],
  "shoppingList": [
    { "name": "Kyllingebryst", "amount": "300 g", "store": "rema", "matchedOfferId": "rema-xxxx", "estimatedPrice": 39 }
  ]
}

VIGTIGT:
- Brug KUN faktiske tilbuds-id'er fra listen ovenfor i "matchedOfferId" og "usedOfferIds" (aldrig opfind id'er).
- "store" må kun være "rema", "netto" eller "superbrugsen".
- "shoppingList" skal kun indeholde varer med status "buy" (sammenlagt på tværs af alle dage, uden dubletter).`;

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      temperature: 0.6,
    },
  });

  const parsed = parseJsonFromResponse(response.text || "") as RawAiPlan;

  const chosenStores: StoreId[] = Array.from(
    new Set(
      (parsed.chosenStores || [])
        .map((s) => normalizeStoreId(s))
        .filter((s): s is StoreId => Boolean(s))
    )
  );
  if (chosenStores.length === 0) {
    chosenStores.push("rema");
  }

  const days: MealPlanDay[] = targetDays.map((dayName, idx) => {
    const rawDay = parsed.days?.[idx] || {};
    return hydrateDay(rawDay, dayName, offerMap, servings);
  });

  // Hydrate AI shopping list (or derive deterministically from days if AI omitted it)
  let shoppingList: ShoppingListItem[] = [];
  if (Array.isArray(parsed.shoppingList) && parsed.shoppingList.length > 0) {
    shoppingList = parsed.shoppingList
      .filter((item) => item.name && item.name.trim().length > 0)
      .map((item, idx) => {
        const matched = item.matchedOfferId
          ? offerMap.get(item.matchedOfferId)
          : undefined;
        const store =
          matched?.store || normalizeStoreId(item.store) || chosenStores[0];
        return {
          id: `shop-${idx}-${(item.name || "").toLowerCase().replace(/[^a-zæøå0-9]+/gi, "-")}`,
          name: item.name!.trim(),
          amount: item.amount?.trim() || undefined,
          store,
          storeName: STORE_NAMES[store],
          offerTitle: matched?.title,
          checked: false,
          estimatedPrice:
            matched?.price ??
            (typeof item.estimatedPrice === "number" && item.estimatedPrice > 0
              ? Math.round(item.estimatedPrice)
              : 18),
        };
      });
  } else {
    shoppingList = buildShoppingListFromDays(days, offerMap, chosenStores);
  }

  const totalEstimatedCost = shoppingList.reduce(
    (sum, item) => sum + (item.estimatedPrice || 0),
    0
  );

  const plan: MealPlanData = {
    id: `plan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    daysCount,
    servings,
    includeLeftovers: preferences.includeLeftovers,
    chosenStores,
    storeStrategyNote:
      parsed.storeStrategyNote?.trim() ||
      `Indkøbene er samlet i ${chosenStores.map((s) => STORE_NAMES[s]).join(" og ")} for at gøre det nemt og billigt.`,
    totalEstimatedCost,
    days,
    usedAi: true,
  };

  return { plan, shoppingList };
}

export async function swapMealPlanDay(params: {
  dayName: string;
  currentPlan: MealPlanData;
  offers: Offer[];
  fridgeItems: FridgeItem[];
  staples: StapleItem[];
}): Promise<{ updatedPlan: MealPlanData; shoppingList: ShoppingListItem[] }> {
  const ai = getClient();
  const { dayName, currentPlan, offers, fridgeItems, staples } = params;

  const curatedOffers = curateOffersForPrompt(offers);
  const offerMap = new Map(offers.map((o) => [o.id, o]));

  const existingTitles = currentPlan.days.map(
    (d) => `${d.day}: ${d.recipe.title}`
  );
  const activeStaples = staples.filter((s) => s.inStock).map((s) => s.name);
  const missingStaples = staples.filter((s) => !s.inStock).map((s) => s.name);

  // Prioritize offers from the already-chosen stores of the week!
  const storeFilteredOffers = curatedOffers.filter((o) =>
    currentPlan.chosenStores.includes(o.store)
  );
  const relevantOffers =
    storeFilteredOffers.length >= 10 ? storeFilteredOffers : curatedOffers;

  const offersText = relevantOffers
    .map(
      (o) =>
        `- [${o.id}] (${o.storeName}) ${o.title}${o.quantityLabel ? ` (${o.quantityLabel})` : ""}: ${o.price} kr [${o.category}]`
    )
    .join("\n");

  const fridgeText =
    fridgeItems.length > 0
      ? fridgeItems
          .map((f) => `- ${f.name}${f.quantity ? ` (${f.quantity})` : ""}`)
          .join("\n")
      : "Ingen ekstra køleskabsvarer.";

  const prompt = `Du hjælper en dansk mor i 5683 Haarby med at udskifte ÉN enkelt dag i sin madplan: **${dayName}**.

EKSISTERENDE MADPLAN (UNDGÅ at gentage nogen af disse retter – find en helt anden lækker dansk hverdagsret!):
${existingTitles.join("\n")}

KRAV:
- Portioner: ${currentPlan.servings} personer.
- Klassisk dansk hverdagsmad, nemt (15–35 min), ikke en rester-dag.
- Hold indkøbene til ugens valgte butikker: ${currentPlan.chosenStores.map((s) => STORE_NAMES[s]).join(" og ")}.
- Brug gerne køleskabsvarer og aktuelle tilbud.

KØLESKAB NU:
${fridgeText}

AKTIVE BASISVARER (status "staple"): ${activeStaples.join(", ") || "Ingen"}
MANGLENDE BASISVARER (skal købes hvis brugt, status "buy"): ${missingStaples.join(", ") || "Ingen"}

AKTUELLE TILBUD:
${offersText}

Svar KUN med valid JSON for den ene nye dag:
{
  "day": "${dayName}",
  "title": "Ny klassisk ret",
  "description": "Kort, indbydende beskrivelse.",
  "timeMinutes": 25,
  "servings": ${currentPlan.servings},
  "difficulty": "nem",
  "estimatedPrice": 48,
  "isLeftoverDay": false,
  "leftoverFromDay": null,
  "usedOfferIds": [],
  "usedFridgeItems": [],
  "usedStaples": [],
  "ingredients": [
    { "name": "Vare", "amount": "300 g", "status": "buy", "matchedOfferId": null, "store": "${currentPlan.chosenStores[0] || "rema"}", "estimatedPrice": 30 }
  ],
  "steps": ["Trin 1...", "Trin 2...", "Trin 3..."]
}`;

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      temperature: 0.85,
    },
  });

  const parsed = parseJsonFromResponse(response.text || "") as RawAiDay;
  const newDay = hydrateDay(parsed, dayName, offerMap, currentPlan.servings);

  const updatedDays = currentPlan.days.map((d) =>
    d.day === dayName ? newDay : d
  );

  const shoppingList = buildShoppingListFromDays(
    updatedDays,
    offerMap,
    currentPlan.chosenStores
  );

  const totalEstimatedCost = shoppingList.reduce(
    (sum, item) => sum + (item.estimatedPrice || 0),
    0
  );

  const updatedPlan: MealPlanData = {
    ...currentPlan,
    days: updatedDays,
    totalEstimatedCost,
  };

  return { updatedPlan, shoppingList };
}
