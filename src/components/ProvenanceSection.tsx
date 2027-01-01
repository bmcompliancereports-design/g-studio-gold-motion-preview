import React from 'react';

interface ProvenanceSectionProps {
  isMobile: boolean;
}

interface ProofStat {
  value: string;
  label: string;
}

interface LedgerRow {
  year: string;
  title: string;
  context: string;
  href?: string;
}

interface LedgerGroup {
  code: string;
  heading: string;
  rows: readonly LedgerRow[];
}

const MONO = 'font-mono-index text-[10px] tracking-[0.16em]';

const PROOF_STATS: readonly ProofStat[] = [
  { value: '10', label: 'Shipped Web Apps & Civic Builds' },
  { value: '07', label: 'Unfold Interactive Suites' },
  { value: '06', label: 'Published Bilingual Essays' },
  { value: '03', label: 'Field Note Photo Plates' },
];

const LEDGER_GROUPS: readonly LedgerGroup[] = [
  {
    code: '01',
    heading: 'CIVIC & PUBLIC SERVICE',
    rows: [
      {
        year: '2024–2027',
        title: 'Barangay Secretary',
        context: 'Barangay Batong Malake, Los Baños, Laguna',
      },
      {
        year: '2026',
        title: 'Project BANTAY',
        context: 'Civic telemetry & barangay operations monitoring portal',
      },
      {
        year: '2025',
        title: 'Digital Citizen’s Charter (Project GABAY)',
        context: 'RA 11032 public service architecture covering 23 statutory services',
      },
      {
        year: '2025',
        title: 'KP Quest',
        context: '10-level Katarungang Pambarangay interactive civic learning PWA',
      },
    ],
  },
  {
    code: '02',
    heading: 'STUDIO & SHIPPED SYSTEMS',
    rows: [
      {
        year: '2026–2027',
        title: 'Founder & Creative Technologist',
        context: 'G. Studio — Independent Visual & Web App Practice, Los Baños',
      },
      {
        year: '2026',
        title: 'G. Studio Series · 01 Unfold',
        context: '7-suite tactile interactive digital invitations hub (Live)',
        href: 'https://unfold-gstudioph.netlify.app/',
      },
      {
        year: '2025–2026',
        title: 'Commercial SaaS & Operations Builds',
        context: 'BuildQuote, BatchCraft, LaundryLane, AtelierBook, MemberCircle',
      },
      {
        year: '2025',
        title: 'Hospitality Direct-Booking Concepts',
        context: 'StayDirect & Resort Preview PH for independent Laguna & island resorts',
      },
    ],
  },
  {
    code: '03',
    heading: 'WRITING & EDITORIAL',
    rows: [
      {
        year: '2025–2026',
        title: 'WRITTEN WORD. Bilingual Folio',
        context: 'Original Tagalog & English essays on craft, civic life, and slow interfaces',
      },
      {
        year: '2026',
        title: 'JOURNAL. Documentary Plates',
        context: 'Curated studio photography and field notes (Plates 001–003)',
      },
    ],
  },
  {
    code: '04',
    heading: 'CREDENTIALS & ELIGIBILITY',
    rows: [
      {
        year: 'VERIFIED',
        title: 'Career Service Professional Eligibility',
        context: 'Civil Service Commission, Republic of the Philippines',
      },
    ],
  },
];

const TICKER_ITEMS = [
  '01 UNFOLD 7-SUITE HUB LIVE',
  'PROJECT BANTAY & DIGITAL CITIZEN’S CHARTER DEPLOYED IN BATONG MALAKE',
  'CAREER SERVICE PROFESSIONAL ELIGIBLE (CSC PHILIPPINES)',
  '10 CUSTOM COMMERCIAL & CIVIC WEB APPS SHIPPED',
  'WRITTEN WORD. BILINGUAL EDITORIAL FOLIO',
];

