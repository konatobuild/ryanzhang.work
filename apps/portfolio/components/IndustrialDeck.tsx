"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { HeroMorphPoc } from "@/components/HeroMorphPoc";

/*
 * IndustrialDeck — primary surface for /industrial-design.
 *
 * Same calling-card gesture as home (open 1 → 0.78, browse, close 0.78
 * → 1) but with a decoupled motion model: scrollY drives EITHER scale OR
 * translate, never both at once. Previously they were coupled (ty = -sy
 * with scale on top), which caused a perceptible mid-ramp wobble on the
 * hero — the scale-toward-track-midpoint pull worked against the
 * translate-up, and the cosine ease's velocity peak briefly inverted net
 * direction. Decoupling lets the hero shrink in place during phase A
 * and the terminal grow in place during phase C; nothing translates
 * inside a ramp. Phase B is pure translate at constant 0.78.
 *
 * See the comment block above tick() for the partition math.
 *
 * Slot composition (orthogonal to motion):
 *   - "card"   — Card 01 (identity) and Card 09 (colophon). Same
 *     contained 16:10 white-with-hairline frame as home's hero/terminal
 *     cards. Bookends.
 *   - "cinema" — slots 02–08. Pre-sized at 100vw/DECK_SCALE wide and
 *     100dvh/DECK_SCALE tall in unscaled pixels, so once the deck
 *     settles at the browse scale (DECK_SCALE = 0.78), each cinema slot
 *     fills the viewport exactly. Reserved for product photography.
 *
 * The bookend / cinema rhythm is what TE / Naoto Fukasawa monographs
 * do: editor's voice (cards) frames the work; the work itself (cinema)
 * takes the page edge-to-edge in between.
 */

// Calling card opens 1 → DECK_SCALE on entry; the browse register holds
// DECK_SCALE; the terminal card closes DECK_SCALE → 1. RAMP_PX is the
// scroll distance for each ramp; symmetric so open and close feel
// matched. With decoupled motion these ramps are now pure scale phases —
// no translate happens inside them.
const HOME_SCALE = 1;
const DECK_SCALE = 0.78;
const RAMP_PX = 1200;

/*
 * Slot kinds. Two cinema variants alternate through the middle:
 *
 *   - "cinema-big"  full-bleed single hero plate, dark ground. Mood,
 *     drama, single product. The "atmospheric" beat.
 *   - "cinema-pair" full-bleed split-into-two plates, light ground.
 *     Catalog beat — two products / variants side-by-side, like
 *     teenage.engineering's product-grid sections that follow each
 *     hero. The "detail" beat.
 *
 * The rhythm big → pair → big → pair → big mirrors TE's homepage
 * cadence (hero → product cards → hero → product cards), which is
 * itself a translation of the ID monograph editorial rhythm onto web.
 * Cinema slots butt up edge-to-edge with a 1px hairline divider; only
 * the card↔cinema boundary keeps stage-gray breathing space.
 */
/** One half of a cinema-pair slot. Image is optional so an unfinished
 *  pair shows a placeholder marker on one side and a real plate on the
 *  other without forcing a schema-level mismatch. */
type HalfPlate = {
  number: number;
  imageSrc?: string;
  imageAlt?: string;
};

type SlotMeta =
  | { kind: "card-identity"; anchor: string; label: string }
  | {
      kind: "cinema-big";
      anchor: string;
      label: string;
      plateNumber: number;
      /** Optional full-bleed photo. When absent, the slot renders as a
       *  dark placeholder with only the ordinal marker. */
      imageSrc?: string;
      imageAlt?: string;
      /** Per-plate cover-scale boost. Stacks on top of `object-fit:
       *  cover` to crop more aggressively (default 1 = no extra crop).
       *  Use values 1.05–1.4 when the source has margins that should
       *  be trimmed; uniform symmetric crop on all four edges. */
      imageZoom?: number;
      /** Image band height as a percentage of slot height (0–100).
       *  Default 100 = the image fills the slot (cover, full-bleed).
       *  Setting e.g. 70 makes the image a horizontal band that
       *  occupies 70% of the slot height, centered vertically, with
       *  the slot's own dark ground showing above and below. Editorial
       *  letterbox — useful when the source's natural composition is
       *  wider than tall and looks better as a strip than as a
       *  full-bleed hero. */
      imageHeight?: number;
    }
  | {
      kind: "cinema-pair";
      anchor: string;
      label: string;
      plates: [HalfPlate, HalfPlate];
    }
  | { kind: "card-colophon"; anchor: string; label: string };

