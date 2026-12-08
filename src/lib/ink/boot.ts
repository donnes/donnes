import { createInkCanvas } from "./dither";
import { floripaTime } from "./math";
import { createSound } from "./sound";
import { createTileBank } from "./tiles";
import type { InkItem, InkPayload } from "./types";

const ICON_ON = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6v4h2.5l3.5 3V3L5 6z" fill="currentColor"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.6a6 6 0 0 1 0 8.8"/></svg>`;
const ICON_OFF = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6v4h2.5l3.5 3V3L5 6z" fill="currentColor"/><path d="M11 6l4 4M15 6l-4 4"/></svg>`;
const ICON_EXPAND = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"><path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9"/></svg>`;

const EASE_SHEET = "cubic-bezier(0.32, 0.72, 0, 1)";
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

export function bootInk(root: HTMLElement, payload: InkPayload) {
  const site = root.querySelector<HTMLElement>(".site");
  const ui = root.querySelector<HTMLElement>(".ui");
  const sceneCanvas = root.querySelector<HTMLCanvasElement>("canvas.scene");
  const shotsCanvas = root.querySelector<HTMLCanvasElement>("canvas.shots");
  const lists = root.querySelector<HTMLElement>(".lists");
  const card = root.querySelector<HTMLElement>(".card");
  const veil = root.querySelector<HTMLElement>(".veil");
  const sheet = root.querySelector<HTMLElement>(".sheet");
  const sheetBg = sheet?.querySelector<HTMLElement>(".sheet-bg");
  const sheetTop = sheet?.querySelector<HTMLElement>(".sheet-top");
  const sheetHead = sheet?.querySelector<HTMLElement>(".sheet-head");
  const sheetBody = sheet?.querySelector<HTMLElement>(".sheet-body");
  const closeBtn = sheet?.querySelector<HTMLButtonElement>(".close");
  const toggleBtn = root.querySelector<HTMLButtonElement>(".others-toggle");
  const othersList = root.querySelector<HTMLElement>(".others");
  const soundBtn = root.querySelector<HTMLButtonElement>(".sound");
  const clockEl = root.querySelector<HTMLElement>(".clock");

  if (
    !site ||
    !ui ||
    !sceneCanvas ||
    !shotsCanvas ||
    !lists ||
    !card ||
    !veil ||
    !sheet ||
    !sheetBg ||
    !sheetTop ||
    !sheetHead ||
    !sheetBody ||
    !closeBtn ||
    !toggleBtn ||
    !othersList ||
    !soundBtn ||
    !clockEl
  ) {
    return;
  }

  const els = {
    site,
    ui,
    sceneCanvas,
    shotsCanvas,
    lists,
    card,
    veil,
    sheet,
    sheetBg,
    sheetTop,
    sheetHead,
    sheetBody,
    closeBtn,
    toggleBtn,
    othersList,
    soundBtn,
    clockEl,
  };

  const items: Record<string, InkItem> = Object.fromEntries(
    payload.items.map((it) => [it.id, it]),
  );
  const images: Record<string, HTMLImageElement> = {};
  const tiles = createTileBank(items, images);
  const sound = createSound();
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = createInkCanvas({
    site: els.site,
    sceneCanvas: els.sceneCanvas,
    shotsCanvas: els.shotsCanvas,
    items,
    images,
    tiles,
    sound,
    calm,
  });

  // Load images asynchronously, then populate cached logo tiles & redraw canvas.
  const tileImgs = root.querySelectorAll<HTMLImageElement>("img[data-tile]");
  Promise.all(
    Object.entries(payload.assets).map(
      ([k, src]) =>
        new Promise<void>((res) => {
          const im = new Image();
          im.decoding = "async";
          im.onload = () => {
            images[k] = im;
            res();
          };
          im.onerror = () => res();
          im.src = src;
        }),
    ),
  ).then(() => {
    for (const img of tileImgs) {
      const id = img.dataset.tile;
      if (id) img.src = tiles.urlFor(id);
    }
    canvas.refresh();
  });

  const itemEls = [...root.querySelectorAll<HTMLElement>(".item")];
  let active: string | null = null;
  let sheetOpen = false;
  let sheetTrigger: HTMLElement | null = null;

  const cardTransform = () => {
    const s = els.sheet.getBoundingClientRect();
    const c = els.card.getBoundingClientRect();
    return `translate(${c.left - s.left}px, ${c.top - s.top}px) scale(${
      c.width / s.width
    }, ${c.height / s.height})`;
  };

  function openSheet(it: InkItem, trigger: HTMLElement | null = null) {
    if (!it.details) return;
    sheetOpen = true;
    sheetTrigger = trigger;
    // Pause canvas pointer-light redraws while the sheet animates and stays open.
    canvas.setPaused(true);

    for (const el of [
      els.veil,
      els.sheet,
      els.sheetBg,
      els.sheetTop,
      els.sheetHead,
      els.sheetBody,
      els.closeBtn,
      els.card,
      ...els.sheetBody.children,
      ...els.card.children,
    ]) {
      for (const a of el.getAnimations()) a.cancel();
    }

    els.sheetHead.innerHTML = `<img src="${tiles.urlFor(
      it.id,
    )}" alt=""><div><h2 id="sheet-title">${it.name}</h2><div class="m">${
      it.role ?? it.desc ?? ""
    } · ${it.years}</div></div>`;

    els.sheetBody.innerHTML = `
      <p class="lead">${it.blurb}</p>
      <hr>
      <ul>${it.details.map((d) => `<li><span>${d}</span></li>`).join("")}</ul>
      <a class="site-link" href="${it.href}" target="_blank" rel="noopener">${
        it.host
      } ↗</a>`;

    els.veil.hidden = false;
    els.sheet.hidden = false;
    els.sheet.removeAttribute("data-scrolled");
    els.ui.inert = true;
    els.sheetBody.scrollTop = 0;
    els.card.style.visibility = "hidden";

    const fromTransform = calm ? "none" : cardTransform();

    els.veil.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 220,
      easing: "ease-out",
    });

    if (calm) {
      els.sheet.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 200,
        easing: "ease-out",
      });
    } else {
      els.sheetBg.animate(
        [{ transform: fromTransform }, { transform: "none" }],
        {
          duration: 420,
          easing: EASE_SHEET,
        },
      );
      const parts = [
        els.closeBtn,
        els.sheetHead,
        ...els.sheetBody.querySelectorAll(".lead, hr, li, .site-link"),
      ];
      parts.forEach((el, i) => {
        el.animate(
          [
            { opacity: 0, transform: "translateY(6px)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 280,
            delay: 140 + i * 36,
            easing: EASE_OUT,
            fill: "backwards",
          },
        );
      });
    }

    sound.sheet(true);
    els.closeBtn.focus({ preventScroll: true });
  }

  function closeSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;

    const done = () => {
      els.veil.hidden = true;
      els.sheet.hidden = true;
      els.sheet.removeAttribute("data-scrolled");
      els.ui.inert = false;
      for (const el of [
        els.veil,
        els.sheet,
        els.sheetBg,
        els.sheetTop,
        els.sheetHead,
        els.sheetBody,
        els.closeBtn,
      ]) {
        for (const a of el.getAnimations()) a.cancel();
      }
      els.card.style.visibility = "";
      canvas.setPaused(false);
      (
        sheetTrigger ?? els.card.querySelector<HTMLButtonElement>(".expand")
      )?.focus({ preventScroll: true });
      sheetTrigger = null;
    };

    els.veil.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 220,
      easing: "ease-out",
      fill: "forwards",
    });
    sound.sheet(false);

    if (calm) {
      els.sheet.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 160,
        fill: "forwards",
      }).onfinish = done;
      return;
    }

    const toTransform = cardTransform();
    els.sheetTop.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 90,
      easing: "ease-out",
      fill: "forwards",
    });
    els.sheetBody.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 90,
      easing: "ease-out",
      fill: "forwards",
    });

    // Bring the card back underneath right as the shrinking sheet settles into its exact box,
    // cross-fading the container and smoothly fading the card's text up into place.
    els.card.style.visibility = "";
    els.card.animate(
      [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: 0.58 },
        { opacity: 1, offset: 0.85 },
        { opacity: 1, offset: 1 },
      ],
      { duration: 280, easing: "ease-out" },
    );
    [...els.card.children].forEach((child, i) => {
      child.animate(
        [
          { opacity: 0, transform: "translateY(4px)" },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: 200,
          delay: 165 + i * 24,
          easing: EASE_OUT,
          fill: "backwards",
        },
      );
    });

    els.sheetBg.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 100,
      delay: 180,
      easing: "ease-out",
      fill: "forwards",
    });
    els.sheetBg.animate([{ transform: "none" }, { transform: toTransform }], {
      duration: 280,
      easing: EASE_SHEET,
      fill: "forwards",
    }).onfinish = done;
  }

  function setActive(id: string | null) {
    if (id === active) return;
    active = id;
    for (const a of els.card.getAnimations()) a.cancel();
    for (const el of itemEls) {
      el.toggleAttribute("data-active", el.dataset.id === id);
    }
    els.lists.toggleAttribute("data-has-active", Boolean(id));

    const it = id ? items[id] : undefined;
    els.card.innerHTML = it
      ? `<div class="k">${it.name}</div><div class="m">${
          it.role ?? it.desc ?? ""
        } · ${it.years}</div><p>${it.blurb}</p><a href="${
          it.href
        }" target="_blank" rel="noopener">${it.host} ↗</a>${
          it.details
            ? `<button class="icon-btn expand" type="button" aria-label="${payload.strings.readMore} ${it.name}" aria-haspopup="dialog">${ICON_EXPAND}</button>`
            : ""
        }`
      : "";

    if (it?.details) {
      const expandBtn = els.card.querySelector<HTMLButtonElement>(".expand");
      expandBtn?.addEventListener("click", () => openSheet(it, expandBtn));
    }

    els.card.removeAttribute("data-anim");
    void els.card.offsetWidth;
    els.card.setAttribute("data-anim", "");
    if (id) sound.tick();
    canvas.setActive(id);
  }

  for (const el of itemEls) {
    const id = el.dataset.id ?? null;
    el.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "touch") setActive(id);
    });
    el.addEventListener("focus", () => setActive(id));
    el.addEventListener("click", (e) => {
      const it = id ? items[id] : undefined;
      if (it?.details) {
        e.preventDefault();
        if (active !== id) setActive(id);
        openSheet(it, el);
        return;
      }
      if (active !== id) {
        e.preventDefault();
        setActive(id);
      }
    });
  }

  els.closeBtn.addEventListener("click", closeSheet);
  els.veil.addEventListener("click", closeSheet);
  els.sheetBody.addEventListener(
    "scroll",
    () => {
      els.sheet.toggleAttribute("data-scrolled", els.sheetBody.scrollTop > 2);
    },
    { passive: true },
  );

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (sheetOpen) closeSheet();
    else setActive(null);
  });

  els.toggleBtn.addEventListener("click", () => {
    const open = els.othersList.hidden;
    els.othersList.hidden = !open;
    els.toggleBtn.setAttribute("aria-expanded", String(open));
    els.toggleBtn.textContent = open
      ? payload.strings.hideEarlier
      : payload.strings.showEarlier;
  });

  els.soundBtn.addEventListener("click", () => {
    const on = sound.toggle();
    els.soundBtn.setAttribute("aria-pressed", String(on));
    els.soundBtn.setAttribute(
      "aria-label",
      on ? payload.strings.soundOff : payload.strings.soundOn,
    );
    els.soundBtn.innerHTML = on ? ICON_ON : ICON_OFF;
    sound.tone({ f: 880, dur: 0.1, gain: 0.08 });
  });

  els.clockEl.textContent = floripaTime();
  window.setInterval(() => {
    els.clockEl.textContent = floripaTime();
  }, 20000);
}
