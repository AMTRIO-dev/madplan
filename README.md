# Mors Madplan (5683 Haarby)

En enkel, mobilvenlig madplan- og indkøbsapp lavet særligt til mor i **5683 Haarby** — med live tilbudsaviser fra **REMA 1000**, **Netto** og **SuperBrugsen**, AI køleskabs-scanning, faste basisvarer, klassiske danske opskrifter og smart butiks-konsolidering.

## Funktioner
- **Live tilbudsaviser for 5683 Haarby (`/api/offers`)**: Henter automatisk aktuelle madtilbud fra REMA 1000, Netto og SuperBrugsen (filtreret for non-food, cached på serveren).
- **Mit Køkken**:
  - **Faste basisvarer** (smør, æg, mælk, løg, kartofler, ris, pasta m.m.) som ét-tryks tænd/sluk-knapper — slå f.eks. "Æg" fra, hvis du er løbet tør, så kommer de automatisk på indkøbslisten.
  - **AI Køleskabs-scan (`/api/scan-fridge`)**: Tag 1 eller flere billeder af køleskab/fryser, og godkend AI'ens forslag med ét tryk.
- **AI Madplan (`/api/mealplan` & `/api/swap-day`)**:
  - Klassisk dansk hverdagsmad (1–2 pers., nemt, mulighed for rester-dage).
  - Fold-ud opskrifter med præcise mængder og trin-for-trin fremgangsmåde.
  - **"Udskift dag"**-knap på hver enkelt dag.
  - **Smart butiksvalg**: Finder de bedste tilbud, men samler indkøbene fornuftigt i typisk 1–2 butikker.
- **Indkøb i to adskilte segmenter**:
  - **Madplanens indkøbsliste** (samlede mængder pr. butik + kopiér til SMS).
  - **Egen huskeliste / Øvrige indkøb** (kaffe, toiletpapir osv. — slettes ikke ved ny madplan).

## Deploy på Vercel (3 nemme trin)
1. Gå til [vercel.com/new](https://vercel.com/new) og importér GitHub-repo'et **`AMTRIO-dev/madplan`**.
2. Under **Environment Variables**, tilføj:
   - `GEMINI_API_KEY` = din nøgle fra [Google AI Studio](https://aistudio.google.com/apikey)
   - `APP_PIN` *(valgfri)* = f.eks. en 4-cifret familie-kode som du indtaster én gang på mors telefon.
3. Tryk **Deploy** — færdig!

## Læg på mors telefon som app (PWA)
- **iPhone (Safari):** Åbn sidens link → tryk på **Del**-ikonet nederst → vælg **Føj til hjemmeskærm**.
- **Android (Chrome):** Åbn sidens link → tryk på menuen (⋮) → vælg **Installer app / Føj til startskærm**.

## Lokal udvikling
```bash
npm install
cp .env.example .env # udfyld GEMINI_API_KEY
npm run dev
```
Appen kører på `http://localhost:3000` (API på `http://localhost:3001`).
