import gsap from 'gsap';
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { EASE_OUT } from '../motion/editorial';
import {
  ASSUMPTION_FIELDS,
  Assumptions,
  Currency,
  DEFAULT_ASSUMPTIONS,
  Field,
  INPUT_FIELDS,
  Inputs,
  PHP_PER_USD,
  PRESETS,
  compute,
  convertInputs,
  money,
  payback,
  scaleField,
} from './model';

const STORE_KEY = 'g-studio-do-the-maths-v1';

interface Saved {
  currency: Currency;
  presetId: string;
  inputs: Inputs;
  assumptions: Assumptions;
}

const fresh = (): Saved => {
  const p = PRESETS.find((x) => x.id === 'booking')!;
  return {
    currency: 'USD',
    presetId: p.id,
    inputs: { ...p.usd },
    assumptions: { ...DEFAULT_ASSUMPTIONS, marginPct: p.marginPct },
  };
};

function load(): Saved {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return fresh();
    const v = JSON.parse(raw) as Saved;
    if (!v || !v.inputs || !v.assumptions) return fresh();
    return { ...fresh(), ...v, inputs: { ...fresh().inputs, ...v.inputs }, assumptions: { ...DEFAULT_ASSUMPTIONS, ...v.assumptions } };
  } catch {
    return fresh();
  }
}

/* ---------------------------------------------------------------- */
/* Smoothly rolling numbers (instant under reduced motion)           */
/* ---------------------------------------------------------------- */
function useRolling(value: number, reduced: boolean) {
  const [shown, setShown] = useState(value);
  const obj = useRef({ v: value });
  useEffect(() => {
    if (reduced || !Number.isFinite(value)) {
      obj.current.v = value;
      setShown(value);
      return;
    }
    const tw = gsap.to(obj.current, {
      v: value,
      duration: 0.7,
      ease: EASE_OUT,
      onUpdate: () => setShown(obj.current.v),
    });
    return () => {
      tw.kill();
    };
  }, [value, reduced]);
  return shown;
}

