/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Offer, OfferCategory, OffersResponse, StoreId } from "../src/lib/types";

// 5683 Haarby, Fyn
const HAARBY_LAT = 55.2224;
const HAARBY_LNG = 10.1225;
const HAARBY_RADIUS_METERS = 5000;

// Public Tjek / eTilbudsavis API key (same public key used by rema1000.dk/avis)
const TJEK_API_BASE = "https://squid-api.tjek.com/v2";
const TJEK_API_KEY =
  process.env.TJEK_API_KEY || "00hok01y9tkb38say9mm4r452iigb061";

interface StoreConfig {
  store: StoreId;
  storeName: string;
  dealerId: string;
  defaultSourceUrl: string;
}

const HAARBY_STORES: StoreConfig[] = [
  {
    store: "rema",
    storeName: "REMA 1000",
    dealerId: "11deC",
    defaultSourceUrl: "https://rema1000.dk/avis",
  },
  {
    store: "netto",
    storeName: "Netto",
    dealerId: "9ba51",
    defaultSourceUrl: "https://netto.dk/netto-avisen/",
  },
  {
    store: "superbrugsen",
    storeName: "SuperBrugsen",
    dealerId: "0b1e8",
    defaultSourceUrl: "https://superbrugsen.coop.dk/avis/",
  },
];

interface TjekOffer {
  id: string;
  heading?: string;
  description?: string;
  pricing?: {
    price?: number | null;
    pre_price?: number | null;
    currency?: string;
  };
  quantity?: {
    unit?: { symbol?: string; si?: { symbol?: string; factor?: number } };
    size?: { from?: number; to?: number };
    pieces?: { from?: number; to?: number; min?: number; max?: number };
  };
  images?: {
    thumb?: string;
    view?: string;
  };
  run_from?: string;
  run_till?: string;
  dealer_id?: string;
  catalog_id?: string;
  branding?: {
    name?: string;
    website?: string;
  };
}

// Patterns that clearly indicate non-dinner / non-food items
const NON_FOOD_PATTERNS = [
  /\b(toiletpapir|køkkenrulle|vaskemiddel|skyllemiddel|opvask|opvasketabs|rengøring|sæbe|shampoo|balsam|tandpasta|tandbørste|deodorant|creme|lotion|bleer|bind|tamponer|vådservietter|servietter)\b/i,
  /\b(spritus|spiritus|vodka|gin|rom|whisky|snaps|akvavit|likør|gløgg|rødvin|hvidvin|rosévin|champagne|prosecco|cava|portvin|ripasso|barolo|shiraz|cabernet|merlot|chardonnay|sauvignon|øl|pilsner|carlsberg|tuborg|royal|classic|cider|somersby|sodavand|cola|pepsi|faxe kondi|fanta|sprite|energidrik|monster|red bull)\b/i,
  /\b(slik|chokolade|vingummi|lakrids|bolsjer|marcipan|konfekt|chips|popcorn|julekalender|pebernødder|klejner|æbleskiver|småkager|kiks|toms|haribo|marabou|kims|pringles)\b/i,
  /\b(hundemad|kattemad|kattegrus|dyrefoder|hundefoder|kattefoder|fuglefoder)\b/i,
  /\b(stearinlys|fyrfadslys|juletræ|julepynt|nisser|gavepapir|batteri|pære|led|strømper|sokker|jakke|trøje|bukser|sko|støvler|tæppe|pude|dyne|sengetøj|håndklæde|legetøj|lego|puslespil|bog|magasin|blomster|buket|julestjerne|orkidé|potteplante|gryde|pande|bagesæt|kniv|termokande|glas|krus)\b/i,
  /\b(kaffe|kaffebønner|nescafe|gevalia|merrild|bki|tebrev|kapsler)\b/i,
];

const MEMBERSHIP_PATTERNS = [
  /\b(medlem|coop\s*app|coop-app|plus\s*pris|netto\+|app-pris|kun i app)\b/i,
];

function isFoodOffer(title: string, description: string): boolean {
  const combined = `${title} ${description}`.toLowerCase();
  if (!title.trim()) return false;
  for (const pattern of NON_FOOD_PATTERNS) {
    if (pattern.test(combined)) {
      return false;
    }
  }
  return true;
}

