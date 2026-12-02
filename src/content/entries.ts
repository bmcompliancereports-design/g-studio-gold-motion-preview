import { ContentEntry } from './types';

/* Documentary photographs — candid 35mm social-documentary look. Replace freely. */
import photoStreetlight from '../assets/images/doc_streetlight.jpg';
import photoSlow from '../assets/images/doc_slow.jpg';
import photoQueue from '../assets/images/doc_queue.jpg';
import photoAlone from '../assets/images/doc_alone.jpg';
import photoLeftBehind from '../assets/images/exhibit_bagay.jpg';
import photoGate from '../assets/images/exhibit_mabait.jpg';
import photoRedWall from '../assets/images/doc_redwall.jpg';
import proof from '../assets/images/doc_proof.jpg';
import photoDesk from '../assets/images/doc_desk.jpg';

/* ========================================================================== */
/* ARTICLES — curated writing. Replace with your own essays.                  */
/* To publish: add an entry here (or ask Arena), commit, deploy.              */
/* ========================================================================== */

export const ARTICLES: ContentEntry[] = [
  {
    id: 'mga-bagay-na-naiwan',
    kind: 'article',
    title: 'Mga Bagay na Naiiwan Kapag Hindi Tayo Nakatingin',
    deck: "Hindi biglaan, hindi maingay. Gano'n yata talaga mawala ang karamihan ng bagay.",
    date: '2026-12-02',
    photo: photoLeftBehind,
    photoAlt: 'Old family photographs, letters and reading glasses on a wooden table in afternoon light',
    photoCaption: 'Letter to E. Hoffman, 20 Oct 1932 · CthulhuWho1 (Will Hart) · Openverse / Flickr · CC BY 2.0 · 1932',
    body: [
      'May mga lumang numero pa rin ako ng mga taong hindi ko na pwedeng tawagan. Hindi naman sila patay, hindi rin kami magkaaway. Nagkaubusan lang talaga ng dahilan para mag-usap, hanggang sa nakakahiya nang mangamusta nang hindi ka naiilang.',
      'Gano\'n yata talaga mawala ang karamihan ng bagay. Hindi biglaan, hindi maingay. Isang araw, mapapansin mo na hindi mo na kailangang magmadaling umuwi dahil maaga, kasi hindi ka na pinapagalitan. Ang nanay mo, mas madalas nang nakasalamin kahit hindi nagbabasa. Ang tatay mo, mas matagal nang nakaupo sa labas habang nagkakape sa umaga. Hindi mo alam kung kailan nagsimula. Basta isang araw, ang tahimik na pala.',
      'Masyado tayong nagtitiwala sa bukas. Kapag tinanong kang kumain ka na, tango lang sabay labas. Ipinagpapaliban natin ang mga kaibigan sa pangakong hindi natutupad, hanggang sa ang "mamaya na" ay maging "hindi na na lang." Palagi nating pinaghihintay ang taong mahal natin sa pag-aakalang hindi sila kailanman mauubusan ng pang-unawa. Ang kaso, hindi naghihintay ang oras hanggang gumaan ang buhay mo.',
      'Kaya kadalasan, malalaman mong hindi na mauulit ang isang bagay pag matagal nang tapos. Walang nagpapaalala, at wala ring nagbibilang. Isang araw, susubukan mo na lang alalahanin kung ano ang huli n\'yong pinag-usapan o pinagtawanan, at mapapaisip ka na hindi mo na ito maalala.',
      'Siguro kaya mabigat sa dibdib tingnan ang mga lumang pictures, o nakakaasar kapag hindi na pamilyar ang mga bagong kanta, kasi unti-unti mong naiintindihan: habang hindi tayo nakatingin, marami nang tahimik na umalis nang hindi mo man lang naihatid sa pinto.',
    ],
  },
  {
    id: 'mabait-naman-yan',
    kind: 'article',
    title: "Mabait Naman 'Yan",
    deck: 'Ang baba pala ng passing grade ng kabaitan dito.',
    date: '2026-12-02',
    photo: photoGate,
    photoAlt: 'A neighbor smiling behind a rusty gate in an eskinita at golden hour',
    photoCaption: 'Good Morning Vietnam · Neil Moralee · Openverse / Flickr · CC BY-NC-ND 2.0 · 2014',
    body: [
      'Tuwing may nahuhuling kriminal sa balita, halos siguradong may isang kapitbahay na haharap sa camera at magsasabing, "Nagulat nga po kami, kasi mabait naman \'yan." Tapos ang batayan niya: tahimik lang daw, at laging nakangiti pag nakakasalubong sa eskinita.',
      'Ang baba pala ng passing grade ng kabaitan dito. Basta hindi ka sinisigawan at nagpapaabot ng ulam pag may handaan, pasado na. Kaya kahit yung kamag-anak na puro sakit ng ulo ang dala, pagpasensyahan na lang daw, dahil mabait naman pag hindi lasing. Yung katrabahong walang ambag kundi tsismis at dahilan, hindi masibak, kasi mabait naman daw kasama sa kainan. Pagdating sa eleksyon, gano\'n pa rin ang kalakaran: kahit walang alam o matagal nang may bahid ang pangalan, iboboto pa rin, kasi palangiti naman at madaling kamayan.',
      'Nagkakapalitan na yata tayo ng ibig sabihin ng mabait at ng maamo. Ang pader din naman sa kwarto mo, tahimik lang at hindi ka sinasagot nang pabalang, pero hindi mo pinupuri ang ugali n\'yan. Madalas, kaya lang natin nasasabing mabait ang isang tao ay dahil hindi pa tayo ang tinatamaan ng kalokohan niya.',
      'Kung tutuusin, hindi naman talaga sila mabait. Palusot lang natin yon para hindi tayo magmukhang masama. Nakakahiya kasing pumuna sa harap ng kakilala. Mas madaling tapalan ng mabait naman \'yan kaysa panindigan ang sariling galit.',
      'Hindi ko sinasabing huwag mong patawarin ang mga taong tinawag mong mabait. Baka sa kanila, ang tahimik na ngiti ay huling natitirang pagsisikap. Ang totoo lang, ang mabait ay hindi katapusan ng paghusga — sa pinakamagandang kahon, simula pa lang ito ng pagkilala. Ang taong dapat mong pahalagahan ay hindi yung hindi ka nasaktan, kundi yung nanatili kahit nasaktan ka niya sa totoo lang. Kaya sa susunod na magkakasalubong tayo sa eskinita, huwag nating itanong kung mabait siya. Itanong natin kung totoo siya. Kasi ang mabait, pwedeng pabilog lang ang ngiti. Ang totoo, hindi umaalis nang tahimik.',
    ],
  },
  {
    id: 'taste-is-a-practice',
    kind: 'article',
    title: 'Taste Is a Practice',
    deck: 'Templates are everywhere. The distance between them is a decision, repeated daily.',
    photo: photoStreetlight,
    photoAlt: 'A streetlight pooling light on a wet Manila street at night',
    photoCaption: 'Larawan: Thomas Leuthard · CC BY',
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
    photo: photoSlow,
    photoAlt: 'An elderly couple sharing coffee on a bench at dusk',
    photoCaption: 'Larawan: Kristin Hardwick · CC0 1.0',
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
    photo: photoQueue,
    photoAlt: 'Filipinos queuing with folders outside a barangay hall in the morning',
    photoCaption: 'Larawan: J. Tewell · BY-NC 2.0',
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
      'Hangga\u2019t hindi ang pag-check ng requirements bago umalis ng bahay ang magiging kasing-natural ng pag-check ng Facebook, mananatiling bakante ang magandang sistema. At patuloy pa ring babayaran ng mamamayan ng oras, pamasahe, at pagod ang serbisyong nakasulat sa pader na libre.',
      'Sources: Republic Act No. 11032 (Ease of Doing Business and Efficient Government Service Delivery Act of 2018); Barangay Batong Malake Digital Citizen\u2019s Charter (Project GABAY).',
    ],
  },
  {
    id: 'myth-of-taking-the-high-road',
    kind: 'article',
    title: 'The Myth of Taking the High Road',
    deck: 'Silence can look like dignity — or like an empty room waiting to be filled.',
    photo: photoAlone,
    photoAlt: 'A lone figure walking away down a narrow alley at dawn',
    photoCaption: 'Larawan: J. Tewell · BY-NC 2.0',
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
    photo: photoRedWall,
    photoAlt: 'A weathered hand touching a vermilion-red painted wall',
    photoCaption: 'Larawan: tim caynes · BY-NC 2.0',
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
    photo: proof,
    photoAlt: 'Contact sheets and proof prints taped to a plaster wall in morning light',
    photoCaption: 'Larawan: Ronald L. Haeberle · PUBLIC DOMAIN',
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
    photoAlt: 'A wooden desk lit by a single lamp before sunrise',
    photoCaption: 'Larawan: windy_sydney · BY-NC 2.0',
    body: [
      'Before the city wakes, the desk is just a surface and a lamp is just a lamp. At 5:40 the light arrives sideways and everything on it looks intentional. This is when the type gets set.',
      'No clients, no comments, no metrics — just the discipline of an empty page and a decision to make it beautiful anyway.',
    ],
  },
];