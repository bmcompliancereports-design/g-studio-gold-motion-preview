# DESIGN.md — G. Studio Portfolio Design System & Component Architecture

**Aesthetic Thesis:** Museum Exhibition & Editorial Broadsheet — high-contrast Obsidian darkroom framing paired with Warm Alabaster archival paper and disciplined Vermilion punctuation.  
**Core Tagline (manifesto/footer only):** *"Templates are everywhere. Taste isn't."*

## 1. Color Tokens (`styles/tokens.css`)

Do not introduce unapproved hues, neon gradients, or soft SaaS drop shadows. Every component draws from this 4-temperature polarity system:

| CSS Variable | Hex / Value | Role & Usage Rule |
| :--- | :--- | :--- |
| `--bg-obsidian` | `#050505` | Primary dark exhibition ground |
| `--bg-surface` | `#0D0D0D` | Elevated dark card/drawer surface |
| `--bg-charcoal` | `#282325` | Portrait/monochrome secondary ground |
| `--bg-alabaster` | `#F1EDE5` | Polarity-flipped essay reader ground & archival mat |
| `--ink-light` | `#F2EFE9` | Primary body/display text on Obsidian |
| `--ink-muted` | `#BDBCBA` | Secondary metadata, teasers, muted captions |
| `--ink-dark` | `#050505` | Primary reading ink on Warm Alabaster (`>= 15:1` contrast) |
| `--accent-vermilion` | `#DB2E29` | Terminal periods, active rail fill, drop-caps, active tags (`ARTICLE`, `MOUNT NO.`, `LIVE`) |
| `--hairline-dark` | `rgba(241, 237, 229, 0.14)` | `1px` perimeter frames, ledger rules, reserved vault borders |
| `--hairline-light` | `rgba(5, 5, 5, 0.14)` | `1px` rules inside Alabaster essay reader |

## 2. Typography Scale & Editorial Rules

| Role | Font Family | Weight / Style | Fluid Size (`clamp`) | Tracking / Leading |
| :--- | :--- | :--- | :--- | :--- |
| **Super-Display (`Works.`)** | `Archivo` | `700`–`800` | `clamp(3.25rem, 9.5vw, 9.75rem)` | `-0.04em` / `0.94` |
| **Section / Chapter Display** | `Archivo` | `600`–`700` | `clamp(2.25rem, 5.5vw, 5.5rem)` | `-0.03em` / `1.02` |
| **Editorial Accent / Deck** | `Instrument Serif` (fallback `Cormorant Garamond`) | `400 Italic` | `clamp(1.5rem, 3.2vw, 3.25rem)` | `-0.01em` / `1.15` |
| **Body / Long-Form Essay** | `Archivo` (UI) / `Instrument Serif` or `Georgia` (Essay Reader) | `400` | `clamp(1.05rem, 1.25vw, 1.25rem)` | `0em` / `1.65` |
| **Micro / Catalog Labels** | `IBM Plex Mono` | `400`–`500` Uppercase | `11px`–`12px` | `+0.14em` / `1.4` |

- **Numeric Discipline:** Apply `font-variant-numeric: tabular-nums;` to all index counters (`01 / 10`), scroll readouts (`000`–`100`), ROI calculator figures, and `PROVENANCE` proof counters.
- **Reading Measure:** Lock essay reader prose to `max-width: 65ch` (`62ch–68ch` range).
- **Accessibility:** Never split long paragraphs into character `<span>` tags. Reserve `SplitText` for display headings only.

## 3. Perimeter Grid & `1280px` Clipping Fix

- **Root Frame:** Wrap all primary sections inside a centered container (`width: 100%; max-width: 1440px; margin-inline: auto; padding-inline: clamp(16px, 3vw, 48px);`) bounded by `1px solid var(--hairline-dark)`.
- **Explicit Fix for `1280px` Bug:** Remove negative horizontal margins or uncompensated `translateX` offsets on the `EXHIBITION · 01 TO 10` sticky container so `G. STUDIO` and `Works.` never clip on the left edge at `1280×800`.
- **Optional Studio Craft Cue (Holographik Pattern):** Support keyboard shortcut `G` (desktop only, ignored when typing in inputs) to toggle a subtle `12-col` hairline Swiss grid overlay (`12 cols · 16px gap · G to hide`).

## 4. Component Specifications

### A. `EXHIBITION · 01 TO 10` Cover Architecture

| Slot | Title & Label | Click Behavior | Visual Treatment |
| :--- | :--- | :--- | :--- |
| **`01`** | **WEBSITES / APPS** (`EXHIBIT 01 · CLIENT & CIVIC BUILDS`) | GSAP `Flip` portal → **Websites & Apps Hub** | Hero monochrome/editorial cover plate, `10 BUILDS` pill, 1-line subtitle, Vermilion `ENTER HUB →` |
| **`02`** | **G. STUDIO SERIES** (`EXHIBIT 02 · DIGITAL PRODUCT SERIES`) | GSAP `Flip` portal → **Series Hub** | Editorial archival cover plate featuring `01 Unfold`, `6 EDITIONS · 01 LIVE` pill, Vermilion `ENTER SERIES →` |
| **`03`–`10`** | **RESERVED ARCHIVAL PLATES** (`EXHIBIT 03`–`EXHIBIT 10`) | Non-blocking expand/preview or `Notify on release` | `1px` hairline wireframe card, corner crosshair marks, monospace stamp (`RESERVED · IN LAB` / `UNANNOUNCED`), zero fake blurred mockups |

