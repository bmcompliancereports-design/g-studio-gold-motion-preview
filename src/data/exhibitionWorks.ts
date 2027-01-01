import buildQuoteCover from '../assets/images/cover_buildquote_1795786177500.jpg';
import batchCraftCover from '../assets/images/cover_batchcraft_1795786180053.jpg';
import bantayCover from '../assets/images/cover_bantay_1795786180836.jpg';
import laundryLaneCover from '../assets/images/cover_laundrylane_1795786182114.jpg';
import memberCircleCover from '../assets/images/cover_membercircle_1795786182119.jpg';
import atelierBookCover from '../assets/images/cover_atelierbook_1795786205772.jpg';
import stayDirectCover from '../assets/images/cover_staydirect_1795786205568.jpg';
import resortPreviewCover from '../assets/images/cover_resort_preview_1795786207082.jpg';
import citizensCharterCover from '../assets/images/cover_citizens_charter_1795786210060.jpg';
import kpQuestCover from '../assets/images/cover_kp_quest_1795786209163.jpg';

export type ExhibitionKind = 'websites-hub' | 'series-hub' | 'reserved-vault';
export type ProjectSector = 'Commercial' | 'Hospitality' | 'Civic / LGU';

export interface StudioWebProject {
  id: string;
  index: string;
  title: string;
  sector: ProjectSector;
  discipline: string;
  year: string;
  location: string;
  image: string;
  outcome: string;
  summary: string;
  deliverables: readonly string[];
  liveHost?: string;
  badge?: string;
}

export interface SeriesSuiteDemo {
  name: string;
  url?: string;
}

export interface SeriesHubEdition {
  index: string;
  name: string;
  category: string;
  status: 'LIVE' | 'IN DEVELOPMENT';
  description: string;
  liveUrl?: string;
  suites?: readonly SeriesSuiteDemo[];
  liveHost?: string;
  invitations?: readonly UnfoldWeddingInvitation[];
}

export interface UnfoldWeddingInvitation {
  number: string;
  title: string;
  gesture: string;
  world: string;
  summary: string;
  liveHost: string;
}
export interface ExhibitionWork {
  id: string;
  index: string;
  title: string;
  discipline: string;
  year: string;
  location: string;
  image: string;
  desktopWidthCqw: number;
  mobileWidthCqw: number;
  featuredScale?: boolean;
  kind?: ExhibitionKind;
  statusTag?: string;
  summary: string;
  statement: string;
  deliverables: readonly string[];
}

