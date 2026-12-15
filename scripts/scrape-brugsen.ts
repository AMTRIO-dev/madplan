/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { fetchPage } from "./lib/fetchPage.ts";
import { saveHtml } from "./lib/saveHtml.ts";

async function scrapeBrugsen() {
  const url = "https://brugsen.coop.dk/avis-pdf/";
  const source = "Brugsen";
  const filename = "brugsen.html";

  console.log(`[${source}] Starter scraping af: ${url}`);

  try {
    const { html, statusCode, pageTitle } = await fetchPage(url, source);
    const { filePath } = saveHtml(filename, html);

    console.log(`[${source}] Scraped med succes!`);
    console.log(`  - Kilde: ${source}`);
    console.log(`  - Status code: ${statusCode}`);
    console.log(`  - Antal tegn HTML: ${html.length}`);
    console.log(`  - Sidetitel extracted: ${pageTitle || "Ingen titel fundet"}`);
    console.log(`  - Filnavn gemt: ${filename} (Sti: ${filePath})`);
  } catch (error: any) {
    console.error(`[${source}] Fejl under scraping:`, error.message || error);
  }
}

scrapeBrugsen();