- **Websites & Apps Hub (Inside Card `01`):** Borrow Holographik's instant **`GRID / LEDGER`** view toggle plus filter chips (`ALL`, `COMMERCIAL`, `HOSPITALITY`, `CIVIC / LGU`). Each project displays Andreas-style outcome-first copy (`# | Project | Sector | Outcome | Year | Live ↗`). Houses: `BuildQuote`, `BatchCraft`, `LaundryLane`, `AtelierBook`, `ClientDesk`, `StayDirect`, `Resort Preview PH`, `Project BANTAY`, `Digital Citizen's Charter`, and `KP Quest`.
- **G. Studio Series Hub (Inside Card `02`):** Borrow Griflan Labs's clean spatial collection overview (pure HTML/CSS + GSAP, zero WebGPU hard-lock). Leads with **`01 Unfold`** (Interactive Digital Invitations — `LIVE`, links to `https://unfold-gstudioph.netlify.app/`) followed by `02 Gather`, `03 Keepsake`, `04 Sincerely`, `05 Someday`, and `06 Chapter` tagged `IN DEVELOPMENT`.
- **Scroll Economy for `03`–`10`:** Keep all 10 entries indexed on the right-hand rail (`01 / 10` to `10 / 10`), but group `03`–`10` into a compact **Archival Vault** grid/strip after Cards `01` and `02` so total section scroll distance stays crisp (`<= 2,800px` instead of `5,247px`).

### B. Unified `WRITTEN WORD.` & `JOURNAL.` Section

- **Header:** `INDEX · WRITING & FIELD NOTES` / `WRITTEN WORD.` with 3 filter tabs: `ALL (9)`, `ESSAYS (6)`, `FIELD NOTES (3)`.
- **Index Rows (Obsidian `#050505`):** Hairline-separated rows showing `[001]`, `[TITLE]`, `[TAG: TAGALOG / ENGLISH / FIELD NOTE]`, `[READ TIME]`, and `READ →`. Desktop hover triggers a smooth `opacity`/`scale` reveal of the paired B&W museum plate thumbnail.
- **Polarity-Flip Exhibition Reader (`?reading=<slug>`):**
  - Full-screen dialog (`role="dialog"`, `aria-modal="true"`, `Esc` closes, focus trapped).
  - **Top Edge:** `2px` Vermilion CSS scroll-driven reading progress bar.
  - **Left Column (40% desktop, stacked on mobile):** Darkroom frame holding the cream-matted B&W photo and `LARAWAN` / `G. STUDIO EXHIBIT · MOUNT NO. XX` metadata.
  - **Right Column (60% desktop):** Wipes to **Warm Alabaster (`#F1EDE5`)** with **Deep Ink (`#050505`)**, Vermilion monospace header (`ARTICLE 003 · 1 MIN READ`), large `Archivo` title, italic `Instrument Serif` deck, Vermilion serif drop-cap, and `65ch` body prose.

### C. New Section: `PROVENANCE & RECORD` (Achievements)

Placed directly after `The man behind` poster and above `DO THE MATHS.`:

1. **Tabular Proof Band:** 4-column `1px`-bordered horizontal grid with static HTML numbers (`tabular-nums`):
   - `10` — Shipped Web Apps & Civic Builds
   - `07` — Unfold Interactive Suites
   - `06` — Published Bilingual Essays
   - `03` — Field Note Photo Plates
2. **Grouped Provenance Ledger:** Four collapsible/scannable typographic tables (zero badge icons):
   - `01 CIVIC & PUBLIC SERVICE` — Barangay Secretary, Batong Malake, Los Baños, Laguna; Civic deployments (`Project BANTAY`, `Project GABAY`, `Digital Citizen's Charter`, `KP Quest`).
   - `02 STUDIO & SHIPPED SYSTEMS` — Founder, G. Studio; `G. Studio Series` (`01 Unfold`); Commercial SaaS builds (`BuildQuote`, `BatchCraft`, `LaundryLane`, `AtelierBook`, `ClientDesk`).
   - `03 WRITING & EDITORIAL` — Author, `WRITTEN WORD.` bilingual folio; `[ADD PUBLICATIONS / PRESS]`.
   - `04 CREDENTIALS & RECOGNITION` — Career Service Professional Eligibility (Civil Service Commission, Philippines); `[ADD AWARDS / HONORS]`.
3. **Bottom Impact Ticker:** Single-line `1px`-bordered `IBM Plex Mono` marquee announcing live milestones in plain English, paused on hover and reduced-motion.

## 5. Verified 2026 Awwwards Reference Map

| Reference | Live URL | Pattern Adopted |
| :--- | :--- | :--- |
| Griflan Labs | `https://labs.griflan.com/` | Spatial product-series hub + bottom impact ticker (HTML/CSS fallback required) |
| Huy Phan Vol. 2 | `https://huyml.co/` | `#050505` ↔ `#F1EDE5` polarity section wipes + inline credential metadata |
| Fine Acts | `https://fineacts.co/` | Co-equal `Writing` nav weight + 4-stat horizontal tabular proof band |
| Holographik® | `https://www.holographik.co/` | `Grid / Ledger` toggle + grouped typographic Awards Ledger + `G` grid overlay |
| Andreas Portfolio | `https://andreas.vision/` | 1-line hub micro-subtitles + quantified outcome-first project headlines |
| Two26 Studio | `https://two26.studio/` | Curated cover → full `/work` hub editorial bridge |