export const STUDIO_WEB_PROJECTS: readonly StudioWebProject[] = [
  {
    id: 'project-bantay',
    index: '01',
    title: 'Project BANTAY',
    sector: 'Civic / LGU',
    discipline: 'Legislative Transparency & Oversight Portal',
    year: '2026',
    location: 'Batong Malake, Los Baños',
    image: bantayCover,
    badge: '1ST PLACE · BLA 2026',
    outcome: '1st Place, Barangay Legislative Awards 2026 — 138 legislative records & 26 public governance PDFs.',
    summary: 'Established under Ordinance No. 023-S-2025 with a 3-minute retrieval SOP for ordinances, resolutions, and session minutes.',
    deliverables: ['Civic Architecture', 'Legislative Index', 'Public Governance Portal'],
  },
  {
    id: 'digital-citizens-charter',
    index: '02',
    title: 'Digital Citizen’s Charter (Project GABAY)',
    sector: 'Civic / LGU',
    discipline: 'Public Service Architecture (RA 11032)',
    year: '2025–2026',
    location: 'Batong Malake, Los Baños',
    image: citizensCharterCover,
    liveHost: 'digicitcha.pages.dev',
    badge: 'LIVE WEB APP',
    outcome: '23 statutory barangay services turned into instant, transparent pathways under RA 11032.',
    summary: 'Accessible civic service directory giving government procedures the typographic dignity of a cultural institution.',
    deliverables: ['Civic UX', 'Information Architecture', 'Cloudflare Pages'],
  },
  {
    id: 'kp-quest',
    index: '03',
    title: 'KP Quest',
    sector: 'Civic / LGU',
    discipline: 'Interactive Civic RPG & Legal Learning PWA',
    year: '2025–2026',
    location: 'Los Baños, Laguna',
    image: kpQuestCover,
    liveHost: 'kpquest.vercel.app',
    badge: 'LIVE PWA',
    outcome: '10-level Katarungang Pambarangay 2.5D/3D civic training RPG with Filipino speech support.',
    summary: 'Interactive civic learning web app guiding barangay officials and residents through RA 7160 conciliation rules.',
    deliverables: ['React + Three.js', 'Interactive Direction', 'Civic PWA'],
  },
  {
    id: 'laundrylane',
    index: '04',
    title: 'LaundryLane',
    sector: 'Commercial',
    discipline: 'Garment Care & 4-Lane Dispatch',
    year: '2025–2026',
    location: 'Laguna / Manila',
    image: laundryLaneCover,
    liveHost: 'laundrylane-care-route-stage1.vercel.app',
    badge: 'LIVE PREVIEW',
    outcome: 'Door-to-door pickup booking paired with a 4-lane owner dispatch board.',
    summary: 'Elevated garment stewardship reimagined through quiet linen materiality and exact scheduling cadence.',
    deliverables: ['Art Direction', 'Mobile Experience', 'Dispatch Workflow'],
  },
  {
    id: 'clientdesk',
    index: '05',
    title: 'ClientDesk',
    sector: 'Commercial',
    discipline: 'Client Onboarding & Milestone Tracker',
    year: '2025–2026',
    location: 'G. Studio SaaS',
    image: memberCircleCover,
    liveHost: 'clientdesk-verve.halisawtr.chatgpt.site',
    badge: 'LIVE DEMO',
    outcome: 'Zero-subscription client onboarding and milestone tracker with local browser storage.',
    summary: 'Clean boutique operations web app built with React, TypeScript, Vite, and Tailwind CSS.',
    deliverables: ['Product Design', 'Client Portal', 'React + Vite'],
  },
  {
    id: 'paperledger',
    index: '06',
    title: 'PaperLedger',
    sector: 'Commercial',
    discipline: 'Boutique Invoicing & Ledger App',
    year: '2025–2026',
    location: 'G. Studio SaaS',
    image: atelierBookCover,
    liveHost: 'paperledger-sigma.vercel.app',
    badge: 'LIVE DEMO',
    outcome: 'Editorial-grade ledger and client billing mini-app with Client / Owner switcher.',
    summary: 'Part of the G. Studio clean boutique mini-app collection built for independent service studios.',
    deliverables: ['Editorial UI', 'Billing Ledger', 'Vercel Web App'],
  },
  {
    id: 'buildquote',
    index: '07',
    title: 'BuildQuote',
    sector: 'Commercial',
    discipline: 'Construction Estimating & Job Costing',
    year: '2026',
    location: 'Manila / Global',
    image: buildQuoteCover,
    badge: 'STUDIO BUILD',
    outcome: 'Material-first BOQ estimating & job-costing web app for residential builders.',
    summary: 'Precision construction costing and specification architecture distilled into a calm, architectural digital system.',
    deliverables: ['Art Direction', 'Product Architecture', 'Interactive Web'],
  },
  {
    id: 'batchcraft',
    index: '08',
    title: 'BatchCraft',
    sector: 'Commercial',
    discipline: 'Food Production & Recipe Costing',
    year: '2026',
    location: 'Los Baños / Manila',
    image: batchCraftCover,
    badge: 'STUDIO BUILD',
    outcome: 'Lot-level food production planning, meal pairing, and live recipe margin math.',
    summary: 'Small-batch formulation and kitchen costing suite for bakeries, cafés, and healthy meal-prep kitchens.',
    deliverables: ['Brand Identity', 'Digital Flagship', 'Production Interface'],
  },
  {
    id: 'atelierbook',
    index: '09',
    title: 'AtelierBook',
    sector: 'Commercial',
    discipline: 'Luxury Booking & VIP Clienteling',
    year: '2025–2026',
    location: 'Manila / Global',
    image: atelierBookCover,
    badge: 'STUDIO BUILD',
    outcome: 'Quiet-luxury appointment booking with printable pass & VIP Client Dossier drawer.',
    summary: 'Editorial appointment web app with dual Client View and Studio Desk modes.',
    deliverables: ['Editorial System', 'Typography', 'Booking Engine'],
  },
  {
    id: 'staydirect',
    index: '10',
    title: 'StayDirect',
    sector: 'Hospitality',
    discipline: 'Commission-Free Direct Booking',
    year: '2025',
    location: 'Laguna / Palawan',
    image: stayDirectCover,
    badge: 'CONCEPT',
    outcome: 'Direct reservation flagship crafted for independent villas & resorts.',
    summary: 'Removing OTA marketplace noise so guests step straight from photography into an effortless direct stay.',
    deliverables: ['Booking Experience', 'Art Direction', 'Visual Identity'],
  },
  {
    id: 'resort-preview-ph',
    index: '11',
    title: 'Resort Preview PH',
    sector: 'Hospitality',
    discipline: 'Spatial Destination Showcase',
    year: '2025–2026',
    location: 'Los Baños / Laguna',
    image: resortPreviewCover,
    badge: 'CONCEPT',
    outcome: 'Scrollytelling resort showcase built to convert direct local bookings.',
    summary: 'Cinematic destination preview spotlighting Laguna & Philippine island resorts through restrained editorial pacing.',
    deliverables: ['Creative Direction', 'Scrollytelling', 'Direct Booking'],
  },
];

