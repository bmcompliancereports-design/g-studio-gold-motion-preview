import React, { useState } from 'react';
import { ARTICLES, JOURNAL } from '../../content/entries';
import { entryNumber, formatDate, readingTime } from '../../content/engine';

interface WritingSectionsProps {
  isMobile: boolean;
  onOpenReading: (id: string) => void;
}

const MONO = 'font-mono-index text-[10px] tracking-[0.16em]';

const inferLangTag = (title: string): 'TAGALOG' | 'ENGLISH' => {
  return /\b(mga|ang|ng|na|sa|kapag|hindi|naman|libre|gobyerno|mabait|bagay)\b/i.test(title)
    ? 'TAGALOG'
    : 'ENGLISH';
};

export const WritingSections: React.FC<WritingSectionsProps> = ({ isMobile, onOpenReading }) => {
  const [tab, setTab] = useState<'all' | 'essays' | 'journal'>('all');

  const showEssays = tab === 'all' || tab === 'essays';
  const showJournal = tab === 'all' || tab === 'journal';

  return (
    <section
      id="written-word"
      data-fx-scene
      aria-labelledby="ww-title"
      className="relative z-10 w-full overflow-x-clip bg-[#070707] text-[#F2EFE9]"
    >
      <div className={isMobile ? 'pl-5 pr-12 pt-20 pb-16' : 'px-[5.5%] pt-[14vh] pb-[12vh]'}>
        <div className="mx-auto w-full max-w-[1360px]">
          <p data-fx-opacity="0,1" data-fx-range="0,0.35" className={`${MONO} text-[#6E6A63]`}>
            INDEX · WRITING &amp; FIELD NOTES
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
                WORD<span className="text-[#DB2E29]">.</span>
              </>
            ) : (
              <>
                WRITTEN WORD<span className="text-[#DB2E29]">.</span>
              </>
            )}
          </h2>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <p
              data-fx-opacity="0,1"
              data-fx-y="6,0"
              data-fx-range="0.05,0.5"
              className="max-w-[52ch] font-display text-[clamp(15px,1.35cqw,18px)] font-light leading-[1.55] text-[#BDB8B0]"
            >
              Essays on craft, taste, and the distance between templates — paired with dated field notes from the studio.
            </p>

            <div role="tablist" aria-label="Filter writing" className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `ALL (${ARTICLES.length + JOURNAL.length})` },
                  { id: 'essays', label: `ESSAYS (${ARTICLES.length})` },
                  { id: 'journal', label: `FIELD NOTES (${JOURNAL.length})` },
                ] as const
              ).map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(item.id)}
                    className={`${MONO} px-3 py-1.5 border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#DB2E29] bg-[#DB2E29]/15 text-[#F2EFE9]'
                        : 'border-[#F2EFE9]/14 text-[#BDBCBA] hover:text-[#F2EFE9]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {showEssays && (
            <ul className="mt-12 border-t border-[#F2EFE9]/14 md:mt-16">
              {ARTICLES.map((a, i) => {
                const lang = inferLangTag(a.title);
                return (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => onOpenReading(a.id)}
                      className="group relative grid w-full cursor-pointer grid-cols-12 items-center gap-x-4 gap-y-2 border-b border-[#F2EFE9]/14 py-7 text-left md:py-8"
                    >
                      <span
                        className={`${MONO} col-span-2 text-[#6E6A63] transition-colors duration-500 group-hover:text-[#DB2E29] md:col-span-1`}
                      >
                        {String(i + 1).padStart(3, '0')}
                      </span>
                      <span className="col-span-10 md:col-span-6">
                        <span className="block font-display text-[clamp(20px,2.8cqw,36px)] font-light leading-[1.06] tracking-[-0.03em] text-[#F2EFE9] transition-colors duration-500 group-hover:text-[#DB2E29]">
                          {a.title}
                        </span>
                        {a.deck && (
                          <span className="mt-2 block max-w-[48ch] font-display text-[13px] font-light leading-[1.5] text-[#8E8981] md:text-[14.5px]">
                            {a.deck}
                          </span>
                        )}
                      </span>
                      <span className="hidden md:flex md:col-span-2 justify-center">
                        {a.photo && (
                          <img
                            src={a.photo}
                            alt=""
                            loading="lazy"
                            className="h-14 w-20 object-cover grayscale opacity-0 scale-95 border border-[#F2EFE9]/20 transition-all duration-500 group-hover:opacity-100 group-hover:scale-100"
                          />
                        )}
                      </span>
                      <span className="col-span-12 flex items-baseline justify-between gap-4 md:col-span-3 md:justify-end md:gap-5">
                        <span className={`${MONO} border border-[#F2EFE9]/14 px-2 py-0.5 text-[#BDBCBA]`}>
                          {lang}
                        </span>
                        <span className={`${MONO} text-[#6E6A63]`}>{readingTime(a.body)}</span>
                        <span
                          className={`${MONO} text-[#6E6A63] transition-all duration-500 group-hover:translate-x-1.5 group-hover:text-[#F2EFE9]`}
                        >
                          READ →
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {showJournal && (
            <div id="journal" className={showEssays ? 'mt-16 pt-12 border-t border-[#F2EFE9]/14' : 'mt-12'}>
              <div className="flex items-baseline justify-between gap-4 mb-8">
                <p className={`${MONO} text-[#DB2E29]`}>FIELD NOTES · PHOTO PLATES</p>
                <p className={`${MONO} text-[#6E6A63]`}>MOST RECENT FIRST</p>
              </div>
              <div className={`grid gap-8 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
                {JOURNAL.map((j) => (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => onOpenReading(j.id)}
                    aria-label={`Read journal entry: ${j.title}`}
                    className="group flex flex-col text-left border border-[#F2EFE9]/14 bg-[#0D0D0D] overflow-hidden cursor-pointer"
                  >
                    {j.photo && (
                      <span className="block overflow-hidden bg-[#050505]">
                        <img
                          src={j.photo}
                          alt={j.photoAlt ?? j.title}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover transition-transform duration-[1.2s] [transition-timing-function:var(--ease-editorial)] group-hover:scale-[1.04]"
                        />
                      </span>
                    )}
                    <span className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <span className="block">
                        <span className="flex items-center justify-between gap-2">
                          <span className={`${MONO} text-[#DB2E29]`}>{`PLATE ${entryNumber(j)}`}</span>
                          <span className={`${MONO} text-[#6E6A63]`}>{formatDate(j.date)}</span>
                        </span>
                        <span className="mt-2.5 block font-display text-[20px] font-light leading-[1.15] tracking-[-0.02em] text-[#F2EFE9] transition-colors duration-500 group-hover:text-[#DB2E29]">
                          {j.title}
                        </span>
                        <span className="mt-2 block font-display text-[13px] font-light leading-[1.55] text-[#8E8981]">
                          {j.body[0] ? `${j.body[0].slice(0, 105)}${j.body[0].length > 105 ? '…' : ''}` : ''}
                        </span>
                      </span>
                      <span className={`${MONO} pt-2 text-[#BDBCBA] group-hover:text-[#F2EFE9]`}>
                        READ FIELD NOTE →
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
