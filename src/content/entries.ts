import { ContentEntry } from './types';

/* Placeholder photographs from the existing asset library — replace freely. */
import photoDesk from '../assets/images/workstation_desktop_1795773786179.jpg';
import photoVoid from '../assets/images/exhibition_brutalist_void_1795784834508.jpg';
import photoSilhouette from '../assets/images/exhibition_avant_silhouette_1795784833797.jpg';
import photoKinetic from '../assets/images/exhibition_kinetic_glass_1795784836330.jpg';
import photoMonolith from '../assets/images/exhibition_sculpture_monolith_1795784834971.jpg';

/* ========================================================================== */
/* ARTICLES — curated writing. Replace with your own essays.                  */
/* To publish: add an entry here (or ask Arena), commit, deploy.              */
/* ========================================================================== */

export const ARTICLES: ContentEntry[] = [
  {
    id: 'taste-is-a-practice',
    kind: 'article',
    title: 'Taste Is a Practice',
    deck: 'Templates are everywhere. The distance between them is a decision, repeated daily.',
    photo: photoKinetic,
    photoAlt: 'Kinetic glass exhibition plate',
    photoCaption: 'Plate · Kinetic Glass',
    body: [
      'Every tool now begins with a template. Every framework ships with a demo, every demo with a screenshot, and every screenshot with a thousand clones behind it. The average is visible from a mile away — and the average is what most sites settle for.',
      'Taste is not a gift you are born with. It is the residue of decisions: what to keep, what to cut, what to refuse even when refusing is expensive. A studio that can explain why something is not there has more taste than one that can only explain why it is.',
      'The practice is mostly looking. Type on a milk carton. The spacing of a museum wall label. How a good streetlight pools light without blinding the person crossing the street. You are not collecting references; you are collecting judgments.',
      'In interfaces, restraint reads as confidence. Whitespace is an argument. One vermilion accent on obsidian says more than a gradient built to please everyone. Motion should arrive with intent — if an animation does not explain a relationship or reward attention, it is noise with a budget.',
      'None of this is purism. Taste that cannot ship is only mood. The practice ends in the browser, where every decision is measured in milliseconds and memory. That is why the work is public, numbered, and dated: proof of practice, not a portfolio of moods.',
    ],
  },
  {
    id: 'in-defense-of-slow-interfaces',
    kind: 'article',
    title: 'In Defense of Slow Interfaces',
    deck: 'Speed is a feature. So is the pause that makes it felt.',
    photo: photoMonolith,
    photoAlt: 'Sculpture monolith exhibition plate',
    photoCaption: 'Plate · Sculpture Monolith',
    body: [
      'The web optimized away patience. Everything instant, everything fed, everything scrolled past in a breath. And yet the moments people remember are the ones that made them slow down — a title card that takes its time, a room you enter through the right door.',
      'This studio builds entrances before content. A disc you can touch. A room that collapses into a monitor. That is not decoration; it is pacing. Pacing is how an interface tells you that what follows deserves attention.',
      'Slow is not the enemy of fast. It is the reason fast means anything. A transition that lands on an exponential ease-out feels expensive because it was given time to land. A reveal that masks its letters feels crafted because the mask does real work.',
      'There is a business case hiding inside this. Attention is the only currency a small studio mints. An interface that respects attention — that does not shout, that does not autoplay, that waits — is an interface people finish. And people who finish something remember who made it.',
      'So defend the pause. Budget the ceremony. Let the record spin. The sites that win awards are rarely the fastest ones; they are the ones that felt like someone was home.',
    ],
  },
];

/* ========================================================================== */
/* JOURNAL — dated life entries, newest first. Photos + text only;            */
/* the engine handles the styling automatically.                              */
/* ========================================================================== */

export const JOURNAL: ContentEntry[] = [
  {
    id: 'a-red-record-on-the-left-wall',
    kind: 'journal',
    title: 'A Red Record on the Left Wall',
    date: '2026-12-02',
    photo: photoSilhouette,
    photoAlt: 'Avant silhouette plate',
    photoCaption: 'Plate 02 · The entrance, from the other side',
    body: [
      'There is a vermilion record on the left wall of this site. Touch it and the room collapses into a monitor, and the exhibition begins. It is the only button that behaves like a door.',
      'I built it because portfolios ask for attention without offering an entrance. An entrance is a promise. This one is red, it spins, and it is yours to touch.',
    ],
  },
  {
    id: 'proof-of-work',
    kind: 'journal',
    title: 'Proof of Work',
    date: '2026-12-01',
    photo: photoVoid,
    photoAlt: 'Brutalist void exhibition plate',
    photoCaption: 'Plate 04 · Negative space, earned',
    body: [
      'Planning is comfortable. Shipping is not. This week the rule was simple: anything not live by Friday does not exist. It is a harsh rule and a freeing one.',
      'The void in this photograph is the right kind — negative space that earned its place by removing everything that did not.',
    ],
  },
  {
    id: 'the-desk-at-540',
    kind: 'journal',
    title: 'The Desk at 5:40 AM',
    date: '2026-11-29',
    photo: photoDesk,
    photoAlt: 'Studio workstation in first light',
    photoCaption: 'Workstation 01 · First light',
    body: [
      'Before the city wakes, the desk is just a surface and a lamp is just a lamp. At 5:40 the light arrives sideways and everything on it looks intentional. This is when the type gets set.',
      'No clients, no comments, no metrics — just the discipline of an empty page and a decision to make it beautiful anyway.',
    ],
  },
];