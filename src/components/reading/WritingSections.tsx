import React from 'react';
import { ARTICLES, JOURNAL } from '../../content/entries';
import { entryNumber, formatDate, readingTime } from '../../content/engine';

interface WritingSectionsProps {
  isMobile: boolean;
  onOpenReading: (id: string) => void;
}

const MONO = 'font-mono-index text-[10px] tracking-[0.16em]';

/**
 * WRITTEN WORD + JOURNAL — the reading sections of the main scroll.
 * Follows the DoTheMaths section pattern (data-fx-scene driven by the
 * host's useScrollFx). Every entry opens the ReadingOverlay, which
 * auto-templates its layout; ?reading=<id> keeps entries shareable.
 */
export const WritingSections: React.FC<WritingSectionsProps> = ({ isMobile, onOpenReading }) => {
  return (
    <>
      {/* =================================================================== */}
      {/* WRITTEN WORD — curated essays                                        */}
      {/* =================================================================== */}
      <section
        id="written-word"
        data-fx-scene
        aria-labelledby="ww-title"
        className="relative z-10 w-full overflow-x-clip bg-[#070707] text-[#F2EFE9]"
      >
        <div className={isMobile ? 'pl-5 pr-12 pt-20 pb-10' : 'px-[5.5%] pt-[14vh] pb-[10vh]'}>
          <div className="mx-auto w-full max-w-[1360px]">
            <p
              data-fx-opacity="0,1"
              data-fx-range="0,0.35"
              className={`${MONO} text-[#6E6A63]`}
            >
              INDEX · WRITING
            </p>
            <h2
              id="ww-title"
              data-fx-x="1,-1"
              data-fx-range="0,0.45"
              className="mt-4 -ml-[0.035em] whitespace-nowrap font-display font-light leading-[0.85] tracking-[-0.055em] text-[#F2EFE9]"
              style={{ fontSize: isMobile ? '17cqw' : '11cqw' }}
            >
              {isMobile ? (
                <>
                  WRITTEN
                  <br />
                  WORD<span className="text-[#D43522]">.</span>
                </>
              ) : (
                <>
                  WRITTEN WORD<span className="text-[#D43522]">.</span>
                </>
              )}
            </h2>
            <p
              data-fx-opacity="0,1"
              data-fx-y="6,0"
              data-fx-range="0.05,0.5"
              className="mt-6 max-w-[52ch] font-display text-[clamp(15px,1.35cqw,18px)] font-light leading-[1.55] text-[#BDB8B0]"
            >
              Essays on craft, taste, and the distance between templates.
            </p>

            <ul className="mt-14 border-t border-[#F2EFE9]/10 md:mt-20">
              {ARTICLES.map((a, i) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => onOpenReading(a.id)}
                    data-fx-opacity="0,1"
                    data-fx-y="5,0"
                    data-fx-range={`${(0.12 + i * 0.1).toFixed(2)},${(0.55 + i * 0.1).toFixed(2)}`}
                    className="group grid w-full cursor-pointer grid-cols-12 items-baseline gap-x-4 gap-y-2 border-b border-[#F2EFE9]/10 py-7 text-left md:py-9"
                  >
                    <span
                      className={`${MONO} col-span-2 text-[#6E6A63] transition-colors duration-500 group-hover:text-[#D43522] md:col-span-1`}
                    >
                      {String(i + 1).padStart(3, '0')}
                    </span>
                    <span className="col-span-10 md:col-span-7">
                      <span className="block font-display text-[clamp(21px,3.1cqw,40px)] font-light leading-[1.04] tracking-[-0.03em] text-[#F2EFE9] transition-colors duration-500 group-hover:text-[#D43522]">
                        {a.title}
                      </span>
                      {a.deck && (
                        <span className="mt-2 block max-w-[48ch] font-display text-[13px] font-light leading-[1.5] text-[#8E8981] md:text-[14.5px]">
                          {a.deck}
                        </span>
                      )}
                    </span>
                    <span className="col-span-12 flex items-baseline justify-between gap-4 md:col-span-4 md:justify-end md:gap-6">
                      <span className={`${MONO} text-[#6E6A63]`}>{readingTime(a.body)}</span>
                      <span
                        className={`${MONO} text-[#6E6A63] transition-all duration-500 group-hover:translate-x-1.5 group-hover:text-[#F2EFE9]`}
                      >
                        READ →
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* JOURNAL — dated field notes, alternating art direction               */}
      {/* =================================================================== */}
      <section
        id="journal"
        data-fx-scene
        aria-labelledby="jr-title"
        className="relative z-10 w-full overflow-x-clip bg-[#050505] text-[#F2EFE9]"
      >
        <div className={isMobile ? 'pl-5 pr-12 pt-20 pb-14' : 'px-[5.5%] pt-[14vh] pb-[12vh]'}>
          <div className="mx-auto w-full max-w-[1360px]">
            <p data-fx-opacity="0,1" data-fx-range="0,0.35" className={`${MONO} text-[#6E6A63]`}>
              INDEX · FIELD NOTES
            </p>
            <h2
              id="jr-title"
              data-fx-x="-1,1"
              data-fx-range="0,0.45"
              className="mt-4 -ml-[0.035em] whitespace-nowrap font-display font-light leading-[0.85] tracking-[-0.055em] text-[#F2EFE9]"
              style={{ fontSize: isMobile ? '19cqw' : '11cqw' }}
            >
              JOURNAL<span className="text-[#D43522]">.</span>
            </h2>
            <p
              data-fx-opacity="0,1"
              data-fx-y="6,0"
              data-fx-range="0.05,0.5"
              className="mt-6 max-w-[52ch] font-display text-[clamp(15px,1.35cqw,18px)] font-light leading-[1.55] text-[#BDB8B0]"
            >
              Photos and words from the practice, most recent first.
            </p>

            <div className="mt-14 flex flex-col gap-16 md:mt-20 md:gap-24">
              {JOURNAL.map((j, i) => {
                const flip = i % 2 === 1;
                return (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => onOpenReading(j.id)}
                    data-fx-opacity="0,1"
                    data-fx-y="7,0"
                    data-fx-range={`${(0.05 + i * 0.08).toFixed(2)},${(0.5 + i * 0.08).toFixed(2)}`}
                    aria-label={`Read journal entry: ${j.title}`}
                    className="group grid w-full cursor-pointer grid-cols-1 items-center gap-6 text-left md:grid-cols-12 md:gap-10"
                  >
                    <span
                      className={`block overflow-hidden md:row-start-1 ${
                        flip ? 'md:col-span-7 md:col-start-6' : 'md:col-span-7 md:col-start-1'
                      }`}
                    >
                      {j.photo && (
                        <span className="block overflow-hidden">
                          <img
                            src={j.photo}
                            alt={j.photoAlt ?? j.title}
                            loading="lazy"
                            className="aspect-[4/3] w-full object-cover transition-transform duration-[1.4s] [transition-timing-function:var(--ease-editorial)] group-hover:scale-[1.035]"
                          />
                        </span>
                      )}
                      {j.photoCaption && (
                        <span className={`mt-3 block ${MONO} text-[#6E6A63]`}>
                          {j.photoCaption}
                        </span>
                      )}
                    </span>
                    <span
                      className={`flex flex-col gap-3 md:row-start-1 ${
                        flip ? 'md:col-span-4 md:col-start-1' : 'md:col-span-4 md:col-start-9'
                      }`}
                    >
                      <span className={`${MONO} text-[#D43522]`}>
                        {`PLATE ${entryNumber(j)}`}
                      </span>
                      <span className={`${MONO} text-[#6E6A63]`}>{formatDate(j.date)}</span>
                      <span className="block font-display text-[clamp(22px,2.6cqw,34px)] font-light leading-[1.05] tracking-[-0.025em] text-[#F2EFE9] transition-colors duration-500 group-hover:text-[#D43522]">
                        {j.title}
                      </span>
                      <span className="block max-w-[42ch] font-display text-[13.5px] font-light leading-[1.55] text-[#8E8981] md:text-[14.5px]">
                        {j.body[0]
                          ? `${j.body[0].slice(0, 118)}${j.body[0].length > 118 ? '…' : ''}`
                          : ''}
                      </span>
                      <span
                        className={`${MONO} text-[#6E6A63] transition-all duration-500 group-hover:text-[#F2EFE9]`}
                      >
                        READ →
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};