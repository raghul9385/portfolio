import { m, useTransform } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { useRef } from 'react';
import { about, experience, profile } from '../data.js';
import { EASE_OUT, useClock, usePinProgress, useRange } from '../hooks.js';
import { backgroundPhoto } from '../shots.js';
import { Button, SplitText } from './ui.jsx';

/** One-time entrance on first paint: fade in while rising half its own height. */
function RiseIn({ as = 'div', delay = 0, className, children, ...rest }) {
  const Component = m[as];
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y: '50%' }}
      animate={{ opacity: 1, y: '0%' }}
      transition={{ delay, duration: 0.7, ease: EASE_OUT }}
      {...rest}
    >
      {children}
    </Component>
  );
}

/** Ticks on its own so the rest of the hero doesn't re-render every second. */
function LocalTime() {
  return <span className="tabular-nums">{useClock(profile.timeZone)}</span>;
}

/**
 * Fades a scene in over `[inStart, inEnd]` and (optionally) out over
 * `[outStart, outEnd]` of the pinned scroll, rising as it comes and goes.
 * Hidden scenes stop taking clicks. Every stop stays inside 0–1: Motion
 * hands scroll-linked opacity to the browser, which rejects other offsets.
 */
function useScene(progress, [inStart, inEnd, outStart, outEnd]) {
  const fadesOut = outStart !== undefined;
  const stops = fadesOut ? [inStart, inEnd, outStart, outEnd] : [inStart, inEnd];
  const startsHidden = inStart > 0;
  const opacity = useRange(
    progress,
    stops,
    fadesOut ? [startsHidden ? 0 : 1, 1, 1, 0] : [startsHidden ? 0 : 1, 1],
  );
  const y = useRange(
    progress,
    stops,
    fadesOut ? [startsHidden ? 60 : 0, 0, 0, -60] : [startsHidden ? 60 : 0, 0],
  );
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? 'auto' : 'none'));
  return { opacity, y, pointerEvents };
}

/**
 * Pinned opener, after polpharmabiologics.com: the screen holds still for a
 * few scrolls while the story plays out over the photo —
 *   1. name and role (with a one-time entrance on load),
 *   2. a single centred statement,
 *   3. "what I do" bottom-left with the numbers on the right.
 * The photo slowly zooms and darkens the whole way through.
 */