function categorizeOffer(title: string, description: string): OfferCategory {
  const text = `${title} ${description}`.toLowerCase();

  if (
    /\b(frossen|frosne|frost|dybfrost|fiskefrikadell|pommes|is|flødeis)\b/.test(text)
  ) {
    return "frost";
  }
  if (
    /\b(kylling|oksekød|hakket|svinekød|flæskesteg|flæsk|medister|bacon|pølse|pølser|skinke|leverpostej|and|andebryst|kalkun|kalv|laks|torsk|fisk|rejer|sild|makrel|tun|frikadell|kotelet|mørbrad|nakkefilet|bøf|steak|ribeye|entrecote|culotte|spaghetti bolognese|kødboller|hamburgerryg|kamsteg|ribbensteg|røget|pålæg|spegepølse)\b/.test(
      text
    )
  ) {
    return "kød";
  }
  if (
    /\b(kartof|gulerod|gulerødd|løg|porre|broccoli|blomkål|hvidkål|rødkål|spidskål|salat|agurk|tomat|peberfrugt|squash|aubergine|champignon|svampe|spinat|grønkål|ærter|bønner|majs|avocado|æble|æbler|pære|banan|appelsin|clementin|citron|lime|bær|jordbær|blåbær|vindruer|grønt|frugt|krydderurt|persille|purløg|hvidløg|ingefær|selleri|rødbede|pastinak)\b/.test(
      text
    )
  ) {
    return "grønt";
  }
  if (
    /\b(mælk|fløde|piskefløde|madlavningsfløde|smør|lurpak|kærgården|bakkedal|ost|danbo|mozzarella|parmesan|cheddar|feta|flødeost|hytteost|yoghurt|skyr|ymer|kærnemælk|creme fraiche|æg|skrabeæg|frilandsæg)\b/.test(
      text
    )
  ) {
    return "mejeri";
  }
  if (
    /\b(rugbrød|franskbrød|boller|rundstyk|toastbrød|ciabatta|flute|pitabrød|tortilla|wraps|knækbrød|brød|bager)\b/.test(
      text
    )
  ) {
    return "brød";
  }
  if (
    /\b(pasta|spaghetti|penne|lasagne|ris|nudler|mel|havregryn|sukker|olie|olivenolie|rapsolie|hakkede tomater|flåede tomater|tomatpuré|ketchup|remoulade|mayonnaise|sennep|dressing|sauce|sovs|bouillon|karry|krydderi|kokosmælk|bønner på dåse|kikærter|linser|pesto|syltetøj|marmelade|honning|leverpostej|rødkål på glas|asier|rødbeder)\b/.test(
      text
    )
  ) {
    return "kolonial";
  }

  return "andet";
}

function formatQuantity(q?: TjekOffer["quantity"]): string | undefined {
  if (!q) return undefined;
  const parts: string[] = [];

  if (q.pieces?.from && q.pieces.from > 1) {
    if (q.pieces.to && q.pieces.to !== q.pieces.from) {
      parts.push(`${q.pieces.from}-${q.pieces.to} stk`);
    } else {
      parts.push(`${q.pieces.from} stk`);
    }
  }

  if (q.size?.from && q.unit?.symbol) {
    const fromStr = Number.isInteger(q.size.from)
      ? String(q.size.from)
      : q.size.from.toFixed(2).replace(/\.?0+$/, "");
    if (q.size.to && q.size.to !== q.size.from) {
      const toStr = Number.isInteger(q.size.to)
        ? String(q.size.to)
        : q.size.to.toFixed(2).replace(/\.?0+$/, "");
      parts.push(`${fromStr}-${toStr} ${q.unit.symbol}`);
    } else {
      parts.push(`${fromStr} ${q.unit.symbol}`);
    }
  }

  return parts.length > 0 ? parts.join(" · ") : undefined;
}

function computeUnitPrice(
  price: number | null,
  q?: TjekOffer["quantity"]
): string | undefined {
  if (price === null || !q?.size?.from || !q?.unit?.si?.symbol || !q?.unit?.si?.factor) {
    return undefined;
  }
  const pieces = q.pieces?.from && q.pieces.from > 0 ? q.pieces.from : 1;
  const siAmount = q.size.from * q.unit.si.factor * pieces;
  if (siAmount <= 0) return undefined;
  const perUnit = price / siAmount;
  if (!Number.isFinite(perUnit) || perUnit <= 0 || perUnit > 5000) return undefined;
  return `${perUnit.toFixed(2).replace(".", ",")} kr/${q.unit.si.symbol}`;
}

function extractDateOnly(iso?: string): string {
  if (!iso) return new Date().toISOString().slice(0, 10);
  return iso.slice(0, 10);
}

// Simple in-memory cache (1 hour)
let cachedResult: { expiresAt: number; data: OffersResponse } | null = null;