export const UNFOLD_WEDDING_INVITATIONS: readonly UnfoldWeddingInvitation[] = [
  {
    number: '01',
    title: 'Habí',
    gesture: 'PULL WOVEN CORD',
    world: 'Ilocano Inabel Weave',
    summary: 'Pull a woven terracotta cord across Ilocano inabel cloth to reveal your names on the loom.',
    liveHost: 'habi-loom.vercel.app/',
  },
  {
    number: '02',
    title: 'Hamog',
    gesture: 'WIPE FOGGED GLASS',
    world: 'Taal Highland Mist',
    summary: 'Wipe condensation off cool highland glass to reveal the Lake Taal invitation beneath.',
    liveHost: 'hamog-gstudio.vercel.app/',
  },
  {
    number: '03',
    title: 'Escolta Nocturne',
    gesture: 'TURN BRASS DIAL',
    world: '1930s Manila Art Deco',
    summary: 'Rotate a brushed brass dial to part emerald Art Deco doors into an evening reception.',
    liveHost: 'escolta-nocturne-dial.vercel.app/',
  },
  {
    number: '04',
    title: 'The Amalfi Beach Club',
    gesture: 'TAP PARASOL & FILM',
    world: 'Vermilion Coastal Terrace',
    summary: 'Step onto a sun-drenched overhead vermilion terrace with live RSVP, attire, and weekend itinerary.',
    liveHost: 'amalfi-beach-club.vercel.app/?demo=clean',
  },
  {
    number: '05',
    title: 'Hardin',
    gesture: 'PART HANGING GARDEN',
    world: 'Philippine Botanical Canopy',
    summary: 'Part hanging magnolia, jade vine, waling-waling, and sampaguita blooms to enter the ceremony.',
    liveHost: 'hardin-gstudio.vercel.app/',
  },
  {
    number: '06',
    title: 'Casa Intramuros',
    gesture: 'PUSH CAPIZ DOORS',
    world: 'Heritage Narra & Capiz',
    summary: 'Push open old narra and luminous capiz double doors into a timeless walled-city celebration.',
    liveHost: 'casa-intramuros-gstudio.vercel.app/',
  },
  {
    number: '07',
    title: 'Casa de Piedra',
    gesture: 'BREAK WAX SEAL',
    world: 'Volcanic Stone Herbarium',
    summary: 'Crack the wax seal on a warm cotton herbarium folio resting on dark volcanic stone.',
    liveHost: 'casa-de-piedra-nine.vercel.app/?guest=Tita%20Cora&seats=2',
  },
];

