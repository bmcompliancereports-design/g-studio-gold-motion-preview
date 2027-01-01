import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { EASE_OUT } from '../../motion/editorial';
import { ContentEntry } from '../../content/types';
import { entryNumber, formatDate, readingTime } from '../../content/engine';
import { buildShareCard, excerptOf } from './shareCard';
import { ExhibitPhoto } from './ExhibitPhoto';

const PHOTO_KEY = 'g-studio-photo-v1';
const loadOverrides = (): Record<string, string> => {
  try {
    return JSON.parse(window.localStorage.getItem(PHOTO_KEY) || '{}');
  } catch {
    return {};
  }
};

interface ReadingOverlayProps {
  entry: ContentEntry;
  pool: ContentEntry[];
  onClose: () => void;
  reducedMotion: boolean;
}

const MONO = 'font-mono-index text-[10px] tracking-[0.16em]';

export const ReadingOverlay: React.FC<ReadingOverlayProps> = ({
  entry,
  onClose,
  reducedMotion,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, string>>(loadOverrides);
  const [shareState, setShareState] = useState<'idle' | 'shared' | 'saved' | 'err'>('idle');
  const photoSrc = overrides[entry.id] ?? entry.photo;
  const num = entryNumber(entry);

  const metaLeft = entry.kind === 'article' ? 'ARTICLE' : 'FIELD NOTE';
  const metaRight =
    entry.kind === 'article' ? `${readingTime(entry.body)} READ` : formatDate(entry.date);

  useEffect(() => {
    if (rootRef.current) rootRef.current.scrollTop = 0;
  }, [entry.id]);

  useEffect(() => {
    if (reducedMotion) return;
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: EASE_OUT }, 0);
      tl.fromTo(
        gsap.utils.toArray<HTMLElement>('[data-rise]', root),
        { yPercent: 108, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.95, ease: EASE_OUT, stagger: 0.08, clearProps: 'transform' },
        0.06
      );
      tl.fromTo(
        gsap.utils.toArray<HTMLElement>('[data-fade]', root),
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: EASE_OUT, stagger: 0.04, clearProps: 'transform' },
        0.32
      );
    }, root);
    return () => ctx.revert();
  }, [entry.id, reducedMotion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard unavailable */
    }
  };

  const persistOverrides = (next: Record<string, string>) => {
    setOverrides(next);
    try {
      window.localStorage.setItem(PHOTO_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  };

  const onPhotoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1600;
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
        persistOverrides({ ...loadOverrides(), [entry.id]: c.toDataURL('image/jpeg', 0.85) });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(f);
  };

  const restorePhoto = () => {
    const next = { ...loadOverrides() };
    delete next[entry.id];
    persistOverrides(next);
  };

  const shareIG = async () => {
    const url = `${window.location.origin}${window.location.pathname}?reading=${entry.id}`;
    try {
      const blob = await buildShareCard({
        title: entry.title,
        excerpt: excerptOf(entry.body),
        photo: photoSrc,
        url,
      });
      const file = new File([blob], `${entry.id}-ig-story.jpg`, { type: 'image/jpeg' });
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        /* ignore */
      }
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: entry.title, text: entry.deck ?? entry.title });
        setShareState('shared');
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        setShareState('saved');
      }
    } catch {
      setShareState('err');
    }
    window.setTimeout(() => setShareState('idle'), 3200);
  };

  const numInt = parseInt(num, 10) || 0;
  const photoLeft = numInt % 2 === 1;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={entry.title}
      className="gs-reader-alabaster absolute inset-0 z-[70] overflow-y-auto overflow-x-hidden bg-[#F1EDE5] text-[#050505] [container-type:inline-size]"
    >
      {/* 2px Vermilion CSS scroll-driven reading progress bar */}
      <div className="sticky top-0 z-30 h-[2px] w-full bg-[#050505]/10">
        <div className="gs-scroll-progress-x h-full w-full bg-[#DB2E29]" />
      </div>

      {/* Sticky utility bar */}
      <div className="sticky top-[2px] z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[#050505]/12 bg-[#F1EDE5]/95 backdrop-blur-sm px-[5%] py-3.5 md:px-[4%]">
        <span className={`${MONO} text-[#57504A]`}>
          G. STUDIO · {entry.kind === 'article' ? 'WRITTEN WORD' : 'FIELD NOTES'}
        </span>
        <div className="flex flex-wrap items-center gap-4 md:gap-5">
          <label className={`${MONO} cursor-pointer text-[#57504A] transition-colors hover:text-[#050505]`}>
            {overrides[entry.id] ? 'PALITAN ✎' : 'LAGAY NG LARAWAN ✎'}
            <input type="file" accept="image/*" className="sr-only" onChange={onPhotoFile} />
          </label>
          {overrides[entry.id] && (
            <button
              type="button"
              onClick={restorePhoto}
              className={`${MONO} cursor-pointer text-[#57504A] transition-colors hover:text-[#050505]`}
            >
              BALIKIN
            </button>
          )}
          <button
            type="button"
            onClick={shareIG}
            className={`${MONO} cursor-pointer text-[#57504A] transition-colors hover:text-[#050505]`}
          >
            {shareState === 'shared'
              ? 'NA-SHARE ✓'
              : shareState === 'saved'
                ? 'NA-SAVE ✓ · LINK NA-COPY'
                : shareState === 'err'
                  ? 'BUMIGO · SUBUKAN MULI'
                  : 'IG STORY ↗'}
          </button>
          <button
            type="button"
            onClick={copyLink}
            className={`${MONO} cursor-pointer text-[#57504A] transition-colors hover:text-[#050505]`}
          >
            {copied ? 'COPIED ✓' : 'COPY LINK'}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reading view"
            className={`${MONO} cursor-pointer text-[#DB2E29] transition-colors hover:text-[#050505]`}
          >
            CLOSE ✕
          </button>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 gap-10 px-[6%] pt-10 pb-16 md:grid-cols-12 md:gap-x-14 md:gap-y-12 md:px-[5.5%] md:pt-[8vh] md:pb-24">
        <header
          className={
            photoLeft
              ? 'md:col-span-6 md:col-start-7 md:row-start-1'
              : 'md:col-span-6 md:col-start-1 md:row-start-1'
          }
        >
          <div className={`${MONO} flex flex-wrap items-baseline gap-x-4 gap-y-1`}>
            <span className="text-[#DB2E29]">
              {metaLeft} {num}
            </span>
            <span className="text-[#57504A]">{metaRight}</span>
          </div>
          <div className="mt-4 overflow-hidden pb-[0.06em]">
            <h1
              data-rise
              className="font-display font-light leading-[0.96] tracking-[-0.04em] text-[clamp(2.2rem,6cqw,4.6rem)] text-[#050505]"
            >
              {entry.title}
            </h1>
          </div>
          {entry.deck && (
            <p
              data-fade
              className="mt-5 max-w-[46ch] font-serif-editorial italic text-[clamp(1.1rem,1.7cqw,1.5rem)] leading-[1.35] text-[#3F3A36]"
            >
              {entry.deck}
            </p>
          )}
        </header>

        {photoSrc && (
          <div
            className={
              photoLeft
                ? 'md:col-span-5 md:col-start-1 md:row-start-1 md:row-span-2'
                : 'md:col-span-5 md:col-start-8 md:row-start-1 md:row-span-2'
            }
          >
            <div className="md:sticky md:top-[10vh] bg-[#070707] p-4 md:p-5 border border-[#050505]/15">
              <ExhibitPhoto
                src={photoSrc}
                alt={entry.photoAlt ?? entry.title}
                workTitle={entry.title}
                caption={
                  overrides[entry.id]
                    ? 'Sariling larawan ang nakamont · pindutin ang “BALIKIN” sa itaas para mabalik ang orihinal.'
                    : entry.photoCaption
                }
                fit={overrides[entry.id] ? 'cover' : 'fit'}
                maxH="max-h-[54vh]"
              />
            </div>
          </div>
        )}

        <div
          className={
            photoLeft
              ? 'md:col-span-6 md:col-start-7 md:row-start-2'
              : 'md:col-span-6 md:col-start-1 md:row-start-2'
          }
        >
          <div className="gs-essay-prose space-y-6 md:space-y-7 max-w-[65ch]">
            {entry.body.map((p, i) => (
              <p
                key={i}
                data-fade
                className={`font-serif-editorial text-[clamp(18px,1.45cqw,21px)] leading-[1.72] text-[#141210]${
                  i === 0
                    ? ' first-letter:float-left first-letter:mr-3 first-letter:font-serif-editorial first-letter:text-[4.4em] first-letter:leading-[0.82] first-letter:text-[#DB2E29]'
                    : ''
                }`}
              >
                {p}
              </p>
            ))}
          </div>
        </div>
      </div>

      <footer className="border-t border-[#050505]/12 px-[6%] py-10 md:px-[5.5%]">
        <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
          <p className={`${MONO} text-[#57504A]`}>
            G. STUDIO · {entry.kind === 'article' ? 'WRITTEN WORD' : 'FIELD NOTES'} · PLATE {num}
          </p>
          <p className={`${MONO} text-[#57504A]`}>INDEPENDENT VISUAL PRACTICE</p>
        </div>
      </footer>
    </div>
  );
};