/* ---------------------------------------------------------------- */
/* One input: label, exact number field, slider, inline validation   */
/* ---------------------------------------------------------------- */
function NumberField<K extends string>({
  field,
  value,
  currency,
  noun,
  onChange,
}: {
  field: Field<K>;
  value: number;
  currency: Currency;
  noun?: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string>(String(value));
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setDraft(String(value));
    setError(null);
  }, [value]);

  const prefix = field.unit === 'money' ? (currency === 'USD' ? '$' : '₱') : '';
  const suffix =
    field.unit === 'pct' ? '%' : field.unit === 'hours' ? 'h' : field.unit === 'people' ? '' : '';
  const label = field.key === 'monthlyVolume' && noun ? `Monthly ${noun}` : field.label;

  const commit = (raw: string) => {
    const n = Number(raw.replace(/,/g, ''));
    if (raw.trim() === '' || !Number.isFinite(n)) {
      setError(`Enter a number from ${field.min} to ${field.max.toLocaleString()}.`);
      return;
    }
    if (n < field.min || n > field.max) {
      setError(`Use a value from ${field.min} to ${field.max.toLocaleString()}.`);
      return;
    }
    setError(null);
    onChange(n);
  };
  // Wide ranges use a curved scale, so small businesses get fine control at the low end
  const curved = field.max - field.min > 400;
  const span = field.max - field.min;
  const clamped = Math.min(field.max, Math.max(field.min, value));
  const toPos = (v: number) => (curved ? Math.sqrt((v - field.min) / span) * 1000 : v);
  const fromPos = (pos: number) => {
    if (!curved) return pos;
    const raw = field.min + span * Math.pow(pos / 1000, 2);
    const step = raw < 100 ? 1 : raw < 1000 ? 10 : raw < 10000 ? 50 : 500;
    return Math.min(field.max, Math.round(raw / step) * step);
  };
  const fill = curved ? toPos(clamped) / 10 : ((clamped - field.min) / span) * 100;

  return (
    <div className="border-t border-[#F2EFE9]/14 pt-3 pb-4">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={`${id}-n`} className="text-[13.5px] leading-[1.3] text-[#F2EFE9]">
          {label}
        </label>
        <div
          className={`flex items-baseline border-b ${error ? 'border-[#FF6B57]' : 'border-[#F2EFE9]/30 focus-within:border-[#F2EFE9]'} transition-colors`}
        >
          {prefix && <span className="font-mono-index text-[13px] text-[#BDB8B0]">{prefix}</span>}
          <input
            id={`${id}-n`}
            inputMode="decimal"
            aria-invalid={Boolean(error)}
            aria-describedby={`${id}-h${error ? ` ${id}-e` : ''}`}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              const n = Number(e.target.value.replace(/,/g, ''));
              if (e.target.value.trim() !== '' && Number.isFinite(n) && n >= field.min && n <= field.max) {
                setError(null);
                onChange(n);
              }
            }}
            onBlur={(e) => commit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit((e.target as HTMLInputElement).value);
            }}
            className="min-h-[44px] w-[92px] bg-transparent py-2 text-right font-mono-index text-[16px] text-[#F2EFE9] outline-none"
          />
          {suffix && <span className="pl-1 font-mono-index text-[13px] text-[#BDB8B0]">{suffix}</span>}
        </div>
      </div>
      <p id={`${id}-h`} className="mt-1 text-[12px] leading-[1.4] text-[#A8A39B]">
        {field.hint}
      </p>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={`${prefix}${value.toLocaleString()}${suffix}`}
        min={curved ? 0 : field.min}
        max={curved ? 1000 : field.max}
        step={curved ? 1 : field.step}
        value={toPos(clamped)}
        onChange={(e) => onChange(fromPos(Number(e.target.value)))}
        className="gs-range mt-1 w-full"
        style={{ ['--fill' as string]: `${fill}%` }}
      />
      {error && (
        <p id={`${id}-e`} role="alert" className="mt-1 text-[12px] text-[#FF8A7A]">
          {error}
        </p>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */

interface DoTheMathsProps {
  isMobile: boolean;
  reducedMotion: boolean;
  onLaunchProject: () => void;
}

export const DoTheMaths: React.FC<DoTheMathsProps> = ({ isMobile, reducedMotion, onLaunchProject }) => {
  const [state, setState] = useState<Saved>(() => load());
  const { currency, inputs, assumptions, presetId } = state;
  const preset = PRESETS.find((p) => p.id === presetId);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable — the calculator still works for this visit */
    }
  }, [state]);

  const r = useMemo(() => compute(inputs, assumptions), [inputs, assumptions]);

  const total = useRolling(r.totalAnnual, reducedMotion);
  const savings = useRolling(r.netSavings, reducedMotion);
  const monthlyManual = useRolling(r.monthlyManual, reducedMotion);
  const yearlyManual = useRolling(r.yearlyManual, reducedMotion);
  const yearlySoftware = useRolling(r.yearlySoftware, reducedMotion);
  const missed = useRolling(r.yearlyMissedProfit, reducedMotion);
  const threeYear = useRolling(r.threeYearNet, reducedMotion);
  const paybackShown = useRolling(r.paybackMonths ?? 0, reducedMotion);

  const setInput = (k: keyof Inputs, v: number) =>
    setState((s) => ({ ...s, presetId: 'custom', inputs: { ...s.inputs, [k]: v } }));
  const setAssumption = (k: keyof Assumptions, v: number) =>
    setState((s) => ({ ...s, assumptions: { ...s.assumptions, [k]: v } }));
  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id)!;
    setState((s) => ({
      ...s,
      presetId: id,
      inputs: convertInputs(p.usd, 'USD', s.currency),
      assumptions: { ...s.assumptions, marginPct: p.marginPct },
    }));
  };
  const switchCurrency = (c: Currency) =>
    setState((s) => ({
      ...s,
      currency: c,
      inputs: convertInputs(s.inputs, s.currency, c),
      assumptions: {
        ...s.assumptions,
        runningMonthly:
          c === s.currency
            ? s.assumptions.runningMonthly
            : Math.round(s.assumptions.runningMonthly * (c === 'PHP' ? PHP_PER_USD : 1 / PHP_PER_USD)),
      },
    }));
  const reset = () => setState(fresh());

  const m = (v: number) => money(v, currency, true);
  const segs = [
    { label: 'Manual admin', value: r.yearlyManual, cls: 'bg-[#F2EFE9]' },
    { label: 'Platform fees', value: r.yearlySoftware, cls: 'bg-[#8E8981]' },
    { label: 'Missed opportunities (profit)', value: r.yearlyMissedProfit, cls: 'bg-[#D43522]' },
  ];
  const cmpMax = Math.max(inputs.buildCost, Math.max(0, r.netSavings), 1);

  const takeaway =
    r.paybackMonths === null
      ? 'At these numbers, a custom build does not pay for itself. A lighter fix — or no build at all — may be the smarter call.'
      : r.paybackMonths <= 36
        ? `At these numbers, the build pays for itself in about ${payback(r.paybackMonths)}, then keeps returning roughly ${money(r.netSavings, currency)} a year.`
        : `At these numbers, payback takes about ${payback(r.paybackMonths)} — longer than most businesses should wait. Worth rethinking the scope.`;

  const lbl = 'font-mono-index text-[11px] tracking-[0.14em] text-[#BDB8B0] uppercase';

  return (
    <section
      id="do-the-maths"
      data-fx-scene
      aria-labelledby="dtm-title"
      className="relative z-10 w-full overflow-x-clip bg-[#070707] text-[#F2EFE9]"
    >
      <div className={isMobile ? 'px-5 pt-20 pb-8' : 'px-[5.5%] pt-[16vh] pb-[10vh]'}>
        {/* ------------------------- Intro ------------------------- */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-[#F2EFE9]/14 pb-3">
          <p className={lbl}>(05) Do the maths</p>
          <p className={`${lbl} text-right`}>Illustrative decision tool</p>
        </div>
        <h2
          id="dtm-title"
          data-fx-x={isMobile ? '4,-1' : '3,-1'}
          className={`mt-4 whitespace-nowrap font-display font-light leading-[0.82] tracking-[-0.055em] ${
            isMobile ? 'text-[24cqw]' : 'text-[11.6cqw]'
          }`}
        >
          {isMobile ? (
            <>
              DO THE
              <br />
              MATHS<span className="text-[#D43522]">.</span>
            </>
          ) : (
            <>
              DO THE MATHS<span className="text-[#D43522]">.</span>
            </>
          )}
        </h2>
        <div className={`mt-8 grid gap-6 ${isMobile ? '' : 'grid-cols-12'}`}>
          <p
            className={`font-display font-light leading-[1.22] tracking-[-0.02em] ${
              isMobile ? 'text-[22px]' : 'col-span-6 col-start-1 text-[clamp(22px,2.2cqw,34px)]'
            }`}
          >
            A better website is not only about taste. It should also reduce friction, save time and{' '}
            <span className="studio-signature italic">justify its cost</span>.
          </p>
          <p className={`text-[13.5px] leading-[1.6] text-[#BDB8B0] ${isMobile ? '' : 'col-span-4 col-start-9 self-end'}`}>
            Adjust the numbers to match your business. Everything below is calculated from your inputs and the
            assumptions you can see and edit — it is a way to think through the decision, not a forecast or a
            guarantee.
          </p>
        </div>

        {/* ------------------------- Presets ------------------------- */}
        <div className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className={lbl}>Examples — sample values, not guaranteed results</p>
            <div className="flex items-center gap-1" role="group" aria-label="Currency">
              {(['USD', 'PHP'] as Currency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={currency === c}
                  onClick={() => switchCurrency(c)}
                  className={`min-h-[44px] min-w-[52px] px-3 font-mono-index text-[12px] tracking-[0.1em] transition-colors ${
                    currency === c ? 'bg-[#F2EFE9] text-[#070707]' : 'border border-[#F2EFE9]/25 text-[#F2EFE9] hover:border-[#F2EFE9]/60'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className={`mt-3 grid gap-px bg-[#F2EFE9]/14 border border-[#F2EFE9]/14 ${isMobile ? 'grid-cols-2' : 'grid-cols-6'}`}>
            {PRESETS.map((p) => {
              const on = presetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => applyPreset(p.id)}
                  className={`min-h-[64px] px-3 py-3 text-left text-[13px] leading-[1.25] transition-colors duration-500 ${
                    on ? 'bg-[#B52919] text-[#F2EFE9]' : 'bg-[#0B0B0B] text-[#F2EFE9] hover:bg-[#161616]'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
          {presetId === 'custom' && (
            <p className="mt-2 text-[12px] text-[#A8A39B]">Custom values — your own scenario.</p>
          )}
          {currency === 'PHP' && (
            <p className="mt-2 text-[12px] text-[#A8A39B]">
              Example values converted at an illustrative ₱{PHP_PER_USD} = $1, not a live rate.
            </p>
          )}
        </div>

        {/* ------------------------- Calculator ------------------------- */}
        <div className={`mt-10 grid gap-10 ${isMobile ? '' : 'grid-cols-12'}`}>
          {/* Inputs */}
          <div className={isMobile ? '' : 'col-span-6'}>
            <div className={`grid gap-x-8 ${isMobile ? '' : 'grid-cols-2'}`}>
              {INPUT_FIELDS.map((f) => (
                <NumberField
                  key={f.key}
                  field={scaleField(f, currency)}
                  value={inputs[f.key]}
                  currency={currency}
                  noun={preset?.noun}
                  onChange={(v) => setInput(f.key, v)}
                />
              ))}
            </div>

            <details className="group mt-4 border border-[#F2EFE9]/18">
              <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between px-4 text-[13.5px] text-[#F2EFE9]">
                <span>Assumptions — edit them</span>
                <span aria-hidden="true" className="font-mono-index text-[#D43522] transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="px-4 pb-4">
                <p className="pt-1 pb-2 text-[12.5px] leading-[1.55] text-[#BDB8B0]">
                  Savings only count the share of each cost a custom system can realistically remove. Missed
                  opportunities are counted as profit, not revenue. A month is 52 ÷ 12 weeks.
                </p>
                <div className={`grid gap-x-8 ${isMobile ? '' : 'grid-cols-2'}`}>
                  {ASSUMPTION_FIELDS.map((f) => (
                    <NumberField
                      key={f.key}
                      field={scaleField(f, currency)}
                      value={assumptions[f.key]}
                      currency={currency}
                      onChange={(v) => setAssumption(f.key, v)}
                    />
                  ))}
                </div>
              </div>
            </details>
            <button
              type="button"
              onClick={reset}
              className="mt-4 min-h-[44px] px-1 font-mono-index text-[11.5px] tracking-[0.12em] text-[#BDB8B0] underline decoration-[#F2EFE9]/30 underline-offset-4 hover:text-[#F2EFE9]"
            >
              RESET TO EXAMPLE
            </button>
          </div>

          {/* Results */}
          <div className={isMobile ? '' : 'col-span-5 col-start-8'}>
            <div className={isMobile ? '' : 'sticky top-6'} aria-live="polite" aria-atomic="false">
              <div className="border border-[#F2EFE9]/18 p-5 md:p-6">
                <p className={lbl}>Total annual inefficiency</p>
                <p className="mt-2 font-display font-light leading-[0.9] tracking-[-0.04em] text-[clamp(44px,5cqw,84px)] tabular-nums">
                  {m(total)}
                </p>
                <div className="mt-5 flex h-3 w-full overflow-hidden bg-[#F2EFE9]/8" aria-hidden="true">
                  {segs.map((s) => (
                    <div
                      key={s.label}
                      className={`${s.cls} h-full transition-[width] duration-700`}
                      style={{ width: `${r.totalAnnual > 0 ? (s.value / r.totalAnnual) * 100 : 0}%` }}
                    />
                  ))}
                </div>
                <dl className="mt-4 space-y-2 text-[13px]">
                  {[
                    ['Manual admin / month', m(monthlyManual), 'bg-[#F2EFE9]'],
                    ['Manual admin / year', m(yearlyManual), 'bg-[#F2EFE9]'],
                    ['Platform fees / year', m(yearlySoftware), 'bg-[#8E8981]'],
                    ['Missed opportunities / year (profit)', m(missed), 'bg-[#D43522]'],
                  ].map(([k, v, dot]) => (
                    <div key={k} className="flex items-baseline justify-between gap-4 border-t border-[#F2EFE9]/10 pt-2">
                      <dt className="flex items-center gap-2 text-[#D8D3CB]">
                        <span aria-hidden="true" className={`inline-block h-2 w-2 ${dot}`} />
                        {k}
                      </dt>
                      <dd className="font-mono-index tabular-nums text-[#F2EFE9]">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-px grid grid-cols-2 border border-t-0 border-[#F2EFE9]/18">
                <div className="border-r border-[#F2EFE9]/18 p-5">
                  <p className={lbl}>Projected net savings / yr</p>
                  <p className={`mt-2 font-display font-light leading-none tracking-[-0.03em] text-[clamp(26px,2.5cqw,40px)] tabular-nums ${r.netSavings > 0 ? 'text-[#F2EFE9]' : 'text-[#FF8A7A]'}`}>
                    {m(savings)}
                  </p>
                  <p className="mt-1 text-[11.5px] text-[#A8A39B]">after {m(r.yearlyRunning)}/yr running cost</p>
                </div>
                <div className="p-5">
                  <p className={lbl}>Rough payback</p>
                  <p className="mt-2 font-display font-light leading-none tracking-[-0.03em] text-[clamp(26px,2.5cqw,40px)] tabular-nums">
                    {r.paybackMonths === null ? 'No payback' : payback(paybackShown)}
                  </p>
                  <p className="mt-1 text-[11.5px] text-[#A8A39B]">on a {m(inputs.buildCost)} build</p>
                </div>
              </div>

              <div className="border border-t-0 border-[#F2EFE9]/18 p-5">
                <p className={lbl}>One-time build vs. a year of savings</p>
                {[
                  ['One-time build', inputs.buildCost, 'bg-[#F2EFE9]'],
                  ['Net savings, year one', Math.max(0, r.netSavings), 'bg-[#D43522]'],
                ].map(([k, v, cls]) => (
                  <div key={k as string} className="mt-3">
                    <div className="flex items-baseline justify-between text-[12.5px] text-[#D8D3CB]">
                      <span>{k}</span>
                      <span className="font-mono-index tabular-nums">{m(v as number)}</span>
                    </div>
                    <div className="mt-1 h-2 w-full bg-[#F2EFE9]/8" aria-hidden="true">
                      <div className={`${cls} h-full transition-[width] duration-700`} style={{ width: `${((v as number) / cmpMax) * 100}%` }} />
                    </div>
                  </div>
                ))}
                <div className="mt-4 flex items-baseline justify-between border-t border-[#F2EFE9]/10 pt-3 text-[13px]">
                  <span className="text-[#D8D3CB]">Net position after 3 years</span>
                  <span className={`font-mono-index tabular-nums ${r.threeYearNet >= 0 ? 'text-[#F2EFE9]' : 'text-[#FF8A7A]'}`}>
                    {m(threeYear)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ------------------------- Takeaway + CTA ------------------------- */}
        <div className={`mt-16 border-t border-[#F2EFE9]/14 pt-8 grid gap-8 ${isMobile ? '' : 'grid-cols-12 items-end'}`}>
          <p
            className={`font-display font-light leading-[1.15] tracking-[-0.025em] ${
              isMobile ? 'text-[24px]' : 'col-span-8 text-[clamp(24px,2.7cqw,42px)]'
            }`}
          >
            {takeaway}
          </p>
          <div className={isMobile ? '' : 'col-span-3 col-start-10 justify-self-end'}>
            <button
              type="button"
              onClick={onLaunchProject}
              className="group inline-flex min-h-[52px] items-center gap-4 border border-[#F2EFE9]/40 px-5 text-left transition-colors duration-500 hover:border-[#D43522] hover:bg-[#D43522]"
            >
              <span>
                <span className="block text-[15px]">Launch a Project</span>
                <span className="block font-mono-index text-[10.5px] tracking-[0.12em] text-[#F2EFE9]/80">NEXT SECTION</span>
              </span>
              <span aria-hidden="true" className="text-[18px] transition-transform duration-500 group-hover:translate-x-1">→</span>
            </button>
          </div>
        </div>
        <p className="mt-10 max-w-[70ch] text-[11.5px] leading-[1.6] text-[#8E8981]">
          Illustrative only. Figures are estimates produced from the values entered above and the stated assumptions.
          They are not financial advice, a quote, or a promise of results. Example presets are sample scenarios, not
          data from real clients.
        </p>
      </div>

      {/* iPhone: live summary stays in view while editing */}
      {isMobile && (
        <div className="sticky bottom-0 z-20 flex items-center justify-between gap-3 border-t border-[#F2EFE9]/18 bg-[#070707]/92 px-5 py-3 backdrop-blur-[6px]">
          <div>
            <p className="font-mono-index text-[10.5px] tracking-[0.12em] text-[#BDB8B0]">NET SAVINGS / YR</p>
            <p className="font-mono-index text-[15px] tabular-nums">{m(savings)}</p>
          </div>
          <div className="text-right">
            <p className="font-mono-index text-[10.5px] tracking-[0.12em] text-[#BDB8B0]">PAYBACK</p>
            <p className="font-mono-index text-[15px] tabular-nums">
              {r.paybackMonths === null ? 'No payback' : payback(paybackShown)}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
