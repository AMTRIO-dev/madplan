/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Henter en webside, returnerer HTML, statuskode og forsøger at udtrække sidetitlen.
 * 
 * @param url URL'en der skal hentes
 * @param sourceName Navn på kilden (til logning/fejlvisning)
 */
export async function fetchPage(
  url: string,
  sourceName: string
): Promise<{ html: string; statusCode: number; pageTitle: string | null }> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8"
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP krisetegn! Status: ${response.status} ${response.statusText}`);
    }

    const html = await response.text();
    const statusCode = response.status;

    // Prøv at udtrække sidetitlen vha. regex
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    const pageTitle = titleMatch && titleMatch[1] ? titleMatch[1].trim() : null;

    return {
      html,
      statusCode,
      pageTitle
    };
  } catch (error: any) {
    throw new Error(`[${sourceName}] Kunne ikke hente siden: ${error.message || error}`);
  }
}
