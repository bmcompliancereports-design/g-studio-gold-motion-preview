import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { FilmGrainOverlay } from '../FilmGrainOverlay';
import { EASE_OUT } from '../../motion/editorial';
import { ContentEntry } from '../../content/types';
import { entryNumber, formatDate, pickTemplate, readingTime } from '../../content/engine';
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

/**
 * Full-screen reading experience. The layout template is chosen automatically
 * from the entry's slug (see content/engine), so uploaded photos + text get
 * art-directed presentation without any manual styling:
 * plate · split · fullbleed · column · bands.
 */
export const ReadingOverlay: React.FC<ReadingOverlayProps> = ({
  entry,
  pool,
  onClose,
  reducedMotion,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, string>>(loadOverrides);
  const [shareState, setShareState] = useState<'idle' | 'shared' | 'saved' | 'err'>('idle');
  const photoSrc = overrides[entry.id] ?? entry.photo;
  const template = useMemo(() => pickTemplate(entry, pool), [entry, pool]);
  const num = entryNumber(entry);

  const metaLeft = entry.kind === 'article' ? 'ARTICLE' : 'JOURNAL';
  const metaRight =
    entry.kind === 'article'
      ? `${readingTime(entry.body)} READ`
      : formatDate(entry.date);

  // Every entry opens at the top
  useEffect(() => {
    if (rootRef.current) rootRef.current.scrollTop = 0;
  }, [entry.id]);

  // Entrance: backdrop fade, masked title rise, staggered body — site ease family
  useEffect(() => {
    if (reducedMotion) return;
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: EASE_OUT }, 0);
      tl.fromTo(
        gsap.utils.toArray<HTMLElement>('[data-rise]', root),
        { yPercent: 108, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.05, ease: EASE_OUT, stagger: 0.09, clearProps: 'transform' },
        0.08
      );
      tl.fromTo(
        gsap.utils.toArray<HTMLElement>('[data-fade]', root),
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, ease: EASE_OUT, stagger: 0.05, clearProps: 'transform' },
        0.4
      );
    }, root);
    return () => ctx.revert();
  }, [entry.id, reducedMotion]);

  // Escape closes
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
      /* clipboard unavailable — silently ignore */
    }
  };

  const persistOverrides = (next: Record<string, string>) => {
    setOverrides(next);
    try {
      window.localStorage.setItem(PHOTO_KEY, JSON.stringify(next));
    } catch {
      /* storage full or unavailable: override applies for this visit only */
    }
  };

  // One click opens the picker; the new photo replaces this entry's picture (stored per-device)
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

  // IG story card: photo + title + excerpt + QR, shared via the system sheet (or downloaded)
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
        /* clipboard unavailable */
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

  const titleBlock = (overPhoto = false) => (
    <div>
      <div className={`${MONO} flex flex-wrap items-baseline gap-x-4 gap-y-1`}>
        <span className="text-[#D43522]">
          {metaLeft} {num}
        </span>
        <span className={overPhoto ? 'text-white/70' : 'text-[#6E6A63]'}>{metaRight}</span>
      </div>
      <div className="mt-4 overflow-hidden pb-[0.06em]">
        <h1
          data-rise
          className={`font-display font-light leading-[0.95] tracking-[-0.04em] text-[clamp(2.4rem,7cqw,5.4rem)] ${
            overPhoto ? 'text-[#F4F0E8]' : 'text-[#F2EFE9]'
          }`}
        >
          {entry.title}
        </h1>
      </div>
      {entry.deck && (
        <p
          data-fade
          className={`mt-5 max-w-[46ch] font-serif-editorial italic text-[clamp(1.05rem,1.7cqw,1.5rem)] leading-[1.35] ${
            overPhoto ? 'text-white/85' : 'text-[#BDB8B0]'
          }`}
        >
          {entry.deck}
        </p>
      )}
    </div>
  );

  /**
   * The exhibit mounting — the photo presented like a gallery print:
   * a matte-board frame with the wall label (title · photographer · licence)
   * beneath. Local overrides (LAGAY NG LARAWAN) mount inside the same matte
   * so a swapped photo still reads as part of the show.
   */
  const exhibit = (opts?: { maxWidth?: string; tall?: boolean }) =>
    photoSrc ? (
      <div
        data-fade
        className={opts?.maxWidth ? `mx-auto w-full ${opts.maxWidth}` : 'w-full'}
      >
        <ExhibitPhoto
          src={photoSrc}
          alt={entry.photoAlt ?? entry.title}
          workTitle={entry.title}
          caption={
            overrides[entry.id]
              ? 'Sariling larawan ang nakamont · I-highlight ang “BALIKIN” sa itaas para mabalik ang orihinal.'
              : entry.photoCaption
          }
          fit={overrides[entry.id] ? 'cover' : 'fit'}
          className={opts?.tall ? 'max-w-[560px]' : ''}
        />
      </div>
    ) : null;

  const bodyBlock = (
    <div className="space-y-6 md:space-y-7">
      {entry.body.map((p, i) => (
        <p
          key={i}
          data-fade
          className={`font-display font-light text-[clamp(16px,1.25cqw,19px)] leading-[1.72] tracking-[0.002em] text-[#D8D4CC]${
            template === 'column' && i === 0
              ? ' first-letter:float-left first-letter:mr-3 first-letter:font-serif-editorial first-letter:text-[4.6em] first-letter:leading-[0.84] first-letter:text-[#D43522]'
              : ''
          }`}
        >
          {p}
        </p>
      ))}
    </div>
  );

  let layout: React.ReactNode;
  if (template === 'fullbleed') {
    layout = (
      <>
        <div className="relative h-[64vh] min-h-[420px] w-full overflow-hidden">
          {photoSrc && (
            <img
              src={photoSrc}
              alt={entry.photoAlt ?? entry.title}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-[6%] pb-12 md:px-[5.5%] md:pb-16">
            {titleBlock(true)}
          </div>
          {photoSrc && (
            <span className="absolute right-[5%] top-24 hidden font-mono text-[9px] uppercase tracking-[0.2em] text-white/60 md:block">
              {entry.photoCaption ?? ''}
            </span>
          )}
        </div>
        <div className="mx-auto w-full max-w-[68ch] px-[6%] py-16 md:py-20">{bodyBlock}</div>
      </>
    );
  } else if (template === 'split') {
    layout = (
      <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 gap-10 px-[6%] pt-12 pb-16 md:grid-cols-12 md:gap-12 md:px-[5.5%] md:pt-[9vh] md:pb-24">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-[9vh]">{exhibit({ maxWidth: 'max-w-[420px]', tall: true })}</div>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          {titleBlock()}
          <div className="mt-10">{bodyBlock}</div>
        </div>
      </div>
    );
  } else if (template === 'column') {
    layout = (
      <div className="mx-auto w-full max-w-[64ch] px-[6%] pt-12 pb-16 md:pt-[11vh] md:pb-24">
        {titleBlock()}
        {photoSrc && <div className="mt-12">{exhibit()}</div>}
        <div className="mt-10">{bodyBlock}</div>
      </div>
    );
  } else if (template === 'bands') {
    layout = (
      <>
        <div className="mx-auto w-full max-w-[1360px] px-[6%] pt-12 md:px-[5.5%] md:pt-[9vh]">
          {titleBlock()}
        </div>
        <div className="mt-12 w-full px-[6%] md:px-[5.5%]">{exhibit({ maxWidth: 'max-w-[1080px]' })}</div>
        <div className="mx-auto w-full max-w-[72ch] px-[6%] py-14 md:py-20">{bodyBlock}</div>
      </>
    );
  } else {
    // plate (default)
    layout = (
      <div className="mx-auto w-full max-w-[1360px] px-[6%] pt-12 pb-16 md:px-[5.5%] md:pt-[9vh] md:pb-24">
        {titleBlock()}
        <div className="mt-12">{exhibit({ maxWidth: 'max-w-[860px]' })}</div>
        <div className="mx-auto mt-14 max-w-[68ch]">{bodyBlock}</div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={entry.title}
      className="absolute inset-0 z-[70] overflow-y-auto overflow-x-hidden bg-[#070707] text-[#F2EFE9] [container-type:inline-size]"
    >
      {/* Sticky utility bar */}
      <div className="sticky top-0 z-20 flex items-center justify-between gap-4 bg-gradient-to-b from-[#070707] via-[#070707]/85 to-transparent px-[5%] pt-4 pb-8 md:px-[4%]">
        <span className={`${MONO} text-[#6E6A63]`}>
          G. STUDIO · {entry.kind === 'article' ? 'WRITING' : 'JOURNAL'}
        </span>
        <div className="flex items-center gap-5">
          <label className={`${MONO} cursor-pointer text-[#96918A] transition-colors duration-500 hover:text-[#F2EFE9]`}>
            {overrides[entry.id] ? 'PALITAN ✎' : 'LAGAY NG LARAWAN ✎'}
            <input type="file" accept="image/*" className="sr-only" onChange={onPhotoFile} />
          </label>
          {overrides[entry.id] && (
            <button
              type="button"
              onClick={restorePhoto}
              className={`${MONO} cursor-pointer text-[#96918A] transition-colors duration-500 hover:text-[#F2EFE9]`}
            >
              BALIKIN
            </button>
          )}
          <button
            type="button"
            onClick={shareIG}
            className={`${MONO} cursor-pointer text-[#96918A] transition-colors duration-500 hover:text-[#F2EFE9]`}
          >
            {shareState === 'shared'
              ? 'NA-SHARE ✓'
              : shareState === 'saved'
                ? 'NA-SAVE ✓ · LINK NA-COPY'
                : shareState === 'err'
                  ? 'BUMIGO · SUBUKAN MULKI'
                  : 'IG STORY ↗'}
          </button>
          <button
            type="button"
            onClick={copyLink}
            className={`${MONO} cursor-pointer text-[#96918A] transition-colors duration-500 hover:text-[#F2EFE9]`}
          >
            {copied ? 'COPIED ✓' : 'COPY LINK'}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reading view"
            className={`${MONO} cursor-pointer text-[#D43522] transition-colors duration-500 hover:text-[#F2EFE9]`}
          >
            CLOSE ✕
          </button>
        </div>
      </div>

      {layout}

      {/* Colophon */}
      <footer className="border-t border-[#F2EFE9]/10 px-[6%] py-10 md:px-[5.5%]">
        <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
          <p className={`${MONO} text-[#6E6A63]`}>
            G. STUDIO · {entry.kind === 'article' ? 'WRITTEN WORD' : 'JOURNAL'} · PLATE {num}
          </p>
          <p className={`${MONO} text-[#6E6A63]`}>INDEPENDENT VISUAL PRACTICE</p>
        </div>
      </footer>

      <FilmGrainOverlay />
    </div>
  );
};