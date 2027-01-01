SPEC.md: G. Studio
A. Mga function
Bawat function ay may default, loading, empty, at error state.
A1. Opening sequence (CRT / old-TV shutdown)
￼ Kapag unang bumisita ang user sa session (sessionStorage), ipakita ang sequence (kasama ang pose-changing visual sequence kung naroroon ang [ASSET_CRT_POSE_SEQUENCE]). Kapag inulit o nag-refresh sa parehong session, huwag ipakita.
￼ May "Skip" na button na nakikita mula 0 ms, hindi bababa sa 44x44 px, abot ng Tab at Enter. Kapag pinindot, agad lumalabas ang site (0 ms).
￼ Kapag prefers-reduced-motion: reduce, walang sequence. Direktang lumalabas ang site.
￼ Kapag hindi nag-load ang asset ng sequence: lumalabas agad ang site at walang error na ipinapakita.
￼ Ang content ng site ay naka-render na sa ilalim ng overlay. Hindi dapat maantala ang LCP.
A2. Portfolio index at filter
￼ Mga filter: All (default), Commercial Builds, G. Studio Series, Civic Apps, WRITTEN WORD.
￼ Kapag pinili ang filter, ipinapakita lang ang mga tugma.
￼ Nakalock na listahan ng proyekto (gamitin ang verified URL o [LINK_...] placeholder; huwag mag-imbento):
￼ Commercial Builds:
￼ BatchCraft — [LINK_BATCHCRAFT]
￼ LaundryLane — https://laundrylane-care-route-stage1.vercel.app
￼ AtelierBook — [LINK_ATELIERBOOK]
￼ ClientDesk — https://clientdesk-verve.halisawtr.chatgpt.site/
￼ PaperLedger — https://paperledger-sigma.vercel.app
￼ BuildQuote — Coming Soon (hindi naki-click)
￼ MemberCircle — Coming Soon (hindi naki-click)
￼ StayDirect — Coming Soon (hindi naki-click)
￼ Resort Preview PH — Coming Soon (hindi naki-click)
￼ Civic Apps:
￼ Project BANTAY — [LINK_BANTAY]
￼ Project GABAY — [LINK_GABAY]
￼ Empty state: "Wala pang laman ang seksyong ito." Ang mga hindi pa tapos ay may markang "Coming Soon" at hindi naki-click (aria-disabled="true").
￼ Kapag hindi nag-load ang external live demo: ipakita ang fallback view (pamagat, maikling paglalarawan, 16:9 na still image, at ang direktang link o [LINK_DEMO_x]).
￼ Loading: skeleton na kasing-laki ng final na aspect ratio (walang layout shift).
A3. G. Studio Series showcase
￼ Ipakita muna ang G. Studio Series Index (00 hanggang 06):
￼ 00 Websites — [LINK_SERIES_00]
￼ 01 Unfold (Interactive Digital Invitations) — Creative Hub: https://unfold-gstudioph.netlify.app/
￼ 02 Gather — Coming Soon
￼ 03 Keepsake — Coming Soon
￼ 04 Sincerely — Coming Soon
￼ 05 Someday — Coming Soon
￼ 06 Chapter — Coming Soon
￼ Sa ilalim ng 01 Unfold, ilagay muna ang creative hub at kasunod ang 7 individual suites (01 hanggang 07):
￼ 01 Casa de Piedra — [LINK_UNFOLD_CASA_DE_PIEDRA]
￼ 02 Habí — https://habi-loom.vercel.app/
￼ 03 Escolta Nocturne — https://escolta-nocturne-dial.vercel.app/
￼ 04 The Amalfi Beach Club — https://amalfi-beach-club.vercel.app/?demo=clean
￼ 05 Casa Intramuros — [LINK_UNFOLD_CASA_INTRAMUROS]
￼ 06 Hamog — [LINK_UNFOLD_HAMOG]
￼ 07 Hardin: Amaya & Elias — [LINK_UNFOLD_HARDIN]
￼ Error: kapag sirang link o hindi ma-open ang target host, ipakita ang "Hindi ito mabuksan ngayon" at ang email ng studio (gstudiopilipinas@gmail.com).
A4. WRITTEN WORD. essay reader
￼ Malinis na reading view. Max line length 68ch. Walang layout shift. Ipinapakita ang reading progress ng 1px na linya (#DB2E29) sa itaas.
￼ Mga nakalock na pamagat (nilalaman mula sa [LINK_WRITTEN_WORD] o local data file kapag ibinigay):
1. Paano Magmahal ng Isang Bipolar
2. The Myth of Taking the High Roads
3. Mga Bagay na Naiiwan kapag Di na Nakatingin
4. Ako Nalang Ulit
5. In Defense of Slow Interfaces
￼ Empty state: "Wala pang nailathalang sanaysay."
￼ Error: "Hindi ma-load ang sanaysay" at may button na "Subukan ulit".
A5. Client intake CTA
￼ Primary: link sa [LINK_TALLY] at [LINK_CALCOM]. Hindi gagamitin ang Messenger o IG DM bilang primary.
￼ Copy-to-clipboard para sa gstudiopilipinas@gmail.com.
￼ Success: "Nakopya" sa loob ng 100 ms, nakikita sa loob ng 2000 ms, at may aria-live="polite".
￼ Error: "Hindi makopya. Ito ang email:" at ipakita ang email na puwedeng piliin.
B. Art direction
￼ Konsepto: Editorial Print-to-Pixel. Ang website ay tinatrato na parang pahina ng magasin: 1px hairline frame, malaking typography, at maluwag na espasyo.
￼ 4-Temperature Polarity: Obsidian (malamig at madilim), Alabaster (mainit at maliwanag), Charcoal (neutral, gitnang tono), Vermilion (mainit na accent). Magpapalit ang site sa pagitan ng Obsidian at Alabaster sa mga tiyak na seksyon (tingnan ang Polarity Map sa seksyon G).
￼ Tatlong salita: Tactile, Disciplined, Unhurried.
￼ G. monogram: naka-set sa Instrument Serif Italic sa 1:1 frame na may 1px hairline (#474241), Obsidian background (#050505), Off-White Ink G (#FBF7F1), at Vermilion dot (#DB2E29) bilang terminal period (o inverted Warm Alabaster #F1EDE5 na may #000000 G at #DB2E29 dot). Kailangan ng approval ng may-ari sa mockup ng monogram bago i-apply.
￼ Mga sanggunian: [REF_1], [REF_2], [REF_3] na ibibigay ng may-ari. Hangga't walang ibinibigay, huwag mag-imbento ng sanggunian.
C. Mga sukat
Breakpoint
Lapad
Safe margin
Max content width
Mobile
390 px
20 px
350 px
Tablet
768 px
40 px
688 px
Laptop
1440 px
64 px
1312 px
Desktop
1920 px
96 px
1728 px

￼ Ang mga lapad sa pagitan ay gumagamit ng halaga ng pinakamalapit na breakpoint sa ibaba nito.
￼ Hairline: 1px solid sa perimeter frame at mga divider (#474241 sa parehong dark at light surface).
￼ Aspect ratios (eksakto): 16:9 showcase, 4:5 editorial plates, 1:1 archival at monogram frames. Lahat ng larawan ay may width at height attribute para walang layout shift.
￼ Bawal ang horizontal overflow (0 px) sa 390x844 at 1440x900.
D. Typography
Mga font (self-hosted na .woff2, font-display: swap):
￼ Sans: Hanken Grotesk (400, 500). Tracking: -0.03em sa hero at h1, -0.02em sa h2 at h3, -0.01em sa body at lead.
￼ Serif accent: Instrument Serif Italic (400). Tracking: -0.01em.
￼ Mono: IBM Plex Mono (400, 500), uppercase, +0.14em tracking.
￼ Bawal ang Inter, Roboto, Arial, o system fonts bilang nakikitang font. Ang fallback ay para lang sa sandali ng pag-load at naka-match ang metrics (size-adjust).
Type scale (px):
Antas
Mobile 390 (base 16, ×1.25)
Tablet 768 (base 17, ×1.25)
Laptop 1440 (base 18, ×1.333)
Desktop 1920 (base 20, ×1.333)
Micro-label (mono)
12
12
12
12
Caption
13
14
14
15
Body
16
17
18
20
Lead
20
21
24
27
h3
25
27
32
36
h2
31
33
43
47
h1
39
41
57
63
Hero bookend
49
52
76
84

Line-height: body 1.45, lead 1.4, h3 1.3, h2 1.2, h1 1.1, hero 1.05, micro-label 1.4.
E. Spacing
￼ Base unit: 4 px.
￼ Tokens (px): 4, 8, 16, 24, 32, 48, 64, 96, 128, 192.
￼ Micro-gap: 4 hanggang 8 px. Component gap: 16 hanggang 32 px. Section rhythm: 64 px (mobile at tablet), 128 px (laptop), 192 px (desktop), na may 96 px bilang pagitan ng mga sub-seksyon sa laptop at desktop.
￼ Hairline: laging 1px, kulay ayon sa seksyon F.
F. Kulay
Token
Hex
Gamit
Obsidian
#050505
Dark background
Alabaster
#F1EDE5
Light background
Charcoal
#282325
Dark surface, ikalawa
Charcoal Line
#474241
Hairline sa dark at light; secondary text sa light
Off-White Ink
#FBF7F1
Text sa dark
Muted Stone
#BDBCBA
Secondary text sa dark lang
Deep Ink
#000000
Text sa light
Vermilion
#DB2E29
Graphics lang: terminal period (≥24 px), G. dot, active node, accent bar, 1px reading progress
Vermilion Deep
#B5201B
Text o CTA sa light; CTA background na may #FBF7F1 na text
Crimson Gradient
#600202 → #870004 → #F31012
Hero lang

Verified WCAG 2.1 contrast ratios:
Pares
Ratio
Pinapayagan
#FBF7F1 sa #050505
19.10:1
Lahat ng text
#FBF7F1 sa #282325
14.50:1
Lahat ng text
#FBF7F1 sa #474241
9.27:1
Lahat ng text
#BDBCBA sa #050505
10.74:1
Lahat ng text
#BDBCBA sa #282325
8.15:1
Lahat ng text
#BDBCBA sa #474241
5.21:1
Lahat ng text
#000000 sa #F1EDE5
17.99:1
Lahat ng text
#282325 sa #F1EDE5
13.25:1
Lahat ng text
#474241 sa #F1EDE5
8.47:1
Lahat ng text
#B5201B sa #F1EDE5
5.64:1
Lahat ng text
#FBF7F1 sa #B5201B
6.17:1
Lahat ng text (CTA)
#FBF7F1 sa #600202
13.06:1
Lahat ng text
#FBF7F1 sa #870004
9.68:1
Lahat ng text
#FBF7F1 sa #F31012
4.02:1
Malaking text lang (≥24 px o ≥18.66 px bold)
#DB2E29 sa #050505
4.30:1
Graphics at malaking text lang
#DB2E29 sa #F1EDE5
4.06:1
Graphics at malaking text lang
#BDBCBA sa #F1EDE5
1.63:1
BAWAL

￼ Bawal ang maliit na text sa ibabaw ng #F31012 na dulo ng gradient.
￼ Focus ring: 2px solid na may 2px offset (#FBF7F1 sa dark, #000000 sa light).
￼ Kapag may pares na wala sa talahanayan, kompyutin ang contrast at idagdag dito bago gamitin.
G. Motion at Polarity Map
Galaw
Tagal
Easing
Detalye
Masked baseline slot-swap
480 ms
cubic-bezier(0.22, 1, 0.36, 1)
overflow: hidden, pataas; 40 ms stagger bawat linya
Mosaic block wipe (#050505)
640 ms
cubic-bezier(0.76, 0, 0.24, 1)
30 ms stagger bawat block
Accent bar snap (mula kanan)
220 ms
cubic-bezier(0.2, 0, 0, 1)
scaleX mula kanan
Cipher glyph-scramble
600 ms
linear
30 ms bawat tick; naglilinaw mula kaliwa pakanan; uppercase at digits lang
SVG line-draw (kaliwa pakanan)
900 ms
cubic-bezier(0.65, 0, 0.35, 1)
stroke-dashoffset
Polarity flip (#050505 ↔ #F1EDE5)
120 ms
cubic-bezier(0.4, 0, 0.2, 1)
Matalas na flip, walang gradient sa gitna
CRT opening sequence
≤ 2400 ms sa kabuuan
cubic-bezier(0.76, 0, 0.24, 1)
0–420 ms: bumababa sa isang linya; 420–700 ms: linya hanggang tuldok; 700–900 ms: hold; 900–2400 ms: bubukas ang site

Section-by-Section Polarity Flip Map (IntersectionObserver threshold 0.35, rootMargin: "-20% 0px -20% 0px"):
1. Hero & Studio Manifesto: Obsidian (#050505) + Crimson Gradient accent zone
2. Portfolio Index (Commercial Builds & Civic Apps): Alabaster (#F1EDE5)
3. G. Studio Series (00–06 + 01 Unfold Suites): Obsidian (#050505)
4. WRITTEN WORD. Literary Folio & Reader: Alabaster (#F1EDE5)
5. Client Intake CTA & Footer: Obsidian (#050505)
￼ Scroll choreography: gumamit ng svh at dvh para sa taas sa iOS. Ang position: sticky ay hindi dapat magdulot ng jump kapag nagbago ang address bar.
￼ Tanging transform at opacity ang ina-animate (bukod sa 120 ms polarity background/color flip).
￼ prefers-reduced-motion: reduce: lahat ng galaw ay 0 ms. Ang pagpapalit ng polarity ay instant. Ang reveals ay opacity fade na ≤ 120 ms. Walang CRT sequence, walang scramble. Lahat ng nilalaman ay nasa normal flow.
H. Performance budget
￼ LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (75th percentile ng mobile at desktop).
￼ Initial transfer size ≤ 1.5 MB (bukod sa lazy-loaded video).
￼ Initial HTTP requests ≤ 30.
￼ Initial JavaScript ≤ 170 KB compressed.
￼ Fonts: hindi hihigit sa 5 .woff2 files, ≤ 150 KB kabuuan.
￼ Mga larawan: AVIF o WebP, may srcset, naka-lazy-load maliban sa nasa itaas ng fold.
￼ 0 px horizontal overflow sa 390x844 at 1440x900.
I. Accessibility
￼ Contrast: ≥ 4.5:1 para sa normal na text, ≥ 3:1 para sa malalaking text at UI controls.
￼ Target size: ≥ 44x44 px sa mobile; minimum sa lahat ng device ay 24x24 px.
￼ Keyboard: kumpleto ang Tab, Enter, at Esc. Walang keyboard trap.
￼ Visible :focus-visible sa dark at light na surface (tingnan ang F).
￼ Semantic landmarks (header, nav, main, footer). Tamang aria-label sa mga icon-only na button.
￼ Bawat larawan ay may alt text. Ang dekoratibo ay alt="".
J. Acceptance criteria
#
Criterion
Pass kapag
Paraan ng pagsukat
1
LCP
≤ 2.5 s
Lighthouse (mobile)
2
INP
≤ 200 ms
Lighthouse o Playwright trace
3
CLS
≤ 0.1
Lighthouse
4
Initial transfer
≤ 1.5 MB
Network log ng headless Chromium
5
Initial requests
≤ 30
Network log
6
Initial JS
≤ 170 KB compressed
Network log
7
Horizontal overflow
0 px sa 390x844 at 1440x900
Playwright: scrollWidth ≤ innerWidth
8
Contrast ng bawat pares
Sumusunod sa talahanayan F
Script o contrast checker
9
Walang BAWAL na pares (hal. #BDBCBA sa #F1EDE5)
0 na paglabag
Paghahanap sa CSS
10
Target size
≥ 44x44 px sa 390x844
Playwright: boundingBox
11
Keyboard
Naaabot at nagagamit ang lahat ng kontrol gamit ang Tab/Enter/Esc
Manual o Playwright
12
Focus-visible
Nakikita sa dark at light na surface
Screenshot sa bawat isa
13
Landmarks at ARIA
0 paglabag
Lighthouse Accessibility ≥ 95
14
Walang bawal na font
Walang Inter, Roboto, Arial, o system font na nakikita
Computed font-family ng bawat elemento
15
Mga font
Nag-load ang 3 pamilya (≤ 5 woff2); ≤ 150 KB
Network log
16
Type scale
Tugma sa talahanayan D sa bawat breakpoint
Playwright: computed font-size
17
Spacing
Lahat ng margin at padding ay nasa listahan ng token
Script sa CSS
18
Motion at Polarity Map
Tugma ang tagal, easing, at section flip triggers sa G
Pagbabasa ng CSS at Playwright scroll test
19
Reduced-motion
Walang CRT sequence at walang galaw
Playwright na may reducedMotion: 'reduce'
20
Opening sequence
≤ 2400 ms; Skip gumagana sa 0 ms
Playwright timing
21
Mga function A1 hanggang A5
Lahat ng state ay gumagana
Playwright test
22
Copy-to-clipboard
Nagpapakita ng success at error
Playwright
23
Walang bawal na salita
Walang "AI", "prompt", o "automation" sa nakikitang copy
Paghahanap sa rendered text
24
Walang gawa-gawang link
Lahat ng link ay totoo o naka-[LINK_...]
Pagsusuri ng mga href
25
iOS Safari
svh, dvh at sticky scroll
HINDI NASUKAT: kailangan ng manual test ng may-ari