const SLOT_DEFS: SlotMeta[] = [
  { kind: "card-identity", anchor: "01", label: "Industrial Design" },
  {
    kind: "cinema-big",
    anchor: "02",
    label: "Plate 01",
    plateNumber: 1,
    imageSrc: "/industrial/plate-01.webp",
    imageAlt: "Pour-over coffee set on burgundy ground — product hero",
  },
  {
    kind: "cinema-pair",
    anchor: "03",
    label: "Plates 02–03",
    plates: [
      {
        number: 2,
        imageSrc: "/industrial/plate-02-v2.webp",
        imageAlt: "Translucent rain-shell backpack worn — product detail",
      },
      {
        number: 3,
        imageSrc: "/industrial/plate-03.webp",
        imageAlt: "Phone mounted on articulated handheld grip — product detail",
      },
    ],
  },
  {
    kind: "cinema-big",
    anchor: "04",
    label: "Plate 04",
    plateNumber: 4,
    imageSrc: "/industrial/plate-04.webp",
    imageAlt: "UNLEASH custom 3D-printed sports insole — concept layout",
  },
  {
    kind: "cinema-big",
    anchor: "05",
    label: "Plate 05",
    plateNumber: 5,
    imageSrc: "/industrial/plate-05.webp",
    imageAlt: "Pour-over set on café table — atmospheric product still",
  },
  {
    kind: "cinema-big",
    anchor: "06",
    label: "Plate 06",
    plateNumber: 6,
    imageSrc: "/industrial/plate-06.webp",
    imageAlt: "Mechanical keyboard on liquid-glass surface",
  },
  {
    kind: "cinema-pair",
    anchor: "07",
    label: "Plates 07–08",
    plates: [
      {
        number: 7,
        imageSrc: "/industrial/plate-07.webp",
        imageAlt: "Compact desktop speaker on concrete surface — product hero",
      },
      {
        number: 8,
        imageSrc: "/industrial/plate-08-v2.webp",
        imageAlt: "Mechanical keyboard angled on dark ground — product hero",
      },
    ],
  },
  {
    kind: "cinema-big",
    anchor: "08",
    label: "Plate 09",
    plateNumber: 9,
    imageSrc: "/industrial/plate-09.webp",
    imageAlt: "Angle grinder cutting steel — workshop maker process",
  },
  { kind: "card-colophon", anchor: "09", label: "Inquiry" },
];

