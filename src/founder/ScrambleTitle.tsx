import gsap from 'gsap';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EASE_OUT } from '../motion/editorial';

interface ScrambleTitleProps {
  text: string;
  reducedMotion: boolean;
  className?: string;
  id?: string;
}

const ALPHA = 'ABCDEFGHIJKLMNOPRSTUVY';

/** Small seeded PRNG so the jumbled state is the same on every visit. */
function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Jumble the letters inside each word. Word lengths, spaces and punctuation stay where they are. */
function jumble(text: string) {
  const rand = mulberry(20261129);
  return text
    .split(' ')
    .map((word) => {
      const letters = [...word].filter((c) => /[A-Za-z]/.test(c));
      if (letters.length < 2) return word;
      let out = letters;
      for (let tries = 0; tries < 6; tries++) {
        out = [...letters];
        for (let i = out.length - 1; i > 0; i--) {
          const j = Math.floor(rand() * (i + 1));
          [out[i], out[j]] = [out[j], out[i]];
        }
        if (out.join('') !== letters.join('')) break;
      }
      let k = 0;
      return [...word].map((c) => (/[A-Za-z]/.test(c) ? out[k++] : c)).join('');
    })
    .join(' ');
}

/**
 * A headline that starts as jumbled letters and decodes into the real words when it scrolls into view,
 * or when it is clicked / tapped / activated with the keyboard (a second activation replays it).
 * Each letter settles on a staggered delay over about 650 ms with the site's exponential ease-out, never linear.
 * Letter boxes keep their final width, so the layout never shifts while the glyphs change.
 */
export const ScrambleTitle: React.FC<ScrambleTitleProps> = ({ text, reducedMotion, className, id }) => {
  const rootRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [decoded, setDecoded] = useState(reducedMotion);
  const decodedRef = useRef(reducedMotion);
  const scrambled = useRef(jumble(text)).current;
  const words = text.split(' ');

  const show = useCallback((mode: 'final' | 'scrambled') => {
    const src = mode === 'final' ? text : scrambled;
    charRefs.current.forEach((el, i) => {
      if (el) el.textContent = src[i] ?? '';
    });
  }, [text, scrambled]);

  // Lock every letter box to the width of its real glyph, so jumbled letters can never reflow the heading
  const lockWidths = useCallback(() => {
    const showing = decodedRef.current ? 'final' : 'scrambled';
    charRefs.current.forEach((el) => {
      if (el) el.style.width = '';
    });
    show('final');
    charRefs.current.forEach((el) => {
      if (el) el.style.width = `${el.getBoundingClientRect().width}px`;
    });
    show(showing);
  }, [show]);

  useLayoutEffect(() => {
    lockWidths();
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(() => {
      if (!tlRef.current?.isActive()) lockWidths();
    });
    ro.observe(root.parentElement ?? root);
    void document.fonts?.ready.then(() => {
      if (!tlRef.current?.isActive()) lockWidths();
    });
    return () => ro.disconnect();
  }, [lockWidths]);

  const decode = useCallback(() => {
    if (reducedMotion) return;
    tlRef.current?.kill();
    const els = charRefs.current.filter((el, i) => el && /[A-Za-z]/.test(text[i] ?? '')) as HTMLSpanElement[];
    const n = els.length;
    const tl = gsap.timeline({
      onComplete: () => {
        show('final');
        decodedRef.current = true;
        setDecoded(true);
        gsap.set(charRefs.current.filter(Boolean), { clearProps: 'transform,opacity' });
      },
    });
    els.forEach((el, i) => {
      const idx = charRefs.current.indexOf(el);
      const final = text[idx];
      const state = { t: 0 };
      // staggered left to right with a little jitter, about 650 ms from first to last settle
      const delay = (i / Math.max(1, n - 1)) * 0.36 + (((i * 7) % 5) / 5) * 0.05;
      tl.fromTo(
        state,
        { t: 0 },
        {
          t: 1,
          duration: 0.27,
          ease: EASE_OUT,
          onUpdate: () => {
            if (state.t >= 0.985) {
              el.textContent = final;
            } else if (Math.round(state.t * 40) % 2 === 0) {
              el.textContent = ALPHA[Math.floor(Math.random() * ALPHA.length)];
            }
            el.style.opacity = String(0.35 + 0.65 * state.t);
            el.style.transform = `translateY(${((1 - state.t) * 0.14).toFixed(3)}em)`;
          },
          onComplete: () => {
            el.textContent = final;
          },
        },
        delay
      );
    });
    tlRef.current = tl;
  }, [reducedMotion, show, text]);

  const activate = useCallback(() => {
    if (reducedMotion) return;
    if (tlRef.current?.isActive()) return;
    if (decodedRef.current) {
      // replay: jumble again, then decode
      decodedRef.current = false;
      setDecoded(false);
      show('scrambled');
      gsap.delayedCall(0.12, decode);
    } else {
      decode();
    }
  }, [decode, reducedMotion, show]);

  // scrolling into view decodes it once
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !decodedRef.current && !tlRef.current) {
          decode();
          io.disconnect();
        }
      },
      { threshold: 0.6 }
    );
    io.observe(root);
    return () => {
      io.disconnect();
      tlRef.current?.kill();
    };
  }, [decode, reducedMotion]);

  let cursor = 0;
  return (
    <h2 id={id} className={className}>
      <button
        type="button"
        onClick={activate}
        aria-label={text}
        className="m-0 block cursor-pointer border-0 bg-transparent p-0 text-left align-baseline [font:inherit] [letter-spacing:inherit] [color:inherit] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-current"
      >
        <span ref={rootRef} aria-hidden="true" className="block">
          {words.map((word, wi) => (
            <React.Fragment key={wi}>
              <span className="inline-block whitespace-nowrap">
                {[...word].map((ch) => {
                  const i = cursor++;
                  return (
                    <span
                      key={i}
                      ref={(el) => {
                        charRefs.current[i] = el;
                      }}
                      className="inline-block text-center will-change-transform"
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
              {wi < words.length - 1 && (() => {
                cursor++;
                return ' ';
              })()}
            </React.Fragment>
          ))}
          {/* interactive cue: a quiet ring + vermilion dot that clears once decoded */}
          <span
            aria-hidden="true"
            className={`ml-[0.28em] inline-block h-[0.22em] w-[0.22em] translate-y-[-0.04em] rounded-full border border-[#D43522] align-middle transition-opacity duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${
              decoded ? 'opacity-0' : 'scramble-cue opacity-100'
            }`}
          />
        </span>
      </button>
    </h2>
  );
};
