/**
 * The exhibit mounting — the reading room treats photographs like a gallery
 * wall: a print floating on a white matte board, with a museum label set
 * beneath it (title of the work, photographer, source + licence, year).
 *
 * Used wherever an entry photo appears inside the reading experience, so the
 * two Tagalog pieces and every future upload read as one curated show.
 */

interface ExhibitPhotoProps {
  src: string
  alt: string
  /** The entry title — printed on the wall label as the work's title. */
  workTitle: string
  /** photographer · source · licence · year, e.g. "Neil Moralee · Openverse / Flickr · CC BY-NC-ND 2.0 · 2015" */
  caption?: string
  /** 'fit' shows the whole print (ND licences forbid cropping); 'cover' fills the frame. */
  fit?: 'fit' | 'cover'
  /** Height cap for the print in fit mode (Tailwind class). */
  maxH?: string
  className?: string
}

const MONO = 'font-mono text-[9.5px] uppercase tracking-[0.2em]'

export function ExhibitPhoto({
  src,
  alt,
  workTitle,
  caption,
  fit = 'fit',
  maxH = 'max-h-[72vh]',
  className = '',
}: ExhibitPhotoProps) {
  return (
    <figure className={`m-0 ${fit === 'fit' ? 'mx-auto w-fit max-w-full' : 'w-full'} ${className}`}>
      {/* Matte board — the print is mounted flush inside it, no letterboxing */}
      <div className="bg-[#F2EFE9] p-[5.5%] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.85),0_8px_22px_-10px_rgba(0,0,0,0.6)]">
        {/* Printed photograph — a hairline edge where the print meets the matte */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={
            fit === 'fit'
              ? `block h-auto ${maxH} w-auto max-w-full shadow-[0_0_0_1px_rgba(0,0,0,0.25)]`
              : 'block aspect-[4/3] w-full object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.25)]'
          }
        />
      </div>

      {/* Wall label */}
      <figcaption
        className={`mt-6 flex flex-col gap-2 border-t border-[#F2EFE9]/12 pt-4 ${
          fit === 'fit' ? 'max-w-full' : ''
        }`}
      >
        <span className="font-display text-[15px] font-light leading-tight tracking-[-0.01em] text-[#F2EFE9]">
          {workTitle}
        </span>
        {caption && (
          <span className={`${MONO} leading-[1.7] text-[#8E8981]`}>{caption}</span>
        )}
        <span className={`${MONO} leading-[1.7] text-[#D43522]`}>
          G. STUDIO EXHIBIT · MOUNT NO. 01
        </span>
      </figcaption>
    </figure>
  )
}