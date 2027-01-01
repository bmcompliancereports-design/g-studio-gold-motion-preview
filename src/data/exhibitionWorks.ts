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
}

export interface SeriesHubEdition {
  index: string;
  name: string;
  category: string;
  status: 'LIVE' | 'IN DEVELOPMENT';
  description: string;
  liveUrl?: string;
  highlights?: readonly string[];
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
    id: 'buildquote',
    index: '01',
    title: 'BuildQuote',
    sector: 'Commercial',
    discipline: 'Architecture & Estimating Platform',
    year: '2026',
    location: 'Manila / Singapore',
    image: buildQuoteCover,
    outcome: 'Material-first BOQ estimating & job-costing web app for builders.',
    summary: 'Precision construction costing and specification architecture distilled into a calm, material-first digital system.',
    deliverables: ['Art Direction', 'Product Architecture', 'Design System', 'Interactive Web'],
  },
  {
    id: 'batchcraft',
    index: '02',
    title: 'BatchCraft',
    sector: 'Commercial',
    discipline: 'Food Production & Recipe Costing',
    year: '2026',
    location: 'Los Baños / Manila',
    image: batchCraftCover,
    outcome: 'Lot-level food production planning, meal pairing, and live margin math.',
    summary: 'Small-batch formulation and craft provenance suite uniting tactile editorial design with disciplined operational visibility.',
    deliverables: ['Brand Identity', 'Digital Flagship', 'Production Interface', 'Editorial Film'],
  },
  {
    id: 'project-bantay',
    index: '03',
    title: 'Project BANTAY',
    sector: 'Civic / LGU',
    discipline: 'Civic Telemetry & Barangay Operations',
    year: '2026',
    location: 'Batong Malake, Los Baños',
    image: bantayCover,
    outcome: 'Sentinel-grade barangay monitoring & public reporting interface.',
    summary: 'Real-time civic monitoring framework engineered for high-clarity situational awareness and decisive public action.',
    deliverables: ['Spatial UI', 'Information Design', 'Identity System', 'Field Experience'],
  },
  {
    id: 'laundrylane',
    index: '04',
    title: 'LaundryLane',
    sector: 'Commercial',
    discipline: 'Garment Care & 4-Lane Dispatch',
    year: '2025',
    location: 'Laguna / Manila',
    image: laundryLaneCover,
    outcome: 'Door-to-door pickup booking paired with a 4-lane owner dispatch board.',
    summary: 'Elevated garment stewardship reimagined through quiet linen materiality and exact scheduling cadence.',
    deliverables: ['Art Direction', 'Mobile Experience', 'Dispatch Workflow'],
  },
  {
    id: 'membercircle',
    index: '05',
    title: 'MemberCircle',
    sector: 'Commercial',
    discipline: 'Private Membership & Patronage',
    year: '2025',
    location: 'Manila / Global',
    image: memberCircleCover,
    outcome: 'Low-noise membership and subscription portal for studios & salons.',
    summary: 'Invitation-only patronage and salon platform where curation and clarity replace algorithmic feeds.',
    deliverables: ['Product Design', 'Identity', 'Member Portal'],
  },
  {
    id: 'atelierbook',
    index: '06',
    title: 'AtelierBook',
    sector: 'Commercial',
    discipline: 'Luxury Booking & VIP Clienteling',
    year: '2025',
    location: 'Manila / Global',
    image: atelierBookCover,
    outcome: 'Quiet-luxury appointment booking with printable pass & VIP dossier.',
    summary: 'Editorial appointment and clienteling web app built with strict modular baselines and dual Client / Studio Desk modes.',
    deliverables: ['Editorial System', 'Typography', 'Booking Engine'],
  },
  {
    id: 'staydirect',
    index: '07',
    title: 'StayDirect',
    sector: 'Hospitality',
    discipline: 'Commission-Free Direct Booking',
    year: '2025',
    location: 'Laguna / Palawan',
    image: stayDirectCover,
    outcome: 'Direct reservation flagship crafted for independent villas & resorts.',
    summary: 'Removing OTA marketplace noise so guests step straight from photography into an effortless direct stay.',
    deliverables: ['Booking Experience', 'Art Direction', 'Visual Identity'],
  },
  {
    id: 'resort-preview-ph',
    index: '08',
    title: 'Resort Preview PH',
    sector: 'Hospitality',
    discipline: 'Spatial Destination Showcase',
    year: '2025',
    location: 'Laguna / Philippine Islands',
    image: resortPreviewCover,
    outcome: 'Scrollytelling resort showcase built to convert direct local bookings.',
    summary: 'Cinematic destination preview spotlighting tropical architecture through restrained editorial pacing.',
    deliverables: ['Creative Direction', 'Interactive Anthology', 'Motion Choreography'],
  },
  {
    id: 'digital-citizens-charter',
    index: '09',
    title: 'Digital Citizen’s Charter',
    sector: 'Civic / LGU',
    discipline: 'Public Service Architecture (RA 11032)',
    year: '2025',
    location: 'Batong Malake, Los Baños',
    image: citizensCharterCover,
    outcome: '23 statutory barangay services turned into instant, transparent pathways.',
    summary: 'Accessible civic service directory giving government procedures the typographic dignity of a cultural institution.',
    deliverables: ['Civic UX', 'Information Architecture', 'Design Standards'],
  },
  {
    id: 'kp-quest',
    index: '10',
    title: 'KP Quest',
    sector: 'Civic / LGU',
    discipline: 'Interactive Civic RPG & Legal Learning',
    year: '2025',
    location: 'Los Baños, Laguna',
    image: kpQuestCover,
    outcome: '10-level Katarungang Pambarangay interactive learning PWA.',
    summary: 'Atmospheric interactive civic experience guiding barangay officials and residents through conciliation rules.',
    deliverables: ['Interactive Direction', 'Worldbuilding', 'Civic PWA'],
  },
];

export const GSTUDIO_SERIES_HUBS: readonly SeriesHubEdition[] = [
  {
    index: '01',
    name: 'Unfold',
    category: 'Interactive Digital Invitations',
    status: 'LIVE',
    liveUrl: 'https://unfold-gstudioph.netlify.app/',
    description:
      'Seven tactile, mobile-first wedding and event invitation suites built to be kept — featuring personalized guest URLs, RSVP, calendar export, and bespoke cultural art direction.',
    highlights: ['Casa de Piedra', 'Habí', 'Escolta Nocturne', 'The Amalfi Beach Club', 'Casa Intramuros', 'Hamog', 'Hardin'],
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
    statusTag: '10 BUILDS · OPEN HUB',
    summary:
      'Every commercial web app, hospitality flagship, and local-government civic system crafted by G. Studio — switch between visual grid and archival ledger.',
    statement:
      'Ten custom websites, web apps, and civic tools engineered without templates.',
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
