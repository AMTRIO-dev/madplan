/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Offer, Recipe } from "./types";

export const MOCK_OFFERS: Offer[] = [
  // REMA 1000
  {
    id: "off-rema-kylling",
    store: "rema",
    storeName: "REMA 1000",
    title: "Frisk Kyllingebryst",
    price: 39,
    unitPrice: "86.67 kr/kg",
    category: "kød",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: false,
    sourceUrl: "https://rema1000.dk/avis",
    imageUrl: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "off-rema-kartofler",
    store: "rema",
    storeName: "REMA 1000",
    title: "Danske Nye Kartofler",
    price: 12,
    unitPrice: "12.00 kr/kg",
    category: "grønt",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: false,
    sourceUrl: "https://rema1000.dk/avis",
    imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "off-rema-oksekod",
    store: "rema",
    storeName: "REMA 1000",
    title: "Hakket Oksekød 8-12%",
    price: 35,
    unitPrice: "70.00 kr/kg",
    category: "kød",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: false,
    sourceUrl: "https://rema1000.dk/avis",
    imageUrl: "https://images.unsplash.com/photo-1588168333986-50d8184b1c3e?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "off-rema-rugbrod",
    store: "rema",
    storeName: "REMA 1000",
    title: "Mørkt Rugbrød, Solsikke",
    price: 14,
    unitPrice: "14.00 kr/stk",
    category: "brød",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: false,
    sourceUrl: "https://rema1000.dk/avis",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=200"
  },

  // Netto
  {
    id: "off-netto-tomater",
    store: "netto",
    storeName: "Netto",
    title: "Danske Bakketomater",
    price: 15,
    unitPrice: "30.00 kr/kg",
    category: "grønt",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: false,
    sourceUrl: "https://netto.dk/netto-avisen/",
    imageUrl: "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "off-netto-pasta",
    store: "netto",
    storeName: "Netto",
    title: "Fuldkorns Pasta / Spaghetti",
    price: 10,
    unitPrice: "20.00 kr/kg",
    category: "kolonial",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: false,
    sourceUrl: "https://netto.dk/netto-avisen/",
    imageUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "off-netto-maelkr",
    store: "netto",
    storeName: "Netto",
    title: "Øologisk Letmælk",
    price: 12,
    unitPrice: "12.00 kr/l",
    category: "mejeri",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: false,
    sourceUrl: "https://netto.dk/netto-avisen/",
    imageUrl: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "off-netto-broccoli",
    store: "netto",
    storeName: "Netto",
    title: "Frossen Broccoli",
    price: 16,
    unitPrice: "32.00 kr/kg",
    category: "frost",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: false,
    sourceUrl: "https://netto.dk/netto-avisen/",
    imageUrl: "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&q=80&w=200"
  },

  // Brugsen
  {
    id: "off-brugsen-aeg",
    store: "brugsen",
    storeName: "Brugsen",
    title: "Frilandsæg (10 stk)",
    price: 22,
    unitPrice: "2.20 kr/stk",
    category: "mejeri",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: true,
    sourceUrl: "https://brugsen.coop.dk/avis-pdf/",
    imageUrl: "https://images.unsplash.com/photo-1516448620398-c5f44bf9f441?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "off-brugsen-ost",
    store: "brugsen",
    storeName: "Brugsen",
    title: "Danbo Skæreost",
    price: 25,
    unitPrice: "50.00 kr/kg",
    category: "mejeri",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: false,
    sourceUrl: "https://brugsen.coop.dk/avis-pdf/",
    imageUrl: "https://images.unsplash.com/photo-1486299267070-83823f5448dd?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "off-brugsen-fisk",
    store: "brugsen",
    storeName: "Brugsen",
    title: "Gode Fiskefrikadeller",
    price: 30,
    unitPrice: "60.00 kr/kg",
    category: "frost",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: false,
    sourceUrl: "https://brugsen.coop.dk/avis-pdf/",
    imageUrl: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: "off-brugsen-gulerodder",
    store: "brugsen",
    storeName: "Brugsen",
    title: "Økologiske Gulerødder",
    price: 10,
    unitPrice: "10.00 kr/kg",
    category: "grønt",
    validFrom: "2026-05-22",
    validTo: "2026-05-28",
    requiresMembership: false,
    sourceUrl: "https://brugsen.coop.dk/avis-pdf/",
    imageUrl: "https://images.unsplash.com/photo-1598170845058-32b996a695e6?auto=format&fit=crop&q=80&w=200"
  }
];

