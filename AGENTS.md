# Proyekto
Layunin: Opisyal na website at interactive portfolio hub ng G. Studio (https://gstudioph.vercel.app), indie studio sa Los Baños, Laguna na gumagawa ng custom websites, web apps, at digital tools na may mabilis na 3–5 day customized launch.
Ipinapakita sa site:
- Flagship Commercial Builds: BatchCraft, LaundryLane, AtelierBook, ClientDesk, BuildQuote (lagyan ng malinaw na "Coming Soon" state ang mga hindi pa tapos).
- G. Studio Series (00 Websites hanggang 06 Chapter): ilagay muna ang creative hub ng 01 Unfold bago ang individual wedding digital invitation suites.
- Civic Apps: Project BANTAY at Project GABAY.
- WRITTEN WORD. literary folio.
- Client Intake Path: Tally, Cal.com, at studio email (gstudiopilipinas@gmail.com) lamang — huwag gawing primary intake ang Messenger o IG DM.
- Opening Sequence: panatilihin ang original CRT / old-TV shutdown opening animation at pose-changing visual sequence, na may skip control at instant fallback sa prefers-reduced-motion.

Gagamit: May-ari ng negosyo, boutique brands, resorts, clinics, SMEs/LGUs sa Pilipinas (Los Baños, Laguna, Metro Manila), at international freelance clients.
Medium: Responsive website. Desktop editorial sa 1440x900 at 1920x1080. Mobile na hiwalay na komposisyon sa 390x844 (hindi pinaliit na desktop).
Tono: Editorial, quiet precision, matalas pero grounded, tao ang boses. Plain at diretso ang copy. Walang corporate buzzwords at walang pilit na "deep" tagline. Hindi dapat ikahon ang main bio sa "digital invitations".

# Mga Totoong Link at Asset (Gamitin nang eksakto; huwag mag-imbento)
Verified links:
- Portfolio Domain: https://gstudioph.vercel.app
- Studio Email: gstudiopilipinas@gmail.com
- 01 Unfold Hub: https://unfold-gstudioph.netlify.app/
- 01 Unfold Suites (Live):
  - Habí: https://habi-loom.vercel.app/
  - Escolta Nocturne: https://escolta-nocturne-dial.vercel.app/
  - The Amalfi Beach Club: https://amalfi-beach-club.vercel.app/?demo=clean
- ClientDesk: https://clientdesk-verve.halisawtr.chatgpt.site/
- LaundryLane (Stage 1 Preview): https://laundrylane-care-route-stage1.vercel.app
- PaperLedger: https://paperledger-sigma.vercel.app
- LinkedIn: https://www.linkedin.com/in/genesis-jeff-bandong-005177459/
- Freelancer.com: https://www.freelancer.com/u/megalomaniacc

Mga placeholder (panatilihin hanggang ibigay ko ang totoong URL o local file):
- [LINK_TALLY], [LINK_CALCOM]
- [LINK_BATCHCRAFT], [LINK_ATELIERBOOK], [LINK_BUILDQUOTE]
- [LINK_BANTAY], [LINK_GABAY], [LINK_WRITTEN_WORD]
- [LINK_UNFOLD_CASA_DE_PIEDRA], [LINK_UNFOLD_CASA_INTRAMUROS], [LINK_UNFOLD_HAMOG], [LINK_UNFOLD_HARDIN]

# Stack at Deployment
- Basahin ang `./SPEC.md` sa root ng repository bilang nag-iisang source of truth para sa disenyo, sukat, kulay, font, motion, at acceptance criteria.
- Huwag i-overwrite ang live production sa `gstudioph.vercel.app` nang walang approval ko. Lahat ng bagong build ay dapat nasa hiwalay na preview branch (hal. `portfolio-v2-upgrade`) o bagong preview URL muna.

# Mga Patakaran
1. Lahat ng detalye ng disenyo ay nasa `./SPEC.md`. Bawal gumamit ng halagang wala roon. Kung may kulang, magtanong; huwag mag-imbento.
2. Bago mag-code: basahin ang `./SPEC.md`, gumawa ng Implementation Plan, at huminto para sa approval ko.
3. Sa plano, ipaliwanag sa isang pangungusap kung bakit angkop sa tono at audience ang bawat malaking desisyon sa disenyo.
4. Bawal: Inter, Roboto, Arial, system fonts bilang nakikitang font; purple gradient sa puting background; predictable 3-column SaaS layout; card-in-card; generic device mockups; anumang banggit ng "AI", "prompt", o "automation" sa nakikitang copy ng site (hindi kasama ang code comments at SPEC.md).
5. Bawal gumawa ng URL, metric, testimonial, o screenshot. Gamitin ang mga nakalistang verified link o `[LINK_...]` placeholder hanggang ibigay ko ang totoo.
6. Bawal magsabing "tapos na" o "maganda" nang walang sukat. Kung hindi nasukat, isulat na "HINDI NASUKAT". Huwag hulaan.
7. Hindi mo kayang subukan ang tunay na iOS Safari. Isulat iyon bilang "HINDI NASUKAT: kailangan ng manual test ng may-ari".
8. Bawat external demo link o embedded preview ay dapat may malinaw na loading at fallback state kapag mabagal o hindi ma-open ang target host.

# Pagsusuri sa dulo
Gumawa ng talahanayan: Criterion | Target | Aktwal na sukat | Pass/Fail | Paano sinukat. Gamitin ang mga numbered criterion sa seksyon J ng `./SPEC.md`.
Kung may Fail, ayusin at sukatin ulit hanggang Pass, o ipaliwanag kung bakit hindi kaya. Huwag isama ang mga "HINDI NASUKAT" sa bilang ng Pass.
