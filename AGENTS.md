# AGENTS.md — G. Studio Portfolio Overhaul (Zero-Claude AI Team Protocol)

**Target Site:** `https://g-studio-gold-motion-preview.vercel.app/`  
**Studio Identity:** G. Studio (`Bons | Writer and Visual Artist`, Los Baños, Laguna, Philippines)  
**Source-of-Truth Files:** Read `AGENTS.md`, `DESIGN.md`, `MOTION_SPEC.json`, and `styles/tokens.css` before making any code or copy edit. Never rely on pasted chat summaries across tools.

## 1. Zero-Claude AI Tool Team & Role Routing

Claude and Claude Code are **strictly excluded** from this workflow. Every agent below owns one bounded stage and passes a concrete file artifact to the next stage.

| Role | Primary Tools & Models | Tier / Limit Notes | Output Artifact |
| :--- | :--- | :--- | :--- |
| **1. Research & Reverse-Engineering Lead** | Perplexity Free + Playwright MCP (`@playwright/mcp@latest`) via OpenCode v2.4.4 (`z-ai/glm-5.3:free` or `nvidia/nemotron-3-ultra-550b-a55b:free` on OpenRouter) | $0 (OpenRouter `:free` = 50 RPD, or 1,000 RPD after a one-time $10 credit top-up) | `REFERENCE_AUDIT.md`, `MOTION_SPEC.json` |
| **2. Creative Director & Visual Asset Lead** | Nano Banana 3 (Google AI Studio / Gemini App) + `google/gemma-4-31b-it:free` (or `nvidia/nemotron-3.5-super-vl:free` before Jan 7, 2027) for visual diffing; Ideogram Free for typographic plates | $0 (Ideogram Free renders are public; keep private/NDA assets out) | `DESIGN.md`, `/assets/covers/*.webp`, `VISUAL_QA_NOTES.md` |
| **3. Scrollytelling & Frontend Engineering Lead** | Google Antigravity CLI (Individual Free tier; replaced free Gemini CLI on June 18, 2026) + OpenCode v2.4.4 (`z-ai/glm-5.3:free`) + optional OpenAI Codex CLI (`--oss` local or ChatGPT Plus) | $0 core; run **one** Antigravity session at a time to protect weekly agent quota | `styles/tokens.css`, `lib/motion.ts`, updated components |
| **4. Editorial & Written-Word Curator** | NotebookLM (Free, up to 50 sources/notebook) + ChatGPT Free (`GPT-6 Luna`) or Gemini App | $0; all achievements and bio claims must be source-cited in NotebookLM | `EDITORIAL_COPY.md` |
| **5. Automated QA & Performance Engineer** | Chrome DevTools MCP (`chrome-devtools-mcp@latest`) + Playwright MCP (`--caps=vision,devtools`) | $0 (requires local Node.js LTS + Chrome stable) | `QA_REPORT.md`, `trace.json.gz`, viewport screenshots |

## 2. Protected Zones (Keep As-Is — Do Not Rebuild or Delete)

Agents MUST preserve the following existing sections, assets, and routes from the live site:

1. **Interactive Entry / Cover Scene:** Full-viewport dark desk scene, *"Touch the gold record"* (`G.`) interaction, and bottom metadata bar (`G.` with red square dot, `Visual Artist · Digital Studio`, `03 / 03`, `Controls`).
2. **Kinetic Intro Sequence:** Timed *"Taste"* → red horizontal rule → *"isn't."* typographic cut with `Mute`, `Skip`, and `Settings` controls.
3. **`The man behind` Poster & Timed Portrait Overlay:** Full-viewport `THE MAN BEHIND G. STUDIO` poster and the footer-triggered `00:10` timed portrait sequence (`JACK OF ALL TRADES.` / `BONS · LOS BAÑOS, LAGUNA` with red geometric bar cuts and `PAUSE` / `SKIP` / `CLOSE` / `REPLAY`).
4. **`DO THE MATHS.` ROI Calculator (`#do-the-maths`):** Keep all `USD`/`PHP` toggles, 6 industry presets, numeric inputs, `RESET TO EXAMPLE`, live savings/payback outputs, and the `Launch a Project NEXT SECTION →` CTA.
5. **All 6 Essays & All 3 Journal Plates:** Preserve every written piece (`001`–`006`), all three `PLATE 001`–`PLATE 003` photographs/credits, `?reading=<slug>` deep-linking, and the 2-column museum-plate reader structure.
6. **Closing Manifesto & Footer (`#launch-a-project`):** Preserve *"Templates are everywhere. Taste isn't."*, `G. STUDIO · INDEPENDENT VISUAL PRACTICE`, and the three utility triggers (`Replay sequence`, `The man behind`, `Return to entrance`).

## 3. Authorized Upgrade Scope (4 Targeted Tasks)