export function IndustrialDeck() {
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);

  // Three-phase motion model — see the comment above tick() for the full
  // derivation. Cached layout state (hero/terminal unscaled centers,
  // halfH, dvh) lets tick() run without re-reading the DOM per frame, and
  // tyAB / phase boundaries are derived once per recalc.
  const motionRef = useRef({
    scrollPositions: [] as number[],
    tyAB: 0,
    terminalScrollStart: 0,
    terminalScrollEnd: 0,
    heroCenter: 0,
    terminalCenter: 0,
    halfH: 0,
    dvh: 0,
  });

  useEffect(() => {
    const recalc = () => {
      const track = trackRef.current;
      const spacer = spacerRef.current;
      if (!track || !spacer) return false;

      const slots = track.querySelectorAll<HTMLElement>(".id-deck-slot");
      if (slots.length < 2) return false;

      const dvh = window.innerHeight;
      const halfH = track.scrollHeight / 2;
      const lastIdx = slots.length - 1;

      const cardCenters: number[] = Array.from(slots).map(
        (el) => el.offsetTop + el.offsetHeight / 2,
      );
      const heroCenter = cardCenters[0];
      const terminalCenter = cardCenters[lastIdx];

      // Decoupled scale/translate model. Earlier the track used ty = -sy
      // with scale ramping on top, which made the hero card visibly drift
      // down-then-up during phase A because the scale-toward-track-midpoint
      // pull worked against the translate-up. Now sy is partitioned:
      //
      //   Phase A (sy ∈ [0, RAMP_PX])           scale 1 → 0.78, hero held
      //   Phase B (sy ∈ [RAMP_PX, terminalStart]) scale 0.78, pure translate
      //   Phase C (sy ∈ [terminalStart, terminalEnd]) scale 0.78 → 1, terminal held
      //
      // "Held" means the card's visual center stays at dvh/2 for the full
      // ramp — ty is solved each frame to cancel the scale-induced drift.
      //
      // Phase A end ty (tyAB):
      //   visualY_hero = ty + halfH + (heroCenter - halfH)*DECK_SCALE = dvh/2
      //   ⇒ tyAB = dvh/2 - halfH*(1-DECK_SCALE) - heroCenter*DECK_SCALE
      // Phase C start ty (tyBC), same formula with terminalCenter.
      //
      // Phase B then linearly interpolates ty from tyAB to tyBC.
      // sp[i] for a middle card i (lands centered at scale 0.78):
      //   ty_centered_i = dvh/2 - halfH*(1-DECK_SCALE) - cardCenter_i*DECK_SCALE
      //   sp[i] = RAMP_PX + (tyAB - ty_centered_i)
      //         = RAMP_PX + DECK_SCALE * (cardCenter_i - heroCenter)
      const tyAB =
        dvh / 2 - halfH * (1 - DECK_SCALE) - heroCenter * DECK_SCALE;
      const tyBC =
        dvh / 2 - halfH * (1 - DECK_SCALE) - terminalCenter * DECK_SCALE;
      const phaseBLength = tyAB - tyBC;
      const terminalScrollStart = RAMP_PX + phaseBLength;
      const terminalScrollEnd = terminalScrollStart + RAMP_PX;

      const scrollPositions: number[] = cardCenters.map((center, i) => {
        if (i === 0) return 0;
        if (i === lastIdx) return terminalScrollEnd;
        return RAMP_PX + DECK_SCALE * (center - heroCenter);
      });

      if (scrollPositions[1] <= RAMP_PX) return false;

      motionRef.current.scrollPositions = scrollPositions;
      motionRef.current.tyAB = tyAB;
      motionRef.current.terminalScrollStart = terminalScrollStart;
      motionRef.current.terminalScrollEnd = terminalScrollEnd;
      motionRef.current.heroCenter = heroCenter;
      motionRef.current.terminalCenter = terminalCenter;
      motionRef.current.halfH = halfH;
      motionRef.current.dvh = dvh;

      spacer.style.height = `${terminalScrollEnd + dvh}px`;
      return true;
    };

    let attempts = 0;
    const tryRecalc = () => {
      if (recalc() || attempts >= 10) return;
      attempts++;
      requestAnimationFrame(tryRecalc);
    };
    tryRecalc();

    let recalcRaf = 0;
    const scheduleRecalc = () => {
      if (recalcRaf) return;
      recalcRaf = requestAnimationFrame(() => {
        recalcRaf = 0;
        recalc();
      });
    };
    const ro = new ResizeObserver(scheduleRecalc);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", scheduleRecalc);
    return () => {
      if (recalcRaf) cancelAnimationFrame(recalcRaf);
      ro.disconnect();
      window.removeEventListener("resize", scheduleRecalc);
    };
  }, []);

  // Three-phase tick — decouples scale from translate so the hero (and
  // terminal) card stays visually stationary during its scale ramp. The
  // previous shared model used ty = -sy with scale on top, which produced
  // a small but perceptible "sink-then-rise-then-sink" wobble on the
  // hero during phase A: the scale-toward-track-midpoint pull worked
  // against the translate-up, and the cosine ease's mid-ramp velocity
  // peak briefly inverted the net direction.
  //
  // New phases (math derived in recalc above):
  //   sy ∈ [0, RAMP_PX]
  //     Phase A — scale ramps 1 → 0.78, ty solved each frame to hold
  //     visualY_hero = dvh/2. Hero shrinks in place; nothing translates.
  //   sy ∈ [RAMP_PX, terminalScrollStart]
  //     Phase B — scale = 0.78 (constant). ty = tyAB - (sy - RAMP_PX),
  //     i.e. pure translate. This is the browse register.
  //   sy ∈ [terminalScrollStart, terminalScrollEnd]
  //     Phase C — scale ramps 0.78 → 1, ty solved to hold the terminal
  //     card centered. Terminal grows in place; nothing translates.
  //
  // Before motionRef is populated (first frames after mount, layout not
  // yet measured), fall back to identity transform — using the partial
  // state would project nonsense ty values.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const m = motionRef.current;
      const sps = m.scrollPositions;
      const sy = Math.max(window.scrollY, 0);

      let scale: number;
      let ty: number;

      if (sps.length < 2) {
        scale = HOME_SCALE;
        ty = -sy;
      } else if (sy <= RAMP_PX) {
        const t = sy / RAMP_PX;
        const eased = (1 - Math.cos(t * Math.PI)) / 2;
        scale = HOME_SCALE + (DECK_SCALE - HOME_SCALE) * eased;
        ty = m.dvh / 2 - m.halfH * (1 - scale) - m.heroCenter * scale;
      } else if (sy < m.terminalScrollStart) {
        scale = DECK_SCALE;
        ty = m.tyAB - (sy - RAMP_PX);
      } else {
        const t = Math.min(
          (sy - m.terminalScrollStart) / RAMP_PX,
          1,
        );
        const eased = (1 - Math.cos(t * Math.PI)) / 2;
        scale = DECK_SCALE + (HOME_SCALE - DECK_SCALE) * eased;
        ty = m.dvh / 2 - m.halfH * (1 - scale) - m.terminalCenter * scale;
      }

      if (trackRef.current) {
        trackRef.current.style.transform =
          `translateX(-50%) translateY(${ty.toFixed(2)}px) ` +
          `scale(${scale.toFixed(4)})`;
      }

      if (sps.length > 1) {
        let idx = 0;
        for (let i = 1; i < sps.length; i++) {
          const mid = (sps[i - 1] + sps[i]) / 2;
          if (sy >= mid) idx = i;
        }
        setActiveIndex((prev) => (prev === idx ? prev : idx));
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  /*
   * Re-entry replay. Fires on activeIndex change.
   *   - idx 0 (identity)   → per-character cascade like home hero
   *   - cinema slots       → photo fade-rise + marker fade (composite:add
   *                          so any imageZoom transform stays preserved)
   *   - colophon (last)    → standard clip-line rise
   *
   * Earlier this skipped cinema slots entirely — every plate landed
   * pre-paint with no arrival beat. The deck's "card-flip" cadence on
   * home came from each card replaying its text on entry; cinema slots
   * have no text, so they need their own image-grammar replay to match
   * that rhythm. The photo gets a 12px rise + opacity 0 → 1 over 900ms;
   * the corner marker fades in slightly delayed so the eye lands on the
   * photo first, then registers the wayfinding number.
   */
  const lastReplayedIdxRef = useRef(0);
  useEffect(() => {
    if (activeIndex === lastReplayedIdxRef.current) return;
    lastReplayedIdxRef.current = activeIndex;

    const slots = trackRef.current?.querySelectorAll<HTMLElement>(".id-deck-slot");
    if (!slots) return;
    const slot = slots[activeIndex];
    if (!slot) return;

    if (activeIndex === 0) {
      const heroLines = slot.querySelectorAll<HTMLElement>(".hero-line");
      if (heroLines.length === 0) return;
      const ANIM_FROM = {
        rise: { transform: "translateY(110%)", opacity: "0" },
        drop: { transform: "translateY(-91%)", opacity: "0" },
        drift: { transform: "translateY(28%)", opacity: "0" },
      } as const;
      const ANIM_DURATION = { rise: 700, drop: 750, drift: 900 } as const;
      const TO = { transform: "translateY(0)", opacity: "1" };
      heroLines.forEach((line) => {
        const lineDelay = parseInt(line.dataset.delayMs ?? "0", 10);
        const animKey = (line.dataset.anim ?? "rise") as keyof typeof ANIM_FROM;
        const fromKf = ANIM_FROM[animKey];
        const duration = ANIM_DURATION[animKey];
        const chars = line.querySelectorAll<HTMLElement>(".hero-char");
        chars.forEach((char, i) => {
          char.getAnimations().forEach((a) => a.cancel());
          char.animate([fromKf, TO], {
            duration,
            delay: lineDelay + i * 16,
            easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            fill: "both",
          });
        });
      });
      const rule = slot.querySelector<HTMLElement>(".hero-rule");
      if (rule) {
        rule.getAnimations().forEach((a) => a.cancel());
        rule.animate(
          [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
          {
            duration: 600,
            delay: 700,
            easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            fill: "both",
          },
        );
      }
      return;
    }

    if (slot.dataset.kind === "cinema") {
      const photos = slot.querySelectorAll<HTMLElement>(".id-cinema__photo");
      photos.forEach((photo) => {
        photo.getAnimations().forEach((a) => a.cancel());
        photo.animate(
          [
            { transform: "translateY(12px)", opacity: 0 },
            { transform: "translateY(0)", opacity: 1 },
          ],
          {
            duration: 900,
            easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            fill: "both",
            composite: "add",
          },
        );
      });
      const markers = slot.querySelectorAll<HTMLElement>(".id-cinema__marker");
      markers.forEach((marker, i) => {
        marker.getAnimations().forEach((a) => a.cancel());
        marker.animate(
          [
            { opacity: 0 },
            { opacity: 1 },
          ],
          {
            duration: 600,
            delay: 300 + i * 80,
            easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            fill: "both",
          },
        );
      });
      return;
    }

    const lines = slot.querySelectorAll<HTMLElement>(".clip-line > *");
    if (lines.length === 0) return;
    lines.forEach((el, i) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [{ transform: "translateY(110%)" }, { transform: "translateY(0)" }],
        {
          duration: 800,
          delay: i * 80,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          fill: "both",
        },
      );
    });
  }, [activeIndex]);

  const scrollToIndex = (index: number) => {
    const sps = motionRef.current.scrollPositions;
    const target = sps[index];
    if (target === undefined) return;
    window.scrollTo({ top: target, behavior: "smooth" });
  };

  return (
    <>
      <div ref={spacerRef} className="id-deck-spacer" aria-hidden="true" />

      <div ref={stageRef} className="id-deck-stage">
        <IDDeckChrome
          activeIndex={activeIndex}
          total={SLOT_DEFS.length}
          onJumpToIndex={scrollToIndex}
        />

        <div ref={trackRef} className="id-deck-track">
          {SLOT_DEFS.map((meta, i) => {
            const isCinema =
              meta.kind === "cinema-big" || meta.kind === "cinema-pair";
            return (
              <article
                key={meta.anchor}
                data-slot-index={i}
                data-kind={isCinema ? "cinema" : "card"}
                data-anchor={meta.anchor}
                className={`id-deck-slot id-deck-slot--${meta.kind}`}
                aria-label={meta.label}
              >
                {meta.kind === "card-identity" && <IdentityBody />}
                {meta.kind === "cinema-big" && (
                  <CinemaBigPlaceholder
                    plateNumber={meta.plateNumber}
                    imageSrc={meta.imageSrc}
                    imageAlt={meta.imageAlt}
                    imageZoom={meta.imageZoom}
                  />
                )}
                {meta.kind === "cinema-pair" && (
                  <CinemaPairPlaceholder plates={meta.plates} />
                )}
                {meta.kind === "card-colophon" && <ColophonBody />}
              </article>
            );
          })}
        </div>

        <IDDeckProgress
          count={SLOT_DEFS.length}
          activeIndex={activeIndex}
          onSelect={scrollToIndex}
        />
      </div>
    </>
  );
}