export const GSTUDIO_SERIES_HUBS: readonly SeriesHubEdition[] = [
  {
    index: '01',
    name: 'Unfold',
    category: 'Interactive Digital Invitations',
    status: 'LIVE',
    liveHost: 'unfold-seven-ways.vercel.app/seven/',
    liveUrl: 'https://unfold-seven-ways.vercel.app/seven/',
    description:
      'Seven ways to open a wedding invitation — paper-fold intro & 7 interactive covers.',
    invitations: UNFOLD_WEDDING_INVITATIONS,
    suites: [
      { name: 'Habí', url: 'https://habi-loom.vercel.app/' },
      { name: 'Escolta Nocturne', url: 'https://escolta-nocturne-dial.vercel.app/' },
      { name: 'The Amalfi Beach Club', url: 'https://amalfi-beach-club.vercel.app/?demo=clean' },
      { name: 'Casa de Piedra' },
      { name: 'Casa Intramuros' },
      { name: 'Hamog' },
      { name: 'Hardin' },
    ],
  },
  {
    index: '02',
    name: 'Gather',
    category: 'Live Guestbooks',
    status: 'IN DEVELOPMENT',
    description: 'Real-time editorial guestbooks where attendees leave notes, photos, and keepsake entries during live gatherings.',
  },
  {
    index: '03',
    name: 'Keepsake',
    category: 'Interactive Memory Books',
    status: 'IN DEVELOPMENT',
    description: 'Archival digital photo and story volumes designed with print-grade margins and quiet pacing.',
  },
  {
    index: '04',
    name: 'Sincerely',
    category: 'Interactive Letters',
    status: 'IN DEVELOPMENT',
    description: 'Private, tactile long-form letters engineered as standalone web keepsakes.',
  },
  {
    index: '05',
    name: 'Someday',
    category: 'Digital Time Capsules',
    status: 'IN DEVELOPMENT',
    description: 'Date-locked messages and photographic capsules sealed to open on a future milestone.',
  },
  {
    index: '06',
    name: 'Chapter',
    category: 'Interactive Biographies',
    status: 'IN DEVELOPMENT',
    description: 'Scrollytelling personal and family monographs authored as living digital editions.',
  },
];