### Task A — Restructure `EXHIBITION · 01 TO 10` Cover Cards & Fix Clipping
- **Fix Bug First:** Resolve the left-edge horizontal clipping at `1280px` viewport width where `G. STUDIO` and `Works.` shift past the left frame (`UDIO` / `orks.`). Lock all exhibition content inside the `1px` perimeter frame.
- **Card `01` — `WEBSITES / APPS`:** Clicking triggers a GSAP `Flip` portal transition into the **Websites & Apps Hub** (`Grid / Ledger` toggle + filters: `All`, `Commercial SaaS`, `Hospitality`, `Civic / LGU`) housing `BuildQuote`, `BatchCraft`, `LaundryLane`, `AtelierBook`, `ClientDesk`, `StayDirect`, `Resort Preview PH`, `Project BANTAY`, `Digital Citizen's Charter`, and `KP Quest`.
- **Card `02` — `G. STUDIO SERIES`:** Clicking triggers a GSAP `Flip` portal into the **Series Hub**, leading with live **`01 Unfold`** (`https://unfold-gstudioph.netlify.app/`) alongside planned sibling hubs (`02 Gather`, `03 Keepsake`, `04 Sincerely`, `05 Someday`, `06 Chapter`) clearly tagged `LIVE` vs. `IN DEVELOPMENT`.
- **Cards `03` to `10` — Reserved Archival Vault:** Style all 8 unnamed future product slots as intentional `EXHIBIT 03`–`EXHIBIT 10` archival plates (`1px` hairline frames, crosshair registration marks, `RESERVED · IN LAB` / `UNANNOUNCED` stamps). Keep all 10 entries in the right-hand `01 / 10` rail, but compress vertical scroll weight for `03–10` so users never scroll through 3,500px of empty placeholders.

### Task B — Unify `WRITTEN WORD.` & `JOURNAL.` + Polarity-Flip Reader
- Consolidate `#written-word` (6 essays) and `#journal` (3 photo plates) into a single co-equal **`WRITING`** section with filter tabs (`ALL`, `ESSAYS`, `FIELD NOTES`) and language/format tags (`TAGALOG`, `ENGLISH`, `FIELD NOTE`).
- Add desktop-only (`(pointer: fine)`) hover-reveal museum plate thumbnails on essay rows.
- On essay open (`?reading=<slug>`), perform a polarity wipe on the reading column into **Warm Alabaster (`#F1EDE5`)** with **Deep Ink (`#050505`)**, `62ch–68ch` measure, Vermilion drop-cap, pinned left B&W museum plate + `MOUNT NO.` caption, a `2px` Vermilion CSS scroll-driven reading bar, and `Esc` + focus-trap accessibility.

### Task C — Add `PROVENANCE & RECORD` (Achievements Section)
- Insert directly after `The man behind` poster and before `DO THE MATHS.`.
- Build 3 museum-catalog components (zero badge grids, zero generic resume layouts):
  1. **Tabular Proof Band:** 4 static HTML `tabular-nums` counters (Shipped Web Apps, Unfold Suites, Civic Platforms, Published Essays).
  2. **Grouped Provenance Ledger:** 4 hairline-ruled tables (`01 CIVIC & PUBLIC SERVICE`, `02 STUDIO & SHIPPED SYSTEMS`, `03 WRITING & EDITORIAL`, `04 CREDENTIALS & RECOGNITION`) with inline counts and `[YEAR] [MILESTONE] [CONTEXT] [PROOF ↗]`.
  3. **Bottom Impact Ticker:** `1px`-bordered monospace marquee announcing verifiable external milestones, velocity-coupled on desktop.
- **Anti-Hallucination Rule:** Never invent awards, client metrics, or dates. Use verified facts from `EDITORIAL_COPY.md` and leave explicit `[ADD RECORD]` placeholders for any additional honors Bons provides.

### Task D — Scrollytelling & Performance Refactor
- Follow `MOTION_SPEC.json` strictly: upgrade to **GSAP 3.15** (100% free via Webflow, including `ScrollTrigger`, `SplitText`, `Flip`, `Observer`, `ScrollSmoother`), add native CSS `animation-timeline: scroll()` / `view()` for progress rails and subtle parallax, and replace the custom inner scroll container's 62 inline-styled DOM mutations with GPU-composited `transform`, `opacity`, and `clip-path`.

## 4. Non-Negotiable Engineering Guardrails

1. **Single Token File:** All colors, type scales, borders, and z-index layers MUST come from `styles/tokens.css`. Reject any PR or diff containing hardcoded hex values or ad-hoc `cubic-bezier()` strings outside `lib/motion.ts`.
2. **Single rAF Loop:** Never enable `Lenis({ autoRaf: true })` alongside `gsap.ticker`. Always use `autoRaf: false` and sync via `gsap.ticker.add((t) => lenis.raf(t * 1000))` + `gsap.ticker.lagSmoothing(0)` on `(pointer: fine)` desktops only.
3. **iOS Safari (`390×844`) Safety:** Always set `ScrollTrigger.config({ ignoreMobileResize: true })`, use `svh` (not `dvh`) for pinned/full-bleed heights, avoid `overflow: hidden` on ancestors of `position: sticky` elements, and wrap all GSAP timelines in `gsap.matchMedia()` for `prefers-reduced-motion: reduce`.
4. **No Fake Metrics or Raw Spans:** Render tabular counters statically in HTML before animating; never wrap long paragraph copy in per-character `<span>` tags (reserve `SplitText` for display headlines).
5. **Mandatory QA Verification Gate:**
   - Run Playwright MCP screenshots at **`1440×900`**, **`1280×800`**, and **`390×844`** across scroll stops `0%`, `25%`, `50%`, `75%`, `100%`, plus open states for Hub `01`, Hub `02`, and `?reading=taste-is-a-practice`.
   - Pass screenshots to `google/gemma-4-31b-it:free` to diff against `DESIGN.md`.
   - Run Chrome DevTools MCP **`performance_start_trace` (`--reload --autoStop`)** + **`performance_analyze_insight`** to verify **INP `<= 200ms`**, **CLS `<= 0.1`**, and **LCP `<= 2.5s`** (note: `lighthouse_audit` covers a11y/SEO/best practices only and excludes Performance).