/* ─── Chrome ────────────────────────────────────────────────────────── */

function IDDeckChrome({
  activeIndex,
  total,
  onJumpToIndex,
}: {
  activeIndex: number;
  total: number;
  onJumpToIndex: (i: number) => void;
}) {
  const position = String(activeIndex + 1).padStart(2, "0");
  const totalStr = String(total).padStart(2, "0");

  return (
    <div className="deck-chrome">
      <button
        type="button"
        onClick={() => onJumpToIndex(0)}
        style={{
          all: "unset",
          cursor: "pointer",
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-12)",
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "var(--color-gray-12)",
        }}
      >
        Ryan Zhang
      </button>
      <span style={{ color: "var(--color-gray-12)" }}>
        {position}{" "}
        <span style={{ color: "var(--color-gray-9)" }}>/ {totalStr}</span>
      </span>
    </div>
  );
}

function IDDeckProgress({
  count,
  activeIndex,
  onSelect,
}: {
  count: number;
  activeIndex: number;
  onSelect: (i: number) => void;
}) {
  return (
    <div className="deck-progress" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const top = `${((i + 0.5) / count) * 100}%`;
        return (
          <button
            key={i}
            type="button"
            className="deck-progress__marker"
            data-active={i === activeIndex}
            onClick={() => onSelect(i)}
            style={{
              top,
              all: "unset",
              position: "absolute",
              cursor: "pointer",
            }}
            aria-label={`Go to slot ${i + 1}`}
          />
        );
      })}
    </div>
  );
}

