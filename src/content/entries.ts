import { ContentEntry } from './types';

/* Placeholder photographs from the existing asset library — replace freely. */
import photoDesk from '../assets/images/workstation_desktop_1795773786179.jpg';
import photoVoid from '../assets/images/exhibition_brutalist_void_1795784834508.jpg';
import photoSilhouette from '../assets/images/exhibition_avant_silhouette_1795784833797.jpg';
import photoKinetic from '../assets/images/exhibition_kinetic_glass_1795784836330.jpg';
import photoMonolith from '../assets/images/exhibition_sculpture_monolith_1795784834971.jpg';
import photoCharter from '../assets/images/cover_citizens_charter_1795786210060.jpg';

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
  {
    id: 'ang-mahal-ng-libre-sa-gobyerno',
    kind: 'article',
    title: 'Ang Mahal ng Libre sa Gobyerno',
    deck: 'Sa papel, libre ang serbisyo. Sa totoong buhay, ikaw ang nagbabayad ng oras mo.',
    photo: photoCharter,
    photoAlt: 'Digital Citizen\u2019s Charter project cover',
    photoCaption: 'Project GABAY · Barangay Batong Malake',
    body: [
      'Alas-singko ng umaga ka pa lang gumising para pumila sa serbisyong malinaw na nakasulat sa tarpaulin na libre.',
      'Bago pa magbukas ng opisina ng alas-otso, nakagastos ka na ng pamasahe, nagpa-photocopy ng ID sa tindahang sampung piso ang bawat pahina, at nagpaalam nang absent sa trabaho. Kung arawan ang sahod mo, bawas na agad ang kita mo para sa buong araw bago ka pa man makakuha ng numero.',
      'Pagdating mo sa bintana, maayos namang titingnan ang folder mo. Tapos sasabihin sa iyo na kulang ka ng isang dokumento.',
      'Ang problema sa maraming pila sa gobyerno, bihira nilang sabihin nang sabay-sabay ang lahat ng kulang. Sasabihin muna ang una. Babalik ka kinabukasan, tapos saka nila mapapansin ang pangalawa. Kung mamalasin ka pa, alas-nuwebe pa lang ng umaga ay cut-off na. Balik na lang ulit sa susunod na linggo.',
      'Sa papel, zero pesos ang binayaran mo sa kahera. Sa totoong buhay, nakadalawang araw ka nang absent, tatlong balik ng pamasahe, at nakabili ng meryenda sa labas habang naghihintay kung gagalaw pa ang pila.',
      'Ito ang eksaktong sakit ng ulo na sinubukang putulin ng Barangay Batong Malake sa Los Baños, Laguna sa pamamagitan ng kanilang Digital Citizen\u2019s Charter, o Project GABAY.',
      'Simple ang konsepto. Bago ka pa umalis ng bahay, pwede mo nang buksan sa cellphone ang kumpletong gabay para sa 23 serbisyo ng barangay. Nandoon ang eksaktong listahan ng requirements, kung magkano ang bayad, ilang minuto dapat matapos ang proseso, at alin ang talagang libre. Walang hulaan. Walang surpresa sa bintana.',
      'Hindi ito binili sa malaking IT contractor na may milyong badyet. Ang mismong Barangay Secretary ang bumuo nito mula sa konsepto hanggang sa mailagay online. Malaking hakbang ito sa antas ng barangay, kung saan madalas ay kupas na tarpaulin lang ang tanging pagsunod sa Republic Act No. 11032 o Ease of Doing Business Act.',
      'Sa disenyo pa lang, tinatamaan ng ganitong sistema ang ugat ng red tape at fixer culture. Pinagkakakitaan ng mga fixer ang kawalan ng impormasyon ng mamamayan at ang paniniwalang kailangan mo ng kakilala sa loob para umusad ang papel mo. Kapag nakalatag sa publiko ang eksaktong minuto at presyo ng bawat transaksyon, nawawalan ng puwang ang palakasan at dagdag-singil.',
      'Pero may mas matigas na problema: kahit nandiyan na ang sistema, kakaunti pa rin ang gumagamit nito. May mga QR code na sa pampublikong lugar, may anunsyo sa social media, at naipakilala na rin ito sa barangay assembly at pahayagang pangkomunidad.',
      'Dito makikita ang mas mabigat na realidad ng reporma sa gobyerno. Mas madaling magtayo ng maayos na sistema kaysa baguhin ang nakasanayan ng tao.',
      'Sa tagal ng panahong sanay ang Pilipino na mahirap, mabagal, at malabo ang proseso sa mga tanggapan ng gobyerno, naging awtomatiko na ang kilos natin: pumila muna, saka magtanong sa guard o sa bintana. Bihira ang naghahanap ng Citizen\u2019s Charter online dahil marami ang hindi sanay na may gobyernong nag-aayos ng impormasyon bago pa sila magreklamo.',
      'Hangga\u2019t hindi nagiging kasing-natural ng pag-check ng Facebook ang pag-check ng requirements bago umalis ng bahay, mananatiling bakante ang magandang sistema. At patuloy pa ring babayaran ng mamamayan ng oras, pamasahe, at pagod ang serbisyong nakasulat sa pader na libre.',
      'Sources: Republic Act No. 11032 (Ease of Doing Business and Efficient Government Service Delivery Act of 2018); Barangay Batong Malake Digital Citizen\u2019s Charter (Project GABAY).',
    ],
  },
  {
    id: 'myth-of-taking-the-high-road',
    kind: 'article',
    title: 'The Myth of Taking the High Road',
    deck: 'Silence can look like dignity — or like an empty room waiting to be filled.',
    photo: photoVoid,
    photoAlt: 'Brutalist void — negative space',
    photoCaption: 'Plate · The Empty Room',
    body: [
      'Whenever a conflict turns ugly, someone nearby always offers the same advice. Take the high road. Do not engage. Let your work speak for itself, and the truth will eventually come out.',
      'It is comforting advice because it turns restraint into a strategy. It promises that if you stay calm and refuse to fight back, people will notice your composure, see through the noise, and figure out who was actually at fault.',
      'In practice, that almost never happens on its own.',
      'Taking the high road relies on two quiet assumptions: that both sides stand on equal ground, and that bystanders have the time and interest to investigate what really happened. Most of the time, neither is true.',
      'In any workplace, community, or institution, leverage is uneven. Some people hold bigger platforms, closer access to decision-makers, or the authority to shape how events are officially remembered. When someone with that advantage starts pushing a narrative, silence from the other side does not read as dignity. It leaves an empty room.',
      'Empty rooms fill fast. When only one person speaks, their version of events stops sounding like an accusation and starts sounding like consensus. Bystanders rarely go looking for the missing half of a story. They absorb the earliest, loudest, and most convenient explanation available, then move on.',
      'That is how the reversal happens. The person who started the pressure casts themselves as the reasonable party simply by speaking first and setting the terms. Meanwhile, the person who chose restraint gets read in the worst possible light. Silence looks like coldness. Refusing to argue looks like guilt. Stepping back to avoid drama gets retold as being difficult or uncooperative.',
      'Restraint still has its place. Fighting every minor slight is exhausting, and petty arguments usually burn out faster when left alone. There is real discipline in ignoring battles that do not matter.',
      'The mistake is treating silence as a universal virtue regardless of who holds the power. The alternative to staying quiet is not stooping to mudslinging. It is contesting the record plainly, early, and on your own terms before someone else hardens a lie into common knowledge.',
      'Walking away can protect your peace in the moment. Just do not confuse it with protecting your reputation. Sometimes taking the high road only leaves the lower ground uncontested, and lets the wrong person write the ending with your name on it.',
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