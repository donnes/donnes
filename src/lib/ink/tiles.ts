import type { InkItem } from "./types";

const TILE = 192;
const TILE_RADIUS = 0.22;

export type TileBank = {
  canvasFor(id: string): HTMLCanvasElement | null;
  urlFor(id: string): string;
};

/** Draws every mark into the same rounded-square tile and caches both canvas and data URL. */
export function createTileBank(
  items: Record<string, InkItem>,
  images: Record<string, HTMLImageElement>,
): TileBank {
  const canvases = new Map<string, HTMLCanvasElement>();
  const urls = new Map<string, string>();

  function canvasFor(id: string): HTMLCanvasElement | null {
    const cached = canvases.get(id);
    if (cached) return cached;
    const it = items[id];
    if (!it) return null;
    const img = it.logo ? images[it.logo] : undefined;
    if (it.logo && !img) return null;

    const c = document.createElement("canvas");
    c.width = TILE;
    c.height = TILE;
    const g = c.getContext("2d");
    if (!g) return null;

    g.beginPath();
    g.roundRect(0, 0, TILE, TILE, TILE * TILE_RADIUS);
    g.clip();
    g.fillStyle = it.tileBg ?? "#151515";
    g.fillRect(0, 0, TILE, TILE);

    if (img) {
      const w = TILE * (it.logoScale ?? 1);
      g.imageSmoothingQuality = "high";
      g.drawImage(img, (TILE - w) / 2, (TILE - w) / 2, w, w);
    } else if (it.mono) {
      g.fillStyle = "#efede6";
      g.font = `500 ${TILE * 0.5}px "IBM Plex Mono", ui-monospace, monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(it.mono, TILE / 2, TILE * 0.53);
    }

    canvases.set(id, c);
    return c;
  }

  function urlFor(id: string): string {
    const cached = urls.get(id);
    if (cached) return cached;
    const c = canvasFor(id);
    if (!c) return "";
    const url = c.toDataURL();
    urls.set(id, url);
    return url;
  }

  return { canvasFor, urlFor };
}
