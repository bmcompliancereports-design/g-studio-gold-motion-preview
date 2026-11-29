/**
 * The founder story, set verbatim from the brief. Quotation marks and apostrophes are typographic
 * (curly); nothing is reworded and no dash characters are used.
 */

export const CARD_1 = {
  heading: 'JACK OF ALL TRADES.',
  sub: 'BONS · LOS BAÑOS, LAGUNA',
  body: 'Growing up, my proudest credential was being the kid nobody had to worry about. “Good at school.” Always prepared, always on track. Turns out, being the low-maintenance kid comes with a side effect: you get very good at delivering what other people expect, and strangely unsure of what you actually want. Playing it safe protected my reputation while draining my curiosity and my freedom to explore.',
} as const;

export const CARD_2 = {
  sub: 'SELF-TAUGHT CRAFT',
  lines: ['First came words.', 'Then paint.'],
  italic: 'Neither came from a classroom',
  body: [
    'Before websites, there were words and paint. I had no formal training in either. Back in college, I joined the UP Painters Club, learned by making bad drafts in public, and eventually sold a few of my own paintings.',
    'Doing both without a manual showed me how quickly those two worlds blur together. Most people treat writing and painting as separate talents. They are really the same habit using different tools: noticing what others walk past, and having the restraint to leave out everything unnecessary.',
  ],
} as const;

export const CARD_3 = {
  heading: ['Same eye.', 'New surface.'],
  sub: 'METHOD',
  lead: {
    before: 'I approach websites ',
    italic: 'the way an editor approaches a story',
    after: ' and a painter approaches a frame: deciding what matters, removing what doesn’t, and giving every element a reason to exist.',
  },
  body: 'Digital work is just the newest surface, except here the composition has to survive contact with real people. Before building for commercial clients, I tested that method in public service. Three of my web applications now operate live in Barangay Batong Malake, with one scheduled to roll out across 13 more barangays this year.',
} as const;

export const CARD_4 = {
  heading: 'ALAGAD NG PUTANGINANG ART.',
  sub: 'PRACTICE',
  rows: [
    ['Writing', 'News reporting, feature stories, essays, opinion columns, civic commentary, and analytical pieces.'],
    ['Painting', 'Self-taught painter, former UP Painters Club member, creating and selling original canvas works.'],
    ['Editorial & Visual Craft', 'Editorial direction, visual storytelling, and civic communication.'],
    ['Digital Development', 'Custom websites, interactive digital experiences, and operational web applications.'],
  ],
  closing:
    'People finish the saying with “master of none” as if range is a flaw. In practice, knowing how to write, paint, and build lets you see the whole problem at once, and solve the parts specialists leave in the cracks.',
} as const;

export const GOVERNANCE = {
  heading: 'PROVEN IN GOVERNANCE',
  sub: 'Three systems in active government use in Barangay Batong Malake, Los Baños, with one set to roll out across 13 more barangays this year.',
  platforms: [
    {
      title: '01 · Project Bantay',
      tag: 'PUBLIC LEGISLATIVE ARCHIVE',
      copy: 'Stores barangay ordinances, resolutions, session minutes, and official records in one searchable public repository. Residents pull documents online instead of making repeat trips to the hall and spending on fare. Contributed to Barangay Batong Malake ranking 1st in this year’s inaugural Legislative Awards.',
    },
    {
      title: '02 · Project Gabay',
      tag: 'DIGITAL CITIZEN’S CHARTER',
      copy: 'Publishes all 23 barangay services online with exact fees and documentary requirements upfront. Residents and visitors know what to bring and what to pay before stepping into line.',
    },
    {
      title: '03 · KP Quest',
      tag: 'PLAY-TO-LEARN BARANGAY JUSTICE APP',
      copy: 'Turns Katarungang Pambarangay procedure into interactive stages. Completing each stage unlocks practical field tools, including KP Gabay, the KP Timeline Simulator, and [INSERT 3RD UNLOCKABLE TOOL].',
    },
  ],
  record: {
    heading: 'PUBLIC RECORD',
    sub: 'Multi-awarded local government official recognized in Los Baños, Laguna, and at the national level.',
    rows: [
      ['SGLGB Recipient', 'Key contributor in bringing Barangay Batong Malake to national recognition under the Seal of Good Local Governance for Barangay.'],
      ['LTIA Track Record', 'Part of the team behind 7 Municipal wins in the Lupong Tagapamayapa Incentives Awards, advancing 4 times to Provincial, 2 times to Regional, and earning a National Nominee spot.'],
      ['2024 · Provincial Government of Laguna', 'Recognized for excellence as Lupon Secretary, sustaining Batong Malake’s unbroken winning streak since taking the post.'],
      ['2025 · DILG Special Recognition', 'Awarded Dedicated and Most Innovative Local Government Leader by the Department of the Interior and Local Government.'],
      ['2026 · ABANTE BARANGAY TOP 1', 'This year, September 10, Batong Malake topped five (5) of the audit’s most technical categories at Abante Barangay 2026, alongside two (2) special citations.'],
    ],
  },
} as const;

/** Diagram A labels */
export const DIAGRAM_A = {
  core: 'BARANGAY BATONG MALAKE · LIVE PRODUCTION CORE',
  nodes: ['01 BANTAY', '02 GABAY', '03 KP QUEST'],
  vector: '2026 MUNICIPAL EXPANSION · 13 ADDITIONAL BARANGAYS',
} as const;

/** Diagram B steps: the LTIA ascent */
export const DIAGRAM_B = [
  { count: 7, label: '7× MUNICIPAL' },
  { count: 4, label: '4× PROVINCIAL' },
  { count: 2, label: '2× REGIONAL' },
  { count: 1, label: '1× NATIONAL NOMINEE' },
] as const;

export const CLOSING = {
  sub: 'READY WHEN YOU ARE',
  lines: ['Let’s build something', 'that holds up'],
  body: 'Whether it is a portfolio, a business platform, or a system built for public use, bring the problem. We will build the work around what actually matters.',
  primary: 'Start a project',
  secondary: '← Back to works',
} as const;