export const ProvenanceSection: React.FC<ProvenanceSectionProps> = ({ isMobile }) => {
  return (
    <section
      id="provenance-record"
      data-fx-scene
      aria-labelledby="prov-title"
      className="relative z-10 w-full overflow-x-clip bg-[#050505] text-[#F2EFE9] border-t border-[#F2EFE9]/14"
    >
      <div className={isMobile ? 'pl-5 pr-12 pt-20 pb-14' : 'px-[5.5%] pt-[14vh] pb-[10vh]'}>
        <div className="mx-auto w-full max-w-[1360px]">
          <p data-fx-opacity="0,1" data-fx-range="0,0.35" className={`${MONO} text-[#6E6A63]`}>
            INDEX · PROVENANCE &amp; CREDENTIALS
          </p>
          <h2
            id="prov-title"
            data-fx-x="1,-1"
            data-fx-range="0,0.45"
            className="mt-4 -ml-[0.035em] font-display font-light leading-[0.88] tracking-[-0.05em] text-[#F2EFE9]"
            style={{ fontSize: isMobile ? '13cqw' : '8.5cqw' }}
          >
            PROVENANCE
            <br />
            &amp; RECORD<span className="text-[#DB2E29]">.</span>
          </h2>
          <p className="mt-6 max-w-[56ch] font-display text-[clamp(15px,1.35cqw,18px)] font-light leading-[1.55] text-[#BDB8B0]">
            No logo walls or inflated badges — just a catalog of shipped civic systems, studio editions, published writing, and verified public-service credentials.
          </p>

          {/* 1. Tabular Proof Band (Static HTML numbers, tabular-nums) */}
          <div className={`mt-12 grid border border-[#F2EFE9]/14 ${isMobile ? 'grid-cols-2' : 'grid-cols-4'}`}>
            {PROOF_STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className={`p-5 md:p-7 ${
                  idx > 0 ? 'border-t sm:border-t-0 sm:border-l border-[#F2EFE9]/14' : ''
                }`}
              >
                <p className="font-mono-index text-[clamp(2rem,4vw,3.4rem)] font-light leading-none text-[#F2EFE9]">
                  {stat.value}
                  <span className="text-[#DB2E29]">.</span>
                </p>
                <p className={`${MONO} mt-3 text-[#96918A] uppercase`}>{stat.label}</p>
              </div>
            ))}
          </div>

          {/* 2. Grouped Provenance Ledger */}
          <div className="mt-14 space-y-12 md:mt-16">
            {LEDGER_GROUPS.map((group) => (
              <div key={group.code}>
                <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#F2EFE9]/20">
                  <div className="flex items-baseline gap-3">
                    <span className={`${MONO} text-[#DB2E29]`}>{group.code}</span>
                    <h3 className={`${MONO} text-[#F2EFE9]`}>{group.heading}</h3>
                  </div>
                  <span className={`${MONO} text-[#6E6A63]`}>
                    {String(group.rows.length).padStart(2, '0')} ENTRIES
                  </span>
                </div>

                <div>
                  {group.rows.map((row) => (
                    <div
                      key={`${group.code}-${row.title}`}
                      className={`py-4 border-b border-[#F2EFE9]/10 grid gap-2 md:gap-4 items-baseline ${
                        isMobile ? 'grid-cols-1' : 'grid-cols-12'
                      }`}
                    >
                      <span className={`${MONO} text-[#6E6A63] md:col-span-2`}>{row.year}</span>
                      <span className="font-display text-[17px] md:text-[19px] font-light text-[#F2EFE9] md:col-span-4">
                        {row.title}
                      </span>
                      <span className="text-[13.5px] leading-[1.5] text-[#9A958D] md:col-span-5">
                        {row.context}
                      </span>
                      <span className="md:col-span-1 md:text-right">
                        {row.href ? (
                          <a
                            href={row.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${MONO} text-[#DB2E29] hover:text-[#F2EFE9] transition-colors`}
                          >
                            LIVE ↗
                          </a>
                        ) : (
                          <span className={`${MONO} text-[#6E6A63]`}>RECORD</span>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Bottom Impact Ticker */}
      <div className="border-t border-b border-[#F2EFE9]/14 bg-[#0A0A0A] py-3.5 overflow-hidden">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5">
          {TICKER_ITEMS.map((item, idx) => (
            <span key={item} className={`${MONO} text-[#BDBCBA] inline-flex items-center gap-3`}>
              {idx > 0 && <span className="text-[#DB2E29]">•</span>}
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