async function fetchDealerOffers(cfg: StoreConfig): Promise<Offer[]> {
  const url = `${TJEK_API_BASE}/offers?r_lat=${HAARBY_LAT}&r_lng=${HAARBY_LNG}&r_radius=${HAARBY_RADIUS_METERS}&dealer_ids=${cfg.dealerId}&limit=100`;

  const response = await fetch(url, {
    headers: {
      "X-Api-Key": TJEK_API_KEY,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Tjek API fejl for ${cfg.storeName}: HTTP ${response.status}`);
  }

  const raw: TjekOffer[] = await response.json();
  const nowMs = Date.now();
  const upcomingCutoffMs = nowMs + 48 * 60 * 60 * 1000;

  const activeOffers: Offer[] = [];
  const upcomingOffers: Offer[] = [];
  const seenKeys = new Set<string>();

  for (const item of raw) {
    const title = (item.heading || "").trim();
    const description = (item.description || "").trim();
    if (!isFoodOffer(title, description)) continue;

    const price =
      typeof item.pricing?.price === "number" ? item.pricing.price : null;
    if (price === null || price <= 0) continue;

    const runFromMs = item.run_from ? Date.parse(item.run_from) : nowMs - 1000;
    const runTillMs = item.run_till
      ? Date.parse(item.run_till)
      : nowMs + 7 * 24 * 3600 * 1000;

    if (runTillMs < nowMs) continue; // Expired

    const isUpcoming = runFromMs > nowMs;
    if (isUpcoming && runFromMs > upcomingCutoffMs) continue; // Too far in the future

    const dedupeKey = `${cfg.store}:${title.toLowerCase()}:${price}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    const requiresMembership = MEMBERSHIP_PATTERNS.some((p) =>
      p.test(`${title} ${description}`)
    );

    const normalized: Offer = {
      id: `${cfg.store}-${item.id}`,
      store: cfg.store,
      storeName: cfg.storeName,
      title,
      description: description || undefined,
      price,
      quantityLabel: formatQuantity(item.quantity),
      unitPrice: computeUnitPrice(price, item.quantity),
      category: categorizeOffer(title, description),
      validFrom: extractDateOnly(item.run_from),
      validTo: extractDateOnly(item.run_till),
      isUpcoming,
      requiresMembership,
      sourceUrl: cfg.defaultSourceUrl,
      imageUrl: item.images?.view || item.images?.thumb || undefined,
    };

    if (isUpcoming) {
      upcomingOffers.push(normalized);
    } else {
      activeOffers.push(normalized);
    }
  }

  // Prefer currently active offers; if a store is mid-week-transition with few active food offers, top up with soon-starting offers
  const combined =
    activeOffers.length >= 12
      ? activeOffers
      : [...activeOffers, ...upcomingOffers];

  // Prioritize clear dinner categories over "andet"
  const categoryWeight: Record<OfferCategory, number> = {
    kød: 1,
    grønt: 2,
    mejeri: 3,
    brød: 4,
    kolonial: 5,
    frost: 6,
    andet: 7,
  };

  combined.sort((a, b) => {
    const cw = categoryWeight[a.category] - categoryWeight[b.category];
    if (cw !== 0) return cw;
    return (a.price ?? 999) - (b.price ?? 999);
  });

  return combined;
}

export async function getHaarbyOffers(forceRefresh = false): Promise<OffersResponse> {
  const now = Date.now();
  if (!forceRefresh && cachedResult && cachedResult.expiresAt > now) {
    return cachedResult.data;
  }

  const results = await Promise.allSettled(
    HAARBY_STORES.map((cfg) => fetchDealerOffers(cfg))
  );

  const allOffers: Offer[] = [];
  const counts: Record<StoreId, number> = {
    rema: 0,
    netto: 0,
    superbrugsen: 0,
  };

  results.forEach((res, idx) => {
    const store = HAARBY_STORES[idx].store;
    if (res.status === "fulfilled") {
      allOffers.push(...res.value);
      counts[store] = res.value.length;
    } else {
      console.error(`Kunne ikke hente tilbud for ${store}:`, res.reason);
    }
  });

  if (allOffers.length === 0) {
    throw new Error("Kunne ikke hente tilbud fra nogen butikker i 5683 Haarby.");
  }

  const data: OffersResponse = {
    offers: allOffers,
    fetchedAt: new Date().toISOString(),
    location: "5683 Haarby",
    source: "live",
    counts,
  };

  cachedResult = {
    expiresAt: now + 60 * 60 * 1000, // 1 hour in-memory cache
    data,
  };

  return data;
}
