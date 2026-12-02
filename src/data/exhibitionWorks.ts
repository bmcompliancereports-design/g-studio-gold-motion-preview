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

export interface ExhibitionWork {
  id: string;
  index: string;
  title: string;
  discipline: string;
  year: string;
  location: string;
  image: string;
  /** Intentional width in container-query % on desktop (aligned to shared left-edge anchor) */
  desktopWidthCqw: number;
  /** Intentional width in container-query % on mobile (aligned to shared left-edge anchor) */
  mobileWidthCqw: number;
  /** Larger visual prominence flag for lead commissions (01–03) */
  featuredScale?: boolean;
  summary: string;
  statement: string;
  deliverables: readonly string[];
}

export const EXHIBITION_WORKS: readonly ExhibitionWork[] = [
  {
    id: 'buildquote',
    index: '01',
    title: 'BuildQuote',
    discipline: 'Architecture & Estimating Platform',
    year: '2026',
    location: 'Manila / Singapore',
    image: buildQuoteCover,
    desktopWidthCqw: 42,
    mobileWidthCqw: 74,
    featuredScale: true,
    summary:
      'Precision construction costing and specification architecture distilled into a calm, material-first digital system for residential studios and master builders.',
    statement:
      'Translating raw architectural bill-of-quantities rigor into tactile typographic clarity and zero-friction project estimation.',
    deliverables: ['Art Direction', 'Product Architecture', 'Design System', 'Interactive Web'],
  },
  {
    id: 'batchcraft',
    index: '02',
    title: 'BatchCraft',
    discipline: 'Artisanal Production & Brand System',
    year: '2026',
    location: 'Tokyo / Manila',
    image: batchCraftCover,
    desktopWidthCqw: 45,
    mobileWidthCqw: 78,
    featuredScale: true,
    summary:
      'Small-batch formulation and craft provenance suite uniting tactile apothecary sensibilities with disciplined lot-level operational visibility.',
    statement:
      'Designed around the quiet rhythm of workshop craft, where every vessel, formula, and release carries unmistakable material weight.',
    deliverables: ['Brand Identity', 'Digital Flagship', 'Production Interface', 'Editorial Film'],
  },
  {
    id: 'project-bantay',
    index: '03',
    title: 'Project BANTAY',
    discipline: 'Civic Telemetry & Environmental Watch',
    year: '2026',
    location: 'Philippine Archipelago',
    image: bantayCover,
    desktopWidthCqw: 43,
    mobileWidthCqw: 75,
    featuredScale: true,
    summary:
      'Real-time coastal and civic monitoring framework engineered for high-clarity situational awareness across vulnerable island corridors.',
    statement:
      'Stripping away visual alarmism to build a composed, sentinel-grade interface capable of guiding decisive public action at twilight or dawn.',
    deliverables: ['Spatial UI', 'Information Design', 'Identity System', 'Field Experience'],
  },
  {
    id: 'laundrylane',
    index: '04',
    title: 'LaundryLane',
    discipline: 'Garment Care & Concierge Digital',
    year: '2025',
    location: 'Makati / Milan',
    image: laundryLaneCover,
    desktopWidthCqw: 32,
    mobileWidthCqw: 56,
    summary:
      'Elevated garment stewardship and door-to-door textile care reimagined through the restraint of a contemporary Milanese atelier.',
    statement:
      'Replacing utilitarian service tropes with quiet linen materiality, exact scheduling cadence, and effortless tactile polish.',
    deliverables: ['Art Direction', 'Mobile Experience', 'Packaging Direction'],
  },
  {
    id: 'membercircle',
    index: '05',
    title: 'MemberCircle',
    discipline: 'Private Cultural & Patronage Network',
    year: '2025',
    location: 'Hong Kong / Manila',
    image: memberCircleCover,
    desktopWidthCqw: 36,
    mobileWidthCqw: 64,
    summary:
      'Invitation-only patronage and salon platform built for independent cultural institutions, collectors, and private architectural spaces.',
    statement:
      'A hushed, low-noise membership environment where presence, curation, and conversation replace algorithmic feeds.',
    deliverables: ['Product Design', 'Identity', 'Member Portal', 'Print Invitations'],
  },
  {
    id: 'atelierbook',
    index: '06',
    title: 'AtelierBook',
    discipline: 'Editorial Archive & Monograph Publishing',
    year: '2025',
    location: 'Zurich / Manila',
    image: atelierBookCover,
    desktopWidthCqw: 29,
    mobileWidthCqw: 50,
    summary:
      'Digital monograph reader and archival catalog designed to honor the margins, paper grain, and pacing of Swiss fine-art publishing.',
    statement:
      'Treating every screen like an uncut rag-paper spread, guided by strict modular baselines and uninterrupted photographic stillness.',
    deliverables: ['Editorial System', 'Typography', 'Reading Engine'],
  },
  {
    id: 'staydirect',
    index: '07',
    title: 'StayDirect',
    discipline: 'Architectural Hospitality Booking',
    year: '2025',
    location: 'Kyoto / Palawan',
    image: stayDirectCover,
    desktopWidthCqw: 38,
    mobileWidthCqw: 67,
    summary:
      'Commission-free direct reservation flagship crafted for independent architectural villas and quiet coastal sanctuaries.',
    statement:
      'Removing marketplace noise so guests step straight from twilight architectural photography into an effortless direct stay.',
    deliverables: ['Booking Experience', 'Art Direction', 'Visual Identity'],
  },
  {
    id: 'resort-preview-ph',
    index: '08',
    title: 'Resort Preview PH',
    discipline: 'Spatial Destination Showcase',
    year: '2025',
    location: 'El Nido / Siargao',
    image: resortPreviewCover,
    desktopWidthCqw: 33,
    mobileWidthCqw: 58,
    summary:
      'Cinematic destination preview anthology spotlighting tropical modernist architecture across the Philippine islands.',
    statement:
      'Capturing limestone stillness, dusk reflections, and slow architectural arrival through restrained editorial pacing.',
    deliverables: ['Creative Direction', 'Interactive Anthology', 'Motion Choreography'],
  },
  {
    id: 'digital-citizens-charter',
    index: '09',
    title: 'Digital Citizen’s Charter',
    discipline: 'Public Service Architecture',
    year: '2025',
    location: 'Republic of the Philippines',
    image: citizensCharterCover,
    desktopWidthCqw: 30,
    mobileWidthCqw: 53,
    summary:
      'Accessible civic service directory transforming statutory government procedures into clear, transparent, human-readable pathways.',
    statement:
      'Proving that civic infrastructure deserves the same typographic dignity, precision, and clarity as a cultural institution.',
    deliverables: ['Civic UX', 'Information Architecture', 'Design Standards'],
  },
  {
    id: 'kp-quest',
    index: '10',
    title: 'KP Quest',
    discipline: 'Interactive Cultural Exploration',
    year: '2025',
    location: 'Cordillera / Luzon',
    image: kpQuestCover,
    desktopWidthCqw: 37,
    mobileWidthCqw: 66,
    summary:
      'Atmospheric interactive expedition experience guiding visitors through heritage trails, nocturnal topography, and living stories.',
    statement:
      'An unhurried nocturnal journey built on spatial pacing, stark terrain photography, and deliberate moments of discovery.',
    deliverables: ['Interactive Direction', 'Worldbuilding', 'Web Experience'],
  },
];
