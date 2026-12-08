import { BAYER8, clamp01, easeOut, hash, lumAt, smooth, vnoise } from "./math";
import type { InkSound } from "./sound";
import type { TileBank } from "./tiles";
import type { InkItem } from "./types";

type Point = { x: number; y: number };

type DitherLayer = {
  canvas: HTMLCanvasElement;
  P: number;
  ox: number;
  oy: number;
  cols: number;
  rows: number;
  from: Float32Array | null;
  to: Float32Array | null;
  resize(ox: number, oy: number, w: number, h: number): void;
  field(
    key: string,
    draw: (g: CanvasRenderingContext2D) => boolean | undefined,
    inkOf: (lum: number, x: number, y: number) => number,
  ): Float32Array | null;
  draw(ek: number, light: Point | null, strokes: Float32Array | null): void;
};

const INK_ABGR = 0xff151515;

/**
 * 1-bit ordered dither layer. Two layers share one transition:
 * - art layer (portrait, logo tiles, pen strokes) on a coarse 3px grid
 * - shots layer (app screenshots) on a 1px grid so UI stays readable
 */
function makeLayer(
  canvas: HTMLCanvasElement,
  P: number,
  sweep: boolean,
): DitherLayer {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d context unavailable");

  let ox = 0;
  let oy = 0;
  let cols = 0;
  let rows = 0;
  let img: ImageData = ctx.createImageData(1, 1);
  let buf = new Uint32Array(img.data.buffer);
  let order = new Float32Array(0);
  let cleared = true;
  const cache = new Map<string, Float32Array>();

  const layer: DitherLayer = {
    canvas,
    P,
    ox: 0,
    oy: 0,
    cols: 0,
    rows: 0,
    from: null,
    to: null,

    resize(nx, ny, w, h) {
      ox = nx;
      oy = ny;
      cols = Math.max(1, Math.ceil(w / P));
      rows = Math.max(1, Math.ceil(h / P));
      layer.ox = ox;
      layer.oy = oy;
      layer.cols = cols;
      layer.rows = rows;
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.left = `${ox}px`;
      canvas.style.top = `${oy}px`;
      canvas.style.width = `${cols * P}px`;
      canvas.style.height = `${rows * P}px`;
      img = ctx.createImageData(cols, rows);
      buf = new Uint32Array(img.data.buffer);
      // Random order for dissolve, or right-to-left dithered edge for sweep.
      order = Float32Array.from({ length: cols * rows }, (_, i) => {
        const x = i % cols;
        const r = hash(x, (i / cols) | 0);
        return sweep ? 0.82 * (1 - x / cols) + 0.18 * r : r;
      });
      cache.clear();
      cleared = false;
    },

    field(key, draw, inkOf) {
      const hit = cache.get(key);
      if (hit) return hit;
      const c = document.createElement("canvas");
      c.width = cols;
      c.height = rows;
      const g = c.getContext("2d", { willReadFrequently: true });
      if (!g) return null;
      g.imageSmoothingQuality = "high";
      if (draw(g) === false) return null;
      const d = g.getImageData(0, 0, cols, rows).data;
      const f = new Float32Array(cols * rows);
      for (let i = 0; i < f.length; i++) {
        const a = d[i * 4 + 3] / 255;
        if (a) f[i] = a * inkOf(lumAt(d, i), i % cols, (i / cols) | 0);
      }
      cache.set(key, f);
      return f;
    },

    draw(ek, light, strokes) {
      const { from, to } = layer;
      if (!from && !to && !strokes) {
        if (!cleared) {
          buf.fill(0);
          ctx.putImageData(img, 0, 0);
          cleared = true;
        }
        return;
      }
      cleared = false;
      buf.fill(0);

      const sig = 70 / P;
      const sig2 = 2 * sig * sig;
      const reachR = sig * 3;
      const reach = reachR * reachR;
      const lx = light ? (light.x - ox) / P : 0;
      const ly = light ? (light.y - oy) / P : 0;
      const hasLight = light !== null;
      const lyMin = hasLight ? Math.max(0, Math.floor(ly - reachR)) : 1;
      const lyMax = hasLight ? Math.min(rows - 1, Math.ceil(ly + reachR)) : 0;
      const lxMin = hasLight ? Math.max(0, Math.floor(lx - reachR)) : 1;
      const lxMax = hasLight ? Math.min(cols - 1, Math.ceil(lx + reachR)) : 0;
      const settled = ek >= 1;

      for (let y = 0; y < rows; y++) {
        const by = (y & 7) << 3;
        const rowOff = y * cols;
        const rowLight = hasLight && y >= lyMin && y <= lyMax;
        const dy2 = rowLight ? (y - ly) * (y - ly) : 0;

        for (let x = 0; x < cols; x++) {
          const i = rowOff + x;
          const src = settled ? to : order[i] < ek ? to : from;
          let v = src ? src[i] : 0;
          if (rowLight && x >= lxMin && x <= lxMax) {
            const dx = x - lx;
            const d2 = dx * dx + dy2;
            if (d2 < reach) v -= 0.6 * Math.exp(-d2 / sig2);
          }
          if (strokes) v += strokes[i];
          if (v > BAYER8[by | (x & 7)]) buf[i] = INK_ABGR;
        }
      }
      ctx.putImageData(img, 0, 0);
    },
  };

  return layer;
}

