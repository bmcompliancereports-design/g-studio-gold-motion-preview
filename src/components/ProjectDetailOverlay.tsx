import gsap from 'gsap';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ExhibitionWork,
  GSTUDIO_SERIES_HUBS,
  ProjectSector,
  STUDIO_WEB_PROJECTS,
  UNFOLD_WEDDING_INVITATIONS,
} from '../data/exhibitionWorks';
import { EASE_EXIT, EASE_OUT, maskRise } from '../motion/editorial';

export interface FlipOriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface ProjectDetailOverlayProps {
  work: ExhibitionWork;
  originRect: FlipOriginRect;
  getLiveOriginRect: () => FlipOriginRect | null;
  isMobile: boolean;
  reducedMotion: boolean;
  onCloseComplete: () => void;
}

export const ProjectDetailOverlay: React.FC<ProjectDetailOverlayProps> = ({
  work,
  originRect,
  getLiveOriginRect,
  isMobile,
  reducedMotion,
  onCloseComplete,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const heroSlotRef = useRef<HTMLDivElement>(null);
  const flipMediaRef = useRef<HTMLDivElement>(null);
  const chromeTopRef = useRef<HTMLDivElement>(null);
  const editorialBodyRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef<boolean>(false);

  const [settled, setSettled] = useState<boolean>(reducedMotion);
  const [viewMode, setViewMode] = useState<'grid' | 'ledger'>('grid');
  const [sectorFilter, setSectorFilter] = useState<'All' | ProjectSector>('All');

  const filteredProjects =
    sectorFilter === 'All'
      ? STUDIO_WEB_PROJECTS
      : STUDIO_WEB_PROJECTS.filter((p) => p.sector === sectorFilter);

  useLayoutEffect(() => {
    const overlayEl = overlayRef.current;
    const backdropEl = backdropRef.current;
    const slotEl = heroSlotRef.current;
    const flipEl = flipMediaRef.current;
    const topEl = chromeTopRef.current;
    const bodyEl = editorialBodyRef.current;

    if (!overlayEl || !backdropEl || !slotEl || !flipEl || !topEl || !bodyEl) return;

    if (reducedMotion) {
      gsap.set(backdropEl, { opacity: 1 });
      gsap.set([topEl, bodyEl], { opacity: 1, y: 0 });
      setSettled(true);
      return;
    }

    const overlayBox = overlayEl.getBoundingClientRect();
    const targetBox = slotEl.getBoundingClientRect();

    const startLeft = originRect.left - overlayBox.left;
    const startTop = originRect.top - overlayBox.top;
    const endLeft = targetBox.left - overlayBox.left;
    const endTop = targetBox.top - overlayBox.top;

    const topLines = Array.from(topEl.querySelectorAll<HTMLElement>('span, h1, button'));
    const flipImg = flipEl.querySelector('img');

    gsap.set(backdropEl, { opacity: 0 });
    gsap.set(topEl, { opacity: 1, y: 0 });
    gsap.set(topLines, { opacity: 0 });
    gsap.set(bodyEl, { opacity: 0, y: 18 });
    gsap.set(flipEl, {
      left: startLeft,
      top: startTop,
      width: originRect.width,
      height: originRect.height,
      opacity: 1,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(flipEl, { opacity: 0 });
        setSettled(true);
      },
    });

    tl.to(backdropEl, { opacity: 1, duration: 0.7, ease: EASE_OUT }, 0).to(
      flipEl,
      {
        left: endLeft,
        top: endTop,
        width: targetBox.width,
        height: targetBox.height,
        duration: 1.05,
        ease: EASE_OUT,
      },
      0
    );
    if (flipImg) {
      tl.fromTo(
        flipImg,
        { scale: 1.06 },
        { scale: 1, duration: 1.3, ease: EASE_OUT, clearProps: 'transform' },
        0
      );
    }
    tl.add(maskRise(topLines, { duration: 0.9, stagger: 0.05 }), 0.35).to(
      bodyEl,
      { opacity: 1, y: 0, duration: 0.8, ease: EASE_OUT },
      0.48
    );

    return () => {
      tl.kill();
    };
  }, [originRect, reducedMotion]);

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    if (reducedMotion) {
      onCloseComplete();
      return;
    }

    const overlayEl = overlayRef.current;
    const backdropEl = backdropRef.current;
    const slotEl = heroSlotRef.current;
    const flipEl = flipMediaRef.current;
    const topEl = chromeTopRef.current;
    const bodyEl = editorialBodyRef.current;

    if (!overlayEl || !backdropEl || !slotEl || !flipEl || !topEl || !bodyEl) {
      onCloseComplete();
      return;
    }

    const overlayBox = overlayEl.getBoundingClientRect();
    const currentSlotBox = slotEl.getBoundingClientRect();
    const liveDest = getLiveOriginRect() ?? originRect;

    const startLeft = currentSlotBox.left - overlayBox.left;
    const startTop = currentSlotBox.top - overlayBox.top;
    const destLeft = liveDest.left - overlayBox.left;
    const destTop = liveDest.top - overlayBox.top;

    setSettled(false);
    gsap.set(flipEl, {
      left: startLeft,
      top: startTop,
      width: currentSlotBox.width,
      height: currentSlotBox.height,
      opacity: 1,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        onCloseComplete();
      },
    });

    tl.to([topEl, bodyEl], { opacity: 0, y: -10, duration: 0.3, ease: EASE_EXIT }, 0)
      .to(
        flipEl,
        {
          left: destLeft,
          top: destTop,
          width: liveDest.width,
          height: liveDest.height,
          duration: 0.82,
          ease: EASE_OUT,
        },
        0.12
      )
      .to(backdropEl, { opacity: 0, duration: 0.55, ease: EASE_OUT }, 0.28);
  }, [getLiveOriginRect, onCloseComplete, originRect, reducedMotion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [handleClose]);

  const isReserved = work.kind === 'reserved-vault';

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${work.index} ${work.title}`}
      className="absolute inset-0 z-[65] overflow-hidden"
    >
      <div ref={backdropRef} className="absolute inset-0 bg-[#050505]" />

      <div className="relative z-10 h-full w-full overflow-y-auto overflow-x-hidden">
        <div
          className={`mx-auto w-full max-w-[1360px] ${
            isMobile ? 'px-5 pt-5 pb-16' : 'px-[5.5%] pt-6 pb-24'
          }`}
        >
          <div
            ref={chromeTopRef}
            className="flex items-baseline justify-between gap-4 pb-6 md:pb-8 border-b border-[#F2EFE9]/14"
          >
            <div className="flex items-baseline gap-4 min-w-0">
              <span className="font-mono-index text-[11px] tracking-[0.14em] text-[#DB2E29] shrink-0">
                {work.index} / 10
              </span>
              <h1 className="font-display text-[clamp(1.3rem,2.6cqw,2.2rem)] font-light tracking-[-0.03em] text-[#F2EFE9] truncate">
                {work.title}
              </h1>
              {work.statusTag && !isMobile && (
                <span className="font-mono-index text-[10px] tracking-[0.14em] text-[#BDBCBA] border border-[#F2EFE9]/14 px-2 py-0.5 shrink-0">
                  {work.statusTag}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="font-mono-index text-[10.5px] tracking-[0.14em] text-[#C8C3BC] hover:text-[#DB2E29] transition-colors shrink-0 cursor-pointer"
            >
              Close [ESC]
            </button>
          </div>

          <div className="mt-6 md:mt-8 w-full">
            <div
              ref={heroSlotRef}
              className={`relative w-full overflow-hidden bg-[#0A0A0A] border border-[#F2EFE9]/14 ${
                isReserved ? 'aspect-[21/7]' : 'aspect-[21/9]'
              }`}
            >
              <img
                src={work.image}
                alt={work.title}
                className={`h-full w-full object-cover transition-opacity duration-75 ${
                  settled ? (isReserved ? 'opacity-25 grayscale' : 'opacity-85') : 'opacity-0'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/30 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                <p className="font-serif-editorial italic text-[clamp(1.25rem,2.2vw,2rem)] leading-[1.15] text-[#F2EFE9] max-w-[38ch]">
                  {work.statement}
                </p>
                {work.statusTag && (
                  <span className="font-mono-index text-[10px] tracking-[0.14em] text-[#DB2E29] shrink-0">
                    {work.statusTag}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div ref={editorialBodyRef} className="mt-10 md:mt-12">
            {work.kind === 'websites-hub' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#F2EFE9]/14">
                  <div className="flex flex-wrap items-center gap-2">
                    {(['All', 'Commercial', 'Hospitality', 'Civic / LGU'] as const).map((sec) => {
                      const active = sectorFilter === sec;
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setSectorFilter(sec)}
                          className={`font-mono-index text-[10.5px] tracking-[0.14em] uppercase px-3 py-1.5 border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#DB2E29] text-[#F2EFE9] bg-[#DB2E29]/15'
                              : 'border-[#F2EFE9]/14 text-[#BDBCBA] hover:text-[#F2EFE9]'
                          }`}
                        >
                          {sec}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      className={`font-mono-index text-[10.5px] tracking-[0.14em] uppercase px-3 py-1.5 border cursor-pointer ${
                        viewMode === 'grid'
                          ? 'border-[#F2EFE9] text-[#F2EFE9]'
                          : 'border-[#F2EFE9]/14 text-[#6E6A64] hover:text-[#F2EFE9]'
                      }`}
                    >
                      Grid
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('ledger')}
                      className={`font-mono-index text-[10.5px] tracking-[0.14em] uppercase px-3 py-1.5 border cursor-pointer ${
                        viewMode === 'ledger'
                          ? 'border-[#F2EFE9] text-[#F2EFE9]'
                          : 'border-[#F2EFE9]/14 text-[#6E6A64] hover:text-[#F2EFE9]'
                      }`}
                    >
                      Ledger
                    </button>
                  </div>
                </div>

                {viewMode === 'grid' ? (
                  <div className={`mt-8 grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {filteredProjects.map((proj) => (
                      <article
                        key={proj.id}
                        className="border border-[#F2EFE9]/14 bg-[#0D0D0D] overflow-hidden flex flex-col"
                      >
                        <div className="aspect-video w-full overflow-hidden bg-[#050505]">
                          <img
                            src={proj.image}
                            alt={proj.title}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex items-center justify-between gap-2 font-mono-index text-[10px] tracking-[0.14em] text-[#BDBCBA]">
                              <span className="flex items-center gap-2 flex-wrap">
                                <span>
                                  <span className="text-[#DB2E29]">{proj.index}</span> · {proj.sector.toUpperCase()}
                                </span>
                                {proj.badge && (
                                  <span className="font-mono-index text-[9.5px] tracking-[0.12em] uppercase px-2 py-0.5 border border-[#DB2E29]/60 text-[#F2EFE9]">
                                    {proj.badge}
                                  </span>
                                )}
                              </span>
                              <span>{proj.year}</span>
                            </div>
                            <h2 className="mt-2 font-display text-[20px] font-light tracking-[-0.02em] text-[#F2EFE9]">
                              {proj.title}
                            </h2>
                            <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#DEDAD2]">
                              {proj.outcome}
                            </p>
                            {proj.liveHost && (
                              <a
                                href={`https://${proj.liveHost}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block mt-4 font-mono-index text-[10.5px] tracking-[0.14em] uppercase px-3.5 py-2 border border-[#DB2E29] text-[#F2EFE9] hover:bg-[#DB2E29] transition-colors"
                              >
                                Open Live Site ↗
                              </a>
                            )}
                          </div>
                          <div className="pt-3 border-t border-[#F2EFE9]/10 flex flex-wrap gap-2">
                            {proj.deliverables.map((tag) => (
                              <span
                                key={tag}
                                className="font-mono-index text-[9.5px] tracking-[0.12em] text-[#96918A]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 border-t border-[#F2EFE9]/14">
                    {filteredProjects.map((proj) => (
                      <div
                        key={proj.id}
                        className={`py-4 border-b border-[#F2EFE9]/14 grid gap-3 items-baseline ${
                          isMobile ? 'grid-cols-1' : 'grid-cols-12'
                        }`}
                      >
                        <span className="font-mono-index text-[11px] text-[#DB2E29] md:col-span-1">
                          {proj.index}
                        </span>
                        <span className="font-display text-[17px] text-[#F2EFE9] md:col-span-3">
                          {proj.title}
                        </span>
                        <span className="font-mono-index text-[10.5px] tracking-[0.12em] text-[#BDBCBA] uppercase md:col-span-2">
                          {proj.sector}
                        </span>
                        <span className="text-[13px] text-[#9A958D] md:col-span-5">
                          {proj.outcome}
                        </span>
                        <span className="font-mono-index text-[11px] text-[#6E6A64] md:col-span-1 md:text-right flex md:flex-col items-baseline md:items-end justify-between gap-1">
                          <span>{proj.year}</span>
                          {proj.liveHost && (
                            <a
                              href={`https://${proj.liveHost}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono-index text-[10.5px] text-[#DB2E29] hover:text-[#F2EFE9]"
                            >
                              LIVE ↗
                            </a>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {work.kind === 'series-hub' && (
              <div className="space-y-6">
                {GSTUDIO_SERIES_HUBS.map((edition) => {
                  const isLive = edition.status === 'LIVE';
                  return (
                    <React.Fragment key={edition.index}>
                    <div
                      key={edition.index}
                      className={`p-6 md:p-7 border ${
                        isLive
                          ? 'border-[#DB2E29]/60 bg-[#0D0D0D]'
                          : 'border-[#F2EFE9]/14 bg-[#070707]'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-4">
                        <div className="flex items-baseline gap-4">
                          <span className="font-mono-index text-[11px] tracking-[0.14em] text-[#DB2E29]">
                            SERIES {edition.index}
                          </span>
                          <h2 className="font-display text-[24px] md:text-[28px] font-light tracking-[-0.02em] text-[#F2EFE9]">
                            {edition.name}
                          </h2>
                          <span className="font-mono-index text-[10.5px] tracking-[0.12em] text-[#BDBCBA] uppercase">
                            {edition.category}
                          </span>
                        </div>
                        <span
                          className={`font-mono-index text-[10px] tracking-[0.14em] px-2.5 py-1 border ${
                            isLive
                              ? 'border-[#DB2E29] text-[#DB2E29]'
                              : 'border-[#F2EFE9]/14 text-[#6E6A64]'
                          }`}
                        >
                          {edition.status}
                        </span>
                      </div>

                      <p className="mt-3 text-[14px] leading-[1.65] text-[#BDBCBA] max-w-[65ch]">
                        {edition.description}
                      </p>

                      {edition.suites && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {edition.suites.map((suite) =>
                            suite.url ? (
                              <a
                                key={suite.name}
                                href={suite.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono-index text-[10px] tracking-[0.1em] text-[#F2EFE9] border border-[#DB2E29]/60 hover:bg-[#DB2E29] px-2.5 py-1 transition-colors"
                              >
                                {suite.name} ↗
                              </a>
                            ) : (
                              <span
                                key={suite.name}
                                className="font-mono-index text-[10px] tracking-[0.1em] text-[#96918A] border border-[#F2EFE9]/14 px-2.5 py-1"
                              >
                                {suite.name}
                              </span>
                            )
                          )}
                        </div>
                      )}

                      {edition.liveUrl && (
                        <div className="mt-5">
                          <a
                            href={edition.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block font-mono-index text-[11px] tracking-[0.14em] uppercase px-4 py-2 border border-[#DB2E29] text-[#F2EFE9] hover:bg-[#DB2E29] transition-colors"
                          >
                            {edition.index === '01' ? 'Open Creative Hub ↗' : `Open ${edition.name} Hub ↗`}
                          </a>
                        </div>
                      )}
                    </div>
                    {edition.index === '01' && (
                      <section className="space-y-4">
                        <div className="flex items-baseline justify-between border-b border-[#F2EFE9]/14 pb-3">
                          <h3 className="font-mono-index text-[11px] tracking-[0.16em] text-[#DB2E29] uppercase">
                            INDIVIDUAL WEDDING DIGITAL INVITATIONS · 01 TO 07
                          </h3>
                          <span className="font-mono-index text-[10px] tracking-[0.12em] text-[#96918A] uppercase">
                            {UNFOLD_WEDDING_INVITATIONS.length} SUITES
                          </span>
                        </div>
                        <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
                          {UNFOLD_WEDDING_INVITATIONS.map((invite) => (
                            <article
                              key={invite.number}
                              className="flex flex-col justify-between p-5 border border-[#F2EFE9]/14 bg-[#090909] hover:border-[#DB2E29]/60 transition-colors"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono-index text-[11px] tracking-[0.14em] text-[#DB2E29]">
                                    {invite.number}
                                  </span>
                                  <span className="font-mono-index text-[9.5px] tracking-[0.12em] text-[#F2EFE9] border border-[#F2EFE9]/20 px-2 py-0.5 uppercase">
                                    {invite.gesture}
                                  </span>
                                </div>
                                <h4 className="mt-3 font-display text-[20px] font-light tracking-[-0.02em] text-[#F2EFE9]">
                                  {invite.title}
                                </h4>
                                <p className="mt-1 font-mono-index text-[10px] tracking-[0.12em] text-[#96918A] uppercase">
                                  {invite.world}
                                </p>
                                <p className="mt-2.5 text-[13px] leading-[1.55] text-[#BDBCBA]">
                                  {invite.summary}
                                </p>
                              </div>
                              <div className="mt-4 pt-3 border-t border-[#F2EFE9]/10">
                                <a
                                  href={`https://${invite.liveHost}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-block font-mono-index text-[10.5px] tracking-[0.14em] uppercase px-3.5 py-2 border border-[#DB2E29] text-[#F2EFE9] hover:bg-[#DB2E29] transition-colors"
                                >
                                  Open Invitation ↗
                                </a>
                              </div>
                            </article>
                          ))}
                        </div>
                      </section>
                    )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}

            {isReserved && (
              <div className="border border-[#F2EFE9]/14 bg-[#0A0A0A] p-8 md:p-12">
                <p className="font-mono-index text-[11px] tracking-[0.16em] text-[#DB2E29] uppercase">
                  EXHIBIT {work.index} · ARCHIVAL VAULT
                </p>
                <h2 className="mt-3 font-display text-[26px] md:text-[34px] font-light tracking-[-0.02em] text-[#F2EFE9]">
                  {work.statement}
                </h2>
                <p className="mt-4 text-[14.5px] leading-[1.7] text-[#BDBCBA] max-w-[58ch]">
                  {work.summary}
                </p>
              </div>
            )}

            <div className="mt-10 pt-6 border-t border-[#F2EFE9]/14">
              <button
                type="button"
                onClick={handleClose}
                className="font-mono-index text-[11px] tracking-[0.14em] uppercase text-[#F2EFE9] hover:text-[#DB2E29] transition-colors cursor-pointer"
              >
                ← Return to Exhibition
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={flipMediaRef}
        aria-hidden="true"
        className={`pointer-events-none absolute z-30 overflow-hidden bg-[#0A0A0A] will-change-[left,top,width,height] ${
          settled ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <img src={work.image} alt="" className="h-full w-full object-cover" />
      </div>
    </div>
  );
};
