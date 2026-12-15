/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from "fs";
import * as path from "path";

/**
 * Gemmer HTML-indholdet i den angivne fil i /data mappen.
 * Opretter mappen hvis den ikke allerede eksisterer.
 * 
 * @param filename Navnet på den fil der skal gemmes (f.eks. "rema.html")
 * @param html HTML-indholdet der skal gemmes
 */
export function saveHtml(filename: string, html: string): { filePath: string; bytes: number } {
  const dataDir = path.join(process.cwd(), "data");
  
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const filePath = path.join(dataDir, filename);
  fs.writeFileSync(filePath, html, "utf-8");

  return {
    filePath,
    bytes: Buffer.from(html).length
  };
}