type Boxes = {
  portrait: { x: number; y: number; size: number };
  logo: { x: number; y: number; size: number };
  shotWidth: number;
};

export type InkCanvasController = {
  setActive(id: string | null): void;
  setPaused(paused: boolean): void;
  refresh(): void;
  destroy(): void;
};

export function createInkCanvas(opts: {
  site: HTMLElement;
  sceneCanvas: HTMLCanvasElement;
  shotsCanvas: HTMLCanvasElement;
  items: Record<string, InkItem>;
  images: Record<string, HTMLImageElement>;
  tiles: TileBank;
  sound: InkSound;
  calm: boolean;
}): InkCanvasController {
  const { site, sceneCanvas, shotsCanvas, items, images, tiles, sound, calm } =
    opts;
  const art = makeLayer(sceneCanvas, 3, false);
  const shots = makeLayer(shotsCanvas, 1, true);

  let boxes: Boxes = {
    portrait: { x: 0, y: 0, size: 1 },
    logo: { x: 0, y: 0, size: 1 },
    shotWidth: 1,
  };
  let strokes = new Float32Array(0);
  let inkLeft = false;
  let pointer: Point | null = null;
  let pen: { x: number; y: number; sound: number } | null = null;
  let dirty = true;
  let paused = false;
  let activeId: string | null = null;
  let k = 1;

  function portraitField() {
    const b = boxes.portrait;
    const cx = b.x + b.size / 2;
    const cy = b.y + b.size / 2;
    const rad = b.size / 2;
    return art.field(
      "me",
      (g) => {
        if (!images.me) return false;
        g.drawImage(images.me, b.x, b.y, b.size, b.size);
        return undefined;
      },
      (lum, x, y) =>
        (1 - clamp01((lum - 0.5) * 1.45 + 0.56)) ** 1.1 *
        smooth(1, 0.6, Math.hypot(x - cx, y - cy) / rad),
    );
  }

  function logoField(id: string) {
    const b = boxes.logo;
    return art.field(
      `logo:${id}`,
      (g) => {
        const t = tiles.canvasFor(id);
        if (!t) return false;
        g.drawImage(t, b.x, b.y, b.size, b.size);
        return undefined;
      },
      (lum) => 1 - lum * 0.94,
    );
  }

  function shotField(id: string) {
    const shotKey = items[id]?.shot;
    const im = shotKey ? images[shotKey] : undefined;
    if (!im) return null;
    const w = Math.round(boxes.shotWidth);
    const h = Math.round(im.height * (w / im.width));
    return shots.field(
      id,
      (g) => {
        g.save();
        g.beginPath();
        g.roundRect(1, 1, w, h, 12);
        g.clip();
        g.drawImage(im, 1, 1, w, h);
        g.restore();
        g.strokeStyle = "#fff";
        g.lineWidth = 2;
        g.beginPath();
        g.roundRect(2, 2, w - 2, h - 2, 12);
        g.stroke();
        return undefined;
      },
      (lum, _x, y) =>
        smooth(0.2, 0.55, lum) * smooth(shots.rows, shots.rows * 0.78, y),
    );
  }

  const hasShot = (id: string | null): id is string =>
    Boolean(id && items[id]?.shot);
  const artFor = (id: string | null) =>
    !id ? portraitField() : hasShot(id) ? null : logoField(id);
  const shotFor = (id: string | null) => (hasShot(id) ? shotField(id) : null);

  function resize() {
    const W = site.clientWidth;
    const H = site.clientHeight;
    if (!W || !H) return;
    art.resize(0, 0, W, H);
    strokes = new Float32Array(art.cols * art.rows);
    inkLeft = false;

    const { cols, rows } = art;
    const wide = W >= 900;
    const size = Math.round(
      wide
        ? Math.min(rows * 0.86, cols * 0.5)
        : Math.min(cols * 0.85, rows * 0.42),
    );
    const cx = wide ? cols * 0.64 : cols / 2;
    const cy = wide ? rows * 0.48 : rows * 0.34;
    const ls = Math.round(size * 0.56);

    boxes = {
      portrait: {
        x: Math.round(cx - size / 2),
        y: Math.round(cy - size / 2),
        size,
      },
      logo: {
        x: Math.round(cx - ls / 2),
        y: Math.round(cy - ls / 2),
        size: ls,
      },
      shotWidth: wide ? W * 0.72 : W * 1.15,
    };

    if (wide) {
      shots.resize(
        Math.round(W * 0.4),
        Math.round(H * 0.11),
        W - Math.round(W * 0.4),
        Math.round(H * 0.66),
      );
    } else {
      shots.resize(
        Math.round(W * 0.06),
        Math.round(H * 0.16),
        W - Math.round(W * 0.06),
        Math.round(H * 0.26),
      );
    }

    art.from = art.to = artFor(activeId);
    shots.from = shots.to = shotFor(activeId);
    k = 1;
    dirty = true;
  }

  function setActive(id: string | null) {
    activeId = id;
    const pairs: [DitherLayer, Float32Array | null][] = [
      [art, artFor(id)],
      [shots, shotFor(id)],
    ];
    for (const [layer, next] of pairs) {
      layer.from = k >= 0.5 ? layer.to : layer.from;
      layer.to = next;
    }
    k = calm ? 1 : 0;
    dirty = true;
    sound.dissolve();
  }

  // Pen: pressing and dragging on the paper leaves an ink stroke that stays while held and dries off after release.
  const PEN_R = 9 / art.P;
  function dab(cx: number, cy: number, r: number) {
    const { cols, rows } = art;
    const y0 = Math.max(0, Math.floor(cy - r - 2));
    const y1 = Math.min(rows - 1, Math.ceil(cy + r + 2));
    const x0 = Math.max(0, Math.floor(cx - r - 2));
    const x1 = Math.min(cols - 1, Math.ceil(cx + r + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d =
          Math.hypot(x - cx, y - cy) *
          (1 + 0.35 * (vnoise(x * 0.3, y * 0.3) - 0.5));
        const v = smooth(r + 1.2, r - 1.2, d) * 1.2;
        const i = y * cols + x;
        if (v > strokes[i]) strokes[i] = v;
      }
    }
    inkLeft = true;
    dirty = true;
  }

  function penTo(p: Point) {
    if (!pen) return;
    const ax = p.x / art.P;
    const ay = p.y / art.P;
    const bx = pen.x / art.P;
    const by = pen.y / art.P;
    const dist = Math.hypot(ax - bx, ay - by);
    const steps = Math.max(1, Math.ceil(dist / (PEN_R * 0.4)));
    for (let s = 1; s <= steps; s++) {
      dab(bx + ((ax - bx) * s) / steps, by + ((ay - by) * s) / steps, PEN_R);
    }
    const now = performance.now();
    if (dist > 0.5 && now - pen.sound > 45) {
      sound.scratch(dist);
      pen.sound = now;
    }
    pen.x = p.x;
    pen.y = p.y;
  }

  const local = (e: PointerEvent): Point => {
    const o = site.getBoundingClientRect();
    return { x: e.clientX - o.left, y: e.clientY - o.top };
  };

  const onMove = (e: PointerEvent) => {
    if (paused) return;
    pointer = local(e);
    if (pen) penTo(pointer);
    dirty = true;
  };
  const onLeave = () => {
    pointer = null;
    if (!paused) dirty = true;
  };
  const onDown = (e: PointerEvent) => {
    if (paused) return;
    const target = e.target as Element | null;
    if (target?.closest("a,button,.veil,.sheet")) return;
    pointer = local(e);
    pen = { ...pointer, sound: 0 };
    dab(pointer.x / art.P, pointer.y / art.P, PEN_R * 1.5);
    sound.blot();
  };
  const onUp = () => {
    pen = null;
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", onLeave);
  site.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  window.addEventListener("resize", resize);
  resize();

  let raf = 0;
  let last = performance.now();
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (paused) return;

    if (k < 1) {
      k = Math.min(1, k + dt / 0.6);
      dirty = true;
    }
    if (inkLeft && !pen) {
      const dry = Math.exp(-dt / 0.6);
      let any = false;
      for (let i = 0; i < strokes.length; i++) {
        if (strokes[i]) {
          strokes[i] = strokes[i] > 0.01 ? strokes[i] * dry : 0;
          any = true;
        }
      }
      inkLeft = any;
      dirty = true;
    }
    if (!dirty) return;
    dirty = false;
    const ek = easeOut(k);
    const light = pen ? null : pointer;
    art.draw(ek, light, inkLeft ? strokes : null);
    shots.draw(ek, light, null);
  }
  raf = requestAnimationFrame(frame);

  return {
    setActive,
    setPaused(next) {
      paused = next;
      if (next) pen = null;
      else dirty = true;
    },
    refresh() {
      resize();
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      site.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", resize);
    },
  };
}
