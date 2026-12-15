/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CompressedImage {
  base64: string;
  mimeType: string;
  previewUrl: string;
}

/**
 * Komprimerer et mobilbillede (f.eks. fra iPhone/Android kamera) i browseren
 * til maks 1280px bredde/højde og JPEG 0.78 kvalitet, så upload til AI er lynhurtig.
 */
export async function compressImageFile(file: File): Promise<CompressedImage> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Kunne ikke læse billedfilen."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Kunne ikke indlæse billedet."));
    image.src = dataUrl;
  });

  const MAX_DIM = 1280;
  let { width, height } = img;
  if (width > MAX_DIM || height > MAX_DIM) {
    if (width >= height) {
      height = Math.round((height * MAX_DIM) / width);
      width = MAX_DIM;
    } else {
      width = Math.round((width * MAX_DIM) / height);
      height = MAX_DIM;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      base64: dataUrl,
      mimeType: file.type || "image/jpeg",
      previewUrl: dataUrl,
    };
  }

  ctx.drawImage(img, 0, 0, width, height);
  const compressed = canvas.toDataURL("image/jpeg", 0.78);

  return {
    base64: compressed,
    mimeType: "image/jpeg",
    previewUrl: compressed,
  };
}