/* ─── Card 01 · Identity ────────────────────────────────────────────── */

/*
 * Mirrors home's IdentityBody exactly — same .hero-* classes for the
 * type rules, hairline rule, clip-reveal animations, AND the same
 * HeroMorphPoc on the right. The morph is a Ryan Zhang signature, not
 * an AI-builder-only mark (see the 8-archetype refactor in 1d10a3f); the
 * earlier comment treating it as a home-only motif was wrong. Reusing
 * it here makes the hero read as the same person's calling card on both
 * surfaces. Only the manifesto copy differs (industrial-flavored).
 */
function HeroLine({
  delayMs,
  indent,
  anim,
  children,
}: {
  delayMs: number;
  indent: 0 | 1 | 2;
  anim: "rise" | "drop" | "drift";
  children: string;
}) {
  const words = children.split(" ");
  let charIndex = 0;
  const nodes: React.ReactNode[] = [];
  words.forEach((word, wi) => {
    nodes.push(
      <span key={`w${wi}`} className="hero-word">
        {Array.from(word).map((ch, ci) => {
          const i = charIndex++;
          return (
            <span
              key={ci}
              className="hero-char"
              style={{ "--char-i": i } as React.CSSProperties}
            >
              {ch}
            </span>
          );
        })}
      </span>,
    );
    if (wi < words.length - 1) nodes.push(" ");
  });
  return (
    <span
      className="clip-line hero-line"
      style={{ "--hero-line-delay": `${delayMs}ms` } as React.CSSProperties}
      data-delay-ms={delayMs}
      data-indent={indent}
      data-anim={anim}
    >
      {nodes}
    </span>
  );
}