export const MOCK_RECIPES: Recipe[] = [
  {
    id: "rec-kylling-karry",
    title: "Kylling i karry med ris",
    description: "Klassisk cremet karrysauce med kylling, serveret med bløde ris.",
    ingredients: ["Kyllingebryst", "Ris", "Karry", "Mælk", "Løg"],
    categories: ["kød", "kolonial"],
    timeMinutes: 25,
    difficulty: "nem",
    estimatedPrice: 39 + 10, // kylling (fra tilbud) + ris/karry
    usesOfferCategories: ["kød"]
  },
  {
    id: "rec-kartoffel-suppe",
    title: "Kartoffel-porresuppe",
    description: "En varm og fyldig suppe med kartofler og porrer, toppet med ristet bacon/brød.",
    ingredients: ["Kartofler", "Porrer", "Løg", "Mælk", "Rugbrød"],
    categories: ["grønt", "mejeri", "brød"],
    timeMinutes: 30,
    difficulty: "nem",
    estimatedPrice: 12 + 10, // kartofler (fra tilbud) + andet
    usesOfferCategories: ["grønt"]
  },
  {
    id: "rec-pasta-kodsovs",
    title: "Pasta med kødsovs",
    description: "Ungernes favorit: Hakket oksekød i rygende tomatsauce med pasta.",
    ingredients: ["Hakket oksekød", "Pasta", "Tomater", "Løg"],
    categories: ["kød", "kolonial", "grønt"],
    timeMinutes: 20,
    difficulty: "nem",
    estimatedPrice: 35 + 10 + 15, // hakket oksekød + pasta + tomater
    usesOfferCategories: ["kød", "kolonial", "grønt"]
  },
  {
    id: "rec-rugbrod-aeg",
    title: "Rugbrød med æg og tomat",
    description: "Simpelt, sundt og utrolig hurtigt. Nybagte æg på mørkt rugbrød med tomatskiver.",
    ingredients: ["Rugbrød", "Æg", "Tomater"],
    categories: ["brød", "mejeri", "grønt"],
    timeMinutes: 10,
    difficulty: "nem",
    estimatedPrice: 14 + 22 + 15, // rugbrød + æg + tomater (alle på tilbud!)
    usesOfferCategories: ["brød", "mejeri", "grønt"]
  },
  {
    id: "rec-fiskefrikadeller",
    title: "Fiskefrikadeller med kartofler",
    description: "Lune fiskefrikadeller garneret med kogte nye kartofler og en klat remoulade.",
    ingredients: ["Fiskefrikadeller", "Kartofler", "Mælk"],
    categories: ["frost", "grønt"],
    timeMinutes: 20,
    difficulty: "nem",
    estimatedPrice: 30 + 12, // fiskefrikadeller + kartofler
    usesOfferCategories: ["frost", "grønt"]
  },
  {
    id: "rec-aeggekage",
    title: "Æggekage med grønt",
    description: "Pandeserveret æggekage med tomater og purløg på en bund af rugbrød.",
    ingredients: ["Æg", "Mælk", "Tomater", "Rugbrød", "Løg"],
    categories: ["mejeri", "grønt", "brød"],
    timeMinutes: 15,
    difficulty: "nem",
    estimatedPrice: 22 + 12 + 15, // æg + mælk + tomater
    usesOfferCategories: ["mejeri", "grønt", "brød"]
  },
  {
    id: "rec-kylling-fad",
    title: "Kylling i fad med broccoli",
    description: "Kyllingebryst bagt i fad sammen med frossen broccoli og cremet mælkesauce.",
    ingredients: ["Kyllingebryst", "Frossen broccoli", "Mælk", "Ost"],
    categories: ["kød", "frost", "mejeri"],
    timeMinutes: 30,
    difficulty: "middel",
    estimatedPrice: 39 + 16 + 12, // kylling + broccoli + mælk
    usesOfferCategories: ["kød", "frost", "mejeri"]
  },
  {
    id: "rec-grontsagssuppe",
    title: "Grøntsagssuppe",
    description: "En billig suppe fyldt med årstidens grønt, f.eks. kartofler, gulerødder og løg.",
    ingredients: ["Kartofler", "Gulerødder", "Løg"],
    categories: ["grønt"],
    timeMinutes: 25,
    difficulty: "nem",
    estimatedPrice: 12 + 10, // kartofler + gulerødder
    usesOfferCategories: ["grønt"]
  },
  {
    id: "rec-pasta-ost-tomat",
    title: "Pasta med ost og tomat",
    description: "Hurtig hverdagsret med kogt pasta vendt med friske tomater og revet ost.",
    ingredients: ["Pasta", "Ost", "Tomater"],
    categories: ["kolonial", "mejeri", "grønt"],
    timeMinutes: 15,
    difficulty: "nem",
    estimatedPrice: 10 + 25 + 15, // pasta + ost + tomater
    usesOfferCategories: ["kolonial", "mejeri", "grønt"]
  },
  {
    id: "rec-bof-kartofler",
    title: "Bøf med kartofler og gulerødder",
    description: "Klassisk hverdagsret med pandestegte bøffer af oksekød, kartofler og gulerødder.",
    ingredients: ["Hakket oksekød", "Kartofler", "Gulerødder", "Løg"],
    categories: ["kød", "grønt"],
    timeMinutes: 30,
    difficulty: "middel",
    estimatedPrice: 35 + 12 + 10, // oksekød + kartofler + gulerødder
    usesOfferCategories: ["kød", "grønt"]
  }
];