export default function Hero() {
  const current = experience[0];
  const background = backgroundPhoto(profile.heroPhoto);

  const track = useRef(null);
  const progress = usePinProgress(track);
  const photoScale = useRange(progress, [0, 1], [1, 1.22]);
  const shade = useRange(progress, [0.1, 0.4], [0, 0.55]);

  const intro = useScene(progress, [0, 0.01, 0.06, 0.2]);
  const statement = useScene(progress, [0.22, 0.34, 0.56, 0.66]);
  const whatIDo = useScene(progress, [0.68, 0.8]);
  const statY = [0, 1, 2].map((i) => [0.72 + i * 0.05, 0.84 + i * 0.05]);
  const stat0 = useRange(progress, statY[0], [40, 0]);
  const stat1 = useRange(progress, statY[1], [40, 0]);
  const stat2 = useRange(progress, statY[2], [40, 0]);
  const statOffsets = [stat0, stat1, stat2];

  return (
    <header ref={track} id="top" data-nav="dark" className="relative h-[290vh] bg-moss text-snow">
      <div className="sticky top-0 isolate h-[100svh] overflow-hidden">
        {background && (
          <m.div style={{ scale: photoScale }} className="absolute inset-0 -z-20">
            <m.img
              {...background}
              alt=""
              aria-hidden="true"
              fetchPriority="high"
              initial={{ scale: 1.05 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.2, ease: EASE_OUT }}
              className="size-full object-cover object-[72%_center]"
            />
          </m.div>
        )}
        {/* Darkens the left and the foot of the photo so the type always reads. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(35_43_33/0.78)_0%,rgb(35_43_33/0.45)_45%,rgb(35_43_33/0.05)_75%),linear-gradient(0deg,rgb(29_35_27/0.92)_0%,rgb(29_35_27/0.35)_38%,transparent_60%)]"
        />
        {/* On phones the face sits behind the name, so the top gets its own wash. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(35_43_33/0.7)_0%,rgb(35_43_33/0.25)_40%,transparent_60%)] lg:hidden"
        />
        {/* Deepens as the scenes play, so the later text sits on a calm ground. */}
        <m.div
          aria-hidden="true"
          style={{ opacity: shade }}
          className="absolute inset-0 -z-10 bg-moss"
        />

        {/* ── scene 1: name ── */}
        <m.div
          style={intro}
          className="absolute inset-x-0 top-0 wrap flex h-full flex-col pt-[calc(132px+env(safe-area-inset-top,0px))] pb-10 md:pb-14"
        >
          <m.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-snow/85"
          >
            <span>{profile.availability || `${current.role} at ${current.org}`}</span>
            <span aria-hidden="true" className="size-1 rounded-full bg-snow/60" />
            <span>
              {profile.location} · <LocalTime /> IST
            </span>
          </m.p>

          <SplitText
            as="h1"
            onLoad
            mask
            from="110%"
            delay={0.3}
            stagger={0.15}
            duration={1}
            className="mt-6 text-[clamp(3.75rem,9vw,8.75rem)] leading-[.88] font-light italic"
          >
            <span className="block" style={{ '--i': 0 }}>
              {profile.firstName}
            </span>{' '}
            <span className="block pl-[0.55em] whitespace-nowrap" style={{ '--i': 1 }}>
              {profile.lastName}
            </span>
          </SplitText>

          <div className="mt-auto flex flex-wrap items-end justify-between gap-8">
            <div className="grid gap-6">
              <SplitText
                as="p"
                onLoad
                from="100%"
                delay={1}
                stagger={0.05}
                className="max-w-[26ch] font-serif text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.1]"
              >
                {profile.role}
              </SplitText>
              <RiseIn delay={1.2} className="flex flex-wrap items-center gap-x-6 gap-y-4">
                <Button variant="light" href="#work">
                  View my work
                </Button>
                <a
                  href="#contact"
                  className="text-base text-snow underline decoration-snow/40 underline-offset-[6px] transition-colors hover:decoration-snow"
                >
                  Get in touch
                </a>
              </RiseIn>
            </div>
            <RiseIn
              delay={1.4}
              className="hidden items-center gap-3 text-base text-snow/80 sm:flex"
            >
              Scroll
              <span className="grid size-11 place-items-center rounded-full border border-snow/35">
                <ArrowDown size={17} strokeWidth={1.5} aria-hidden="true" />
              </span>
            </RiseIn>
          </div>
        </m.div>

        {/* ── scene 2: one statement ── */}
        <m.div
          style={statement}
          className="absolute inset-0 wrap grid place-content-center justify-items-center gap-6 text-center"
        >
          <p className="text-base text-mist">{profile.dailyStack}</p>
          <p className="max-w-[18ch] font-serif text-[clamp(2.4rem,5.6vw,5.25rem)] leading-[1.02] font-light">
            {profile.headline.replace(/\.$/, '')}
            <em className="italic">.</em>
          </p>
          <p className="max-w-[40ch] text-lg text-snow/80">
            {current.role} at {current.org}, based in {profile.location}.
          </p>
        </m.div>

        {/* ── scene 3: what I do + numbers ── */}
        <m.div
          style={whatIDo}
          className="absolute inset-0 wrap grid content-end gap-10 pt-28 pb-12 md:pb-16 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-24"
        >
          <div className="grid gap-5">
            <p className="flex items-center gap-2 text-sm tracking-[.14em] text-mist uppercase">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-snow" /> What I do
            </p>
            <p className="max-w-[30ch] font-serif text-[clamp(1.6rem,3vw,2.75rem)] leading-[1.12]">
              {profile.lede}
            </p>
          </div>
          <ul className="grid self-end" aria-label="At a glance">
            {about.stats.map((stat, i) => (
              <m.li
                key={stat.label}
                style={{ y: statOffsets[i] }}
                className="grid gap-1 border-t border-dashed border-snow/30 py-4"
              >
                <span className="text-sm text-mist">{stat.label}</span>
                <span className="font-serif text-[2rem] leading-none">
                  {stat.value}
                  <span className="text-[0.6em] italic">{stat.suffix}</span>
                </span>
              </m.li>
            ))}
          </ul>
        </m.div>
      </div>
    </header>
  );
}