function IdentityBody() {
  return (
    <div className="hero-layout">
      <div className="hero-text">
        <h1 className="hero-name" aria-label="Ryan Zhang">
          <HeroLine delayMs={0} indent={0} anim="rise">Ryan Zhang</HeroLine>
        </h1>
        <span className="hero-rule" aria-hidden="true" />
        <p
          className="hero-manifesto"
          aria-label="is an industrial designer. Form follows feasibility. Shipping consumer products drawn to be built."
        >
          <HeroLine delayMs={900} indent={0} anim="drop">
            is an industrial designer
          </HeroLine>
          <HeroLine delayMs={1000} indent={1} anim="drift">
            form follows feasibility
          </HeroLine>
          <HeroLine delayMs={1100} indent={0} anim="drop">
            shipping consumer products
          </HeroLine>
          <HeroLine delayMs={1200} indent={1} anim="drift">
            drawn to be built
          </HeroLine>
        </p>
      </div>
      <div className="hero-plate-slot" aria-hidden="true">
        <HeroMorphPoc />
      </div>
    </div>
  );
}

/* ─── Cinema placeholders ───────────────────────────────────────────── */

/*
 * Empty plates. Hold the slot in the deck flow at 100vw × 100dvh so the
 * eventual product photography can later occupy these footprints exactly.
 * No fake image, no fake caption — placeholders that pretend to be content
 * trick the eye into thinking the page is more done than it is.
 *
 * Marker text is deliberately minimal: just a two-digit ordinal at the
 * bottom corner. Layout will eventually carry its own captions; the
 * placeholder marker is only a wayfinding device for the author.
 */
function CinemaBigPlaceholder({
  plateNumber,
  imageSrc,
  imageAlt,
  imageZoom,
}: {
  plateNumber: number;
  imageSrc?: string;
  imageAlt?: string;
  imageZoom?: number;
}) {
  const num = String(plateNumber).padStart(2, "0");
  // imageZoom stacks on object-fit: cover. Applied as a CSS transform on
  // the <img>; transform-origin defaults to center, so the crop is
  // symmetric on all four edges. Skip the inline style when zoom is the
  // default 1 so the photo stays on the GPU's identity transform path.
  const photoStyle =
    imageZoom && imageZoom !== 1
      ? { transform: `scale(${imageZoom})` }
      : undefined;
  return (
    <div className="id-cinema id-cinema--big">
      {imageSrc && (
        <Image
          className="id-cinema__photo"
          src={imageSrc}
          alt={imageAlt ?? ""}
          fill
          priority={false}
          sizes="100vw"
          style={photoStyle}
        />
      )}
      <span className="id-cinema__marker">{num}</span>
    </div>
  );
}