export const EXHIBITION_WORKS: readonly ExhibitionWork[] = [
  {
    id: 'websites-apps',
    index: '01',
    title: 'Websites / Apps',
    discipline: 'Client, SaaS & Civic Digital Systems',
    year: '2025–2026',
    location: 'Los Baños / Global',
    image: buildQuoteCover,
    desktopWidthCqw: 46,
    mobileWidthCqw: 78,
    featuredScale: true,
    kind: 'websites-hub',
    statusTag: '11 BUILDS · 05 LIVE',
    summary:
      'Every commercial web app, hospitality showcase, and local-government civic system crafted by G. Studio — switch between visual grid and archival ledger, and open live demos directly.',
    statement:
      'Custom websites, web apps, and award-winning civic tools built without templates.',
    deliverables: ['Commercial SaaS', 'Hospitality Direct Booking', 'Civic / LGU Platforms', 'Single-File & React PWAs'],
  },
  {
    id: 'g-studio-series',
    index: '02',
    title: 'G. Studio Series',
    discipline: 'Original Digital Product Ecosystem',
    year: '2026–2027',
    location: 'G. Studio Editions',
    image: batchCraftCover,
    desktopWidthCqw: 45,
    mobileWidthCqw: 76,
    featuredScale: true,
    kind: 'series-hub',
    statusTag: '01 UNFOLD LIVE · 06 EDITIONS',
    summary:
      'Our flagship line of original, tactile digital products designed to be kept — beginning with 01 Unfold and expanding across five sibling hubs.',
    statement:
      'Interactive digital editions built with the permanence of physical print.',
    deliverables: ['01 Unfold (Live)', '02 Gather', '03 Keepsake', '04 Sincerely', '05 Someday', '06 Chapter'],
  },
  {
    id: 'archive-slot-03',
    index: '03',
    title: 'Reserved · Slot 03',
    discipline: 'Unannounced Digital Product',
    year: '2027',
    location: 'G. Studio Lab',
    image: bantayCover,
    desktopWidthCqw: 28,
    mobileWidthCqw: 52,
    kind: 'reserved-vault',
    statusTag: 'RESERVED · IN LAB',
    summary: 'This archival exhibition plate is reserved for an upcoming G. Studio digital product currently in concept exploration.',
    statement: 'In Lab — Reserved for Future Release.',
    deliverables: ['Status: Reserved', 'Archival Plate 03'],
  },
  {
    id: 'archive-slot-04',
    index: '04',
    title: 'Reserved · Slot 04',
    discipline: 'Unannounced Digital Product',
    year: '2027',
    location: 'G. Studio Lab',
    image: laundryLaneCover,
    desktopWidthCqw: 28,
    mobileWidthCqw: 52,
    kind: 'reserved-vault',
    statusTag: 'RESERVED · IN LAB',
    summary: 'This archival exhibition plate is reserved for an upcoming G. Studio digital product currently in concept exploration.',
    statement: 'In Lab — Reserved for Future Release.',
    deliverables: ['Status: Reserved', 'Archival Plate 04'],
  },
  {
    id: 'archive-slot-05',
    index: '05',
    title: 'Reserved · Slot 05',
    discipline: 'Unannounced Digital Product',
    year: '2027',
    location: 'G. Studio Lab',
    image: memberCircleCover,
    desktopWidthCqw: 28,
    mobileWidthCqw: 52,
    kind: 'reserved-vault',
    statusTag: 'UNANNOUNCED',
    summary: 'This archival exhibition plate is reserved for an upcoming G. Studio digital product.',
    statement: 'Unannounced — Archival Vault Slot 05.',
    deliverables: ['Status: Unannounced', 'Archival Plate 05'],
  },
  {
    id: 'archive-slot-06',
    index: '06',
    title: 'Reserved · Slot 06',
    discipline: 'Unannounced Digital Product',
    year: '2027',
    location: 'G. Studio Lab',
    image: atelierBookCover,
    desktopWidthCqw: 28,
    mobileWidthCqw: 52,
    kind: 'reserved-vault',
    statusTag: 'UNANNOUNCED',
    summary: 'This archival exhibition plate is reserved for an upcoming G. Studio digital product.',
    statement: 'Unannounced — Archival Vault Slot 06.',
    deliverables: ['Status: Unannounced', 'Archival Plate 06'],
  },
  {
    id: 'archive-slot-07',
    index: '07',
    title: 'Reserved · Slot 07',
    discipline: 'Unannounced Digital Product',
    year: '2027',
    location: 'G. Studio Lab',
    image: stayDirectCover,
    desktopWidthCqw: 28,
    mobileWidthCqw: 52,
    kind: 'reserved-vault',
    statusTag: 'UNANNOUNCED',
    summary: 'This archival exhibition plate is reserved for an upcoming G. Studio digital product.',
    statement: 'Unannounced — Archival Vault Slot 07.',
    deliverables: ['Status: Unannounced', 'Archival Plate 07'],
  },
  {
    id: 'archive-slot-08',
    index: '08',
    title: 'Reserved · Slot 08',
    discipline: 'Unannounced Digital Product',
    year: '2027',
    location: 'G. Studio Lab',
    image: resortPreviewCover,
    desktopWidthCqw: 28,
    mobileWidthCqw: 52,
    kind: 'reserved-vault',
    statusTag: 'UNANNOUNCED',
    summary: 'This archival exhibition plate is reserved for an upcoming G. Studio digital product.',
    statement: 'Unannounced — Archival Vault Slot 08.',
    deliverables: ['Status: Unannounced', 'Archival Plate 08'],
  },
  {
    id: 'archive-slot-09',
    index: '09',
    title: 'Reserved · Slot 09',
    discipline: 'Unannounced Digital Product',
    year: '2027',
    location: 'G. Studio Lab',
    image: citizensCharterCover,
    desktopWidthCqw: 28,
    mobileWidthCqw: 52,
    kind: 'reserved-vault',
    statusTag: 'ARCHIVE SLOT — OPEN',
    summary: 'This archival exhibition plate is reserved for an upcoming G. Studio digital product.',
    statement: 'Archive Slot Open — Plate 09.',
    deliverables: ['Status: Open Slot', 'Archival Plate 09'],
  },
  {
    id: 'archive-slot-10',
    index: '10',
    title: 'Reserved · Slot 10',
    discipline: 'Unannounced Digital Product',
    year: '2027',
    location: 'G. Studio Lab',
    image: kpQuestCover,
    desktopWidthCqw: 28,
    mobileWidthCqw: 52,
    kind: 'reserved-vault',
    statusTag: 'ARCHIVE SLOT — OPEN',
    summary: 'This archival exhibition plate is reserved for an upcoming G. Studio digital product.',
    statement: 'Archive Slot Open — Plate 10.',
    deliverables: ['Status: Open Slot', 'Archival Plate 10'],
  },
];
