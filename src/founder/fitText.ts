/**
 * Fit-to-width for monumental display words.
 *
 * Any element carrying `data-fit` is sized so its longest line fits between its own left edge and the
 * right edge of its offsetParent (minus that parent's own right padding and `data-fit-right` px), never exceeding `data-fit-max-cqw`
 * (a percentage of `root` width) or `data-fit-max` px. Because every letter-spacing on these words is
 * expressed in em, the width scales linearly with font-size, so one measurement at 100px is exact.
 * The font family is never touched: this only chooses a size, so headlines can never be sliced by a
 * border frame or the viewport edge, whichever font metrics the browser ends up with.
 */
export function fitWords(root: HTMLElement) {
  const rootW = root.clientWidth;
  root.querySelectorAll<HTMLElement>('[data-fit]').forEach((el) => {
    const box = el.offsetParent as HTMLElement | null;
    if (!box) return;
    const right = Number(el.dataset.fitRight ?? 16);
    const padRight = parseFloat(getComputedStyle(box).paddingRight) || 0;
    const avail = box.clientWidth - padRight - el.offsetLeft - right;
    const cap = el.dataset.fitMaxCqw
      ? (rootW * Number(el.dataset.fitMaxCqw)) / 100
      : Number(el.dataset.fitMax ?? 480);
    el.style.fontSize = '100px';
    const w = el.offsetWidth || 1;
    el.style.fontSize = `${Math.max(12, Math.min(cap, (100 * avail) / w)).toFixed(2)}px`;
  });
}