function CinemaPairPlaceholder({
  plates,
}: {
  plates: [HalfPlate, HalfPlate];
}) {
  return (
    <div className="id-cinema id-cinema--pair">
      {plates.map((plate, i) => (
        <div key={i} className="id-cinema__half">
          {plate.imageSrc && (
            <Image
              className="id-cinema__photo"
              src={plate.imageSrc}
              alt={plate.imageAlt ?? ""}
              fill
              sizes="50vw"
            />
          )}
          <span className="id-cinema__marker">
            {String(plate.number).padStart(2, "0")}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ─── Card 09 · On Record (closing calling card) ───────────────────── */

/*
 * Closing card-back. Same contained 16:10 white frame as Card 01.
 *
 * Layout: eyebrow flush top-left, vast empty middle (the calling-card
 * back's signature room), then a flush-left cluster at the bottom —
 * row of monochrome award marks + email line below. No prose, no
 * captions, no logos with their brand colors — just unified-color
 * signatures, like sponsor / credit rows on the bottom of a film
 * poster or LP back.
 *
 * Why no ledger / list-of-figures: that grammar fills the card with
 * uniform-rhythm text and loses the breathing-space discipline of a
 * card back. The point of this page is that the awards have been
 * earned — the visual restraint is the confidence.
 *
 * Logo assets live in /public/awards/<slug>.svg. Until those land,
 * mono-caps text placeholders fill in (abbreviated brand name).
 * Author delivers single-color SVG marks (target color matches the
 * colophon mono register; gray-12 reads cleanest).
 */

type OnRecordEntry = {
  slug: string;
  /** Full canonical name — used for alt text / aria-label. */
  name: string;
  /** Short brand display — used as the top line of the text
   *  placeholder before the SVG mark lands. */
  abbrev: string;
  /** Official designation the award gives winners (Winner, Gold,
   *  Best of the Best, etc.). International design awards require
   *  this — listing just the body name reads as "I submitted",
   *  not "I won". Rendered as the second line of the placeholder. */
  designation: string;
  /** Path under /public; rendered with next/image at constrained
   *  height. Leave undefined to render the abbrev + designation
   *  text placeholder. Once supplied, the logo lockup should
   *  already include the designation visually, so the two-line
   *  placeholder is skipped. */
  logoSrc?: string;
};

const ON_RECORD: OnRecordEntry[] = [
  {
    slug: "red-dot",
    name: "Red Dot Award: Design Concept 2025",
    abbrev: "Red Dot",
    designation: "Design Concept",
    logoSrc: "/awards/red-dot-concept-2025.png",
  },
  {
    slug: "muse",
    name: "MUSE Design Awards: Gold",
    abbrev: "MUSE",
    designation: "Gold",
    logoSrc: "/awards/muse-gold.png",
  },
  {
    slug: "ny-product",
    name: "NY Product Design Awards: Silver",
    abbrev: "NY Product",
    designation: "Silver",
    logoSrc: "/awards/ny-product-silver.jpg",
  },
  {
    slug: "london",
    name: "London Design Awards: Silver",
    abbrev: "London",
    designation: "Silver",
    logoSrc: "/awards/london-silver.webp",
  },
];

function ColophonBody() {
  return (
    <div className="facet-colophon">
      <span className="facet-eyebrow clip-line">
        <span>
          09
          <span className="facet-eyebrow__separator">·</span>
          On Record
        </span>
      </span>

      <div className="id-onrecord-footer">
        <span className="id-onrecord__caption clip-line">
          <span>Named on the record by —</span>
        </span>
        <ul className="id-onrecord">
          {ON_RECORD.map((entry) => (
            <li key={entry.slug} className="id-onrecord__entry">
              {entry.logoSrc ? (
                <Image
                  src={entry.logoSrc}
                  alt={entry.name}
                  width={200}
                  height={48}
                  className="id-onrecord__logo"
                  style={{ width: "auto", height: "auto" }}
                />
              ) : (
                <span
                  className="id-onrecord__placeholder"
                  aria-label={`${entry.name}: ${entry.designation}`}
                >
                  <span className="id-onrecord__placeholder-name">
                    {entry.abbrev}
                  </span>
                  <span className="id-onrecord__placeholder-level">
                    {entry.designation}
                  </span>
                </span>
              )}
            </li>
          ))}
        </ul>

        <p className="facet-colophon__line clip-line">
          <span>
            <a
              href="mailto:ryan.runsheng@gmail.com"
              className="facet-colophon__email"
            >
              ryan.runsheng@gmail.com
            </a>
          </span>
        </p>
      </div>
    </div>
  );
}
