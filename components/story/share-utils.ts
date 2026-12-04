export type ShareCardSize = "portrait" | "square";

export function getShareCardDimensions(size: ShareCardSize) {
  return { width: 540, height: size === "portrait" ? 960 : 540, pixelRatio: 2 as const };
}

export function dataUrlToPngFile(dataUrl: string, fileName: string): File {
  const comma = dataUrl.indexOf(",");
  if (comma < 0) throw new Error("PNG kartı oluşturulamadı.");
  const binary = atob(dataUrl.slice(comma + 1));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
  return new File([bytes], fileName, { type: "image/png" });
}
