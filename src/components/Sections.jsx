import {
  ArrowUpRight,
  Check,
  Database,
  Monitor,
  Palette,
  Search,
  Server,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import {
  AnimatePresence,
  m,
  useInView,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'motion/react';
import { useRef, useState } from 'react';
import { about, experience, profile, projects, skills } from '../data.js';
import { EASE_OUT, usePinProgress, useRange } from '../hooks.js';
import { tokenize } from '../lib/highlight.js';
import { scrollToY } from '../lib/smoothScroll.js';
import { photo, shot } from '../shots.js';
import AskPanel from './AskPanel.jsx';
import SkillArt from './SkillArt.jsx';
import SiteShowcase from './SiteShowcase.jsx';
import {
  Button,
  Chip,
  DrawLine,
  GrowIn,
  Parallax,
  ParallaxImage,
  Reveal,
  ScrubWords,
  SectionHead,
  SmartLink,
  SplitText,
} from './ui.jsx';

/** Instagram glyph (lucide-react no longer ships brand icons). */
function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

const instagramHandle = (url) => url.replace(/\/$/, '').split('/').pop();
const twoDigits = (n) => String(n).padStart(2, '0');

/* ───────────────────────── ABOUT ───────────────────────── */
/** The About copy laid out as a normal page section (phones and tablets). */
function AboutFlow({ portrait }) {
  return (
    <div className="grid items-start gap-12 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="w-full max-w-[460px]">
        <GrowIn className="rounded-[1.25rem] bg-cream">
          {portrait ? (
            <ParallaxImage
              src={portrait}
              alt={`${profile.firstName} ${profile.lastName}`}
              depth={8}
              scaleIn={false}
              className="relative aspect-[4/5] w-full"
              imgClassName="object-top"
            />
          ) : (
            <div className="grid aspect-[4/5] w-full place-items-center p-4 text-center text-dim">
              Add src/assets/photo.jpg
            </div>
          )}
        </GrowIn>
        {profile.instagram && (
          <a
            href={profile.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram profile"
            className="mt-4 inline-flex items-center gap-2 text-base text-clay no-underline transition-colors hover:text-moss"
          >
            <InstagramIcon />@{instagramHandle(profile.instagram)}
          </a>
        )}
      </div>

      <div className="grid gap-14">
        <div className="grid gap-6">
          {about.paragraphs.map((paragraph, i) =>
            i === 0 ? (
              <ScrubWords
                key={paragraph}
                className="font-serif text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.3] text-bark"
              >
                {paragraph}
              </ScrubWords>
            ) : (
              <SplitText
                as="p"
                key={paragraph}
                from="100%"
                duration={0.9}
                className="max-w-[60ch] text-lg leading-relaxed"
              >
                {paragraph}
              </SplitText>
            ),
          )}
        </div>
        <Principles />
      </div>
    </div>
  );
}

function Principles({ compact = false }) {
  return (
    <aside aria-label="Working principles">
      {!compact && (
        <SplitText as="h3" className="mb-2 text-2xl text-bark italic">
          How I work
        </SplitText>
      )}
      <ol>
        {about.principles.map((principle, i) => (
          <li
            key={principle}
            className={`relative grid grid-cols-[3.5rem_1fr] items-baseline gap-2 ${
              compact ? 'py-3' : 'py-4'
            }`}
          >
            <span className="text-dim tabular-nums">({twoDigits(i + 1)})</span>
            <span className={compact ? 'text-base text-clay' : 'text-lg text-clay'}>
              {principle}
            </span>
            <DrawLine delay={0.1 + i * 0.08} />
          </li>
        ))}
      </ol>
    </aside>
  );
}

/** Splits "I'm Raghul, a Software Developer…" into the greeting and the rest. */
function splitGreeting(text) {
  const cut = text.indexOf(', ');
  if (cut < 0 || cut > 30) return [null, text];
  return [text.slice(0, cut + 1), text.slice(cut + 2)];
}

/**
 * Pinned About for wide screens, after the reference's "We know" scene: the
 * greeting starts huge and shrinks into its column while the paragraph
 * appears beside it and the portrait slides in from the left; then a cream
 * panel rises and the pair swaps to "How I work".
 */
function AboutPinned({ portrait }) {
  const track = useRef(null);
  const progress = usePinProgress(track);
  const [greeting, rest] = splitGreeting(about.paragraphs[0]);

  const headScale = useRange(progress, [0, 0.24], [2.3, 1]);
  // Scene A leaves completely (0.46–0.54) before scene B arrives (0.6–0.7).
  const sceneA = useRange(progress, [0.46, 0.54], [1, 0]);
  const sceneAY = useRange(progress, [0.46, 0.54], [0, -50]);
  const textA = useRange(progress, [0.14, 0.28, 0.46, 0.54], [0, 1, 1, 0]);
  const textAY = useRange(progress, [0.14, 0.28, 0.46, 0.54], [50, 0, 0, -50]);
  const sceneB = useRange(progress, [0.6, 0.7], [0, 1]);
  const sceneBY = useRange(progress, [0.6, 0.7], [50, 0]);
  const panelY = useRange(progress, [0.46, 0.64], ['100%', '0%']);
  const photoX = useRange(progress, [0.04, 0.3], ['-120%', '0%']);
  const photoOpacity = useRange(progress, [0.04, 0.2], [0, 1]);
  const circleScale = useRange(progress, [0, 1], [0.8, 1.15]);

  const stack = 'grid [grid-template-areas:"s"] *:[grid-area:s]';

  return (
    <div ref={track} className="relative h-[300vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <m.div
          aria-hidden="true"
          style={{ scale: circleScale }}
          className="absolute top-1/2 -left-[22vw] size-[72vw] -translate-y-1/2 rounded-full bg-cream"
        />
        <m.div
          aria-hidden="true"
          style={{ y: panelY }}
          className="absolute inset-x-0 bottom-0 h-[44%] bg-cream"
        />

        <div className="relative wrap grid h-full grid-cols-[minmax(0,0.6fr)_minmax(0,0.9fr)_minmax(0,1.3fr)] items-center gap-14 pt-20">
          <m.div
            style={{ x: photoX, opacity: photoOpacity }}
            className="overflow-hidden rounded-[1.25rem] bg-cream shadow-[0_40px_80px_-40px_rgb(58_51_49/0.45)]"
          >
            {portrait && (
              <img
                src={portrait}
                alt={`${profile.firstName} ${profile.lastName}`}
                width="572"
                height="858"
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover object-top"
              />
            )}
          </m.div>

          <div className={stack}>
            <m.h3
              style={{ scale: headScale, opacity: sceneA, y: sceneAY }}
              className="origin-left self-center text-[clamp(2.75rem,3.8vw,3.75rem)] text-bark"
            >
              {greeting ?? `I'm ${profile.firstName},`}
            </m.h3>
            <m.h3
              style={{ opacity: sceneB, y: sceneBY }}
              className="self-center text-[clamp(2.75rem,3.8vw,3.75rem)] text-bark italic"
            >
              How I work
            </m.h3>
          </div>

          <div className={stack}>
            <m.p
              style={{ opacity: textA, y: textAY }}
              className="self-center font-serif text-[clamp(1.3rem,1.75vw,1.65rem)] leading-[1.32] text-bark"
            >
              {rest}
            </m.p>
            <m.div style={{ opacity: sceneB, y: sceneBY }} className="grid gap-8 self-center">
              <p className="font-serif text-[clamp(1.2rem,1.55vw,1.45rem)] leading-[1.35] text-bark">
                {about.paragraphs[1]}
              </p>
              <Principles compact />
            </m.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function About() {
  const portrait = photo();

  return (
    <section id="about" aria-labelledby="about-title" className="pt-24 pb-24 md:pt-36 lg:pb-12">
      <div className="wrap">
        <SectionHead
          index="01"
          label="About"
          id="about-title"
          title="The unglamorous middle"
          muted="is where I'm useful."
        />
      </div>
      <div className="wrap lg:hidden">
        <AboutFlow portrait={portrait} />
      </div>
      <div className="hidden lg:block">
        <AboutPinned portrait={portrait} />
      </div>
    </section>
  );
}

/* ───────────────────────── SKILLS ───────────────────────── */
const SKILL_ICONS = {
  react: Monitor,
  'react native': Smartphone,
  craft: Palette,
  '.net': Server,
  sql: Database,
};
const SKILL_SURFACES = ['bg-moss', 'bg-bark', 'bg-clay'];

/**
 * A strip under the hero where the skill areas slide past in a loop, like the
 * credentials ticker on the reference site. Pauses under the pointer.
 */
export function Ticker() {
  const run = (hidden) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0">
      {skills.map((skill) => {
        const Icon = SKILL_ICONS[skill.tag] ?? Monitor;
        return (
          <li key={skill.title} className="flex shrink-0 items-center gap-4 pr-16">
            <span className="grid size-12 shrink-0 place-items-center rounded-full border border-line-2 text-moss">
              <Icon size={20} strokeWidth={1.4} aria-hidden="true" />
            </span>
            <span className="grid gap-0.5">
              <span className="text-lg font-bold text-bark">{skill.title}</span>
              <span className="text-[15px] whitespace-nowrap text-clay">{skill.note}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );

  return (
    <section
      aria-label="What I work on"
      className="group relative overflow-hidden border-b border-dashed border-clay/40 py-8"
    >
      <div
        className="ticker-track group-hover:[animation-play-state:paused]"
        style={{ '--ticker-duration': `${skills.length * 9}s` }}
      >
        {run(false)}
        {run(true)}
      </div>
    </section>
  );
}

function SkillCard({ skill, index }) {
  const Icon = SKILL_ICONS[skill.tag] ?? Monitor;
  return (
    <Reveal
      as="article"
      y={96}
      delay={(index % 3) * 0.15}
      className={`relative flex min-h-[30rem] flex-col overflow-hidden rounded-[1.25rem] p-7 text-snow md:p-8 ${
        SKILL_SURFACES[index % SKILL_SURFACES.length]
      }`}
    >
      <m.span
        aria-hidden="true"
        initial={{ scale: 1.6, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: EASE_OUT, delay: 0.2 }}
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgb(241_241_241/0.12),transparent)]"
      />
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-16 place-items-center rounded-full border border-snow/30">
          <Icon size={26} strokeWidth={1.3} aria-hidden="true" />
        </span>
        <span className="text-base text-mist tabular-nums">({twoDigits(index + 1)})</span>
      </div>
      <div className="mt-auto grid gap-4 pt-16">
        <p className="text-sm tracking-[.14em] text-mist uppercase">{skill.tag}</p>
        <h3 className="text-[2rem]">{skill.title}</h3>
        <p className="max-w-[34ch] text-[17px] leading-snug text-snow/85">{skill.note}</p>
        <ul className="flex flex-wrap gap-2 pt-2" aria-label={`${skill.title} skills`}>
          {skill.items.map((item) => (
            <Chip key={item} dark>
              {item}
            </Chip>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}

/** Syntax colours for the snippets, tuned to sit on the dark bark editor. */
const CODE_COLOURS = {
  comment: 'text-[#9a8f88] italic',
  string: 'text-[#c9d6a6]',
  tag: 'text-[#eaa98f]',
  number: 'text-[#e6bf88]',
  keyword: 'text-[#e6bf88]',
  type: 'text-[#a6cbb9]',
  plain: '',
};

/**
 * The dark stage on the right of the skills showcase: the area's animated
 * illustration turns in on every change, inside slowly turning rings.
 * Animations pause while the stage is off screen (`playing`).
 */
function ArtStage({ skill, index, total, playing }) {
  return (
    <div
      data-playing={playing}
      className="ill relative aspect-square w-full overflow-hidden rounded-[2rem] bg-[radial-gradient(120%_90%_at_28%_12%,#4d5d48_0%,#2d372b_55%,#222a20_100%)] shadow-[0_60px_120px_-50px_rgb(35_43_33/0.85)]"
    >
      <div aria-hidden="true" className="absolute inset-[6%] rounded-full border border-snow/10" />
      <div
        aria-hidden="true"
        className="ill-spin-rev absolute inset-[12%] rounded-full border border-dashed border-snow/15"
      />
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={skill.tag}
          initial={{ opacity: 0, scale: 0.82, rotate: -10 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 1.06, rotate: 8, transition: { duration: 0.25 } }}
          transition={{ duration: 0.75, ease: EASE_OUT }}
          className="absolute inset-[5%]"
        >
          <SkillArt tag={skill.tag} title={skill.title} />
        </m.div>
      </AnimatePresence>
      <p className="absolute right-6 bottom-5 text-sm text-snow/70 tabular-nums">
        ({twoDigits(index + 1)} / {twoDigits(total)})
      </p>
    </div>
  );
}

/** Small floating editor card with the first lines of the area's snippet. */
function CodeChip({ skill }) {
  const { file, lang, code } = skill.sample;
  const lines = code.split('\n').slice(0, 4);
  return (
    <div className="absolute -top-9 -right-8 w-[min(78%,22rem)] overflow-hidden rounded-2xl bg-[#2b2624] text-snow shadow-[0_30px_60px_-28px_rgb(43_38_36/0.8)]">
      <div className="flex items-center gap-3 border-b border-white/8 px-4 py-2.5">
        <span aria-hidden="true" className="flex gap-1.5">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-2 rounded-full bg-snow/15" />
          ))}
        </span>
        <span className="font-mono text-[12px] text-snow/85">{file}</span>
        <span className="ml-auto text-[11px] text-snow/45">Illustrative</span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <m.pre
          key={file}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="overflow-hidden px-4 py-3 font-mono text-[11.5px] leading-[1.7]"
        >
          {lines.map((line, i) => (
            <code key={i} className="block whitespace-pre">
              {tokenize(line, lang).map((part, j) => (
                <span key={j} className={CODE_COLOURS[part.kind]}>
                  {part.text}
                </span>
              ))}
            </code>
          ))}
        </m.pre>
      </AnimatePresence>
    </div>
  );
}

/** Small card pinned to the stage: the five layers from UI to data, current one lit. */
function Lifecycle({ active }) {
  return (
    <div className="absolute -bottom-12 -left-12 w-[min(88%,27rem)] rounded-2xl bg-snow p-5 shadow-[0_30px_60px_-30px_rgb(58_51_49/0.45)]">
      <p className="mb-3 flex justify-between text-[12px] tracking-[.14em] text-dim uppercase">
        <span>Request lifecycle</span>
        <span>UI → data</span>
      </p>
      <ol className="grid grid-cols-5 gap-1.5">
        {skills.map((item, i) => (
          <li key={item.title} className="grid gap-2">
            <span
              className={`h-1.5 rounded-full transition-colors duration-500 ${
                i === active ? 'bg-moss' : i < active ? 'bg-moss/35' : 'bg-clay/15'
              }`}
            />
            <span
              className={`truncate text-[12px] transition-colors duration-300 ${
                i === active ? 'font-medium text-bark' : 'text-dim'
              }`}
            >
              {item.tag}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** One row of the step list: its rule fills as you scroll through that step. */
function SkillRow({ skill, index, active, progress, total, onSelect }) {
  const fill = useTransform(progress, (value) => Math.min(1, Math.max(0, value * total - index)));
  const Icon = SKILL_ICONS[skill.tag] ?? Monitor;
  const current = index === active;

  return (
    <li className="relative">
      <button
        type="button"
        onClick={onSelect}
        aria-current={current ? 'step' : undefined}
        className={`grid w-full cursor-pointer grid-cols-[2.25rem_1.5rem_1fr_auto] items-center gap-3 bg-transparent py-2.5 text-left transition-colors duration-300 ${
          current ? 'text-bark' : 'text-dim hover:text-clay'
        }`}
      >
        <span className="text-sm tabular-nums">{twoDigits(index + 1)}</span>
        <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
        <span className="text-[17px]">{skill.title}</span>
        <span className="text-sm">{skill.tag}</span>
      </button>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-clay/20">
        <m.span style={{ scaleX: fill }} className="absolute inset-0 origin-left bg-moss" />
      </span>
    </li>
  );
}

/**
 * Pinned skill showcase for wide screens (after the reference's "Key
 * pillars"): the screen holds while each skill area takes its turn. Left:
 * the area's number, title, note and tools, plus a step list whose rules
 * fill with the scroll (click a row to jump). Right: an animated
 * illustration of that layer on a dark stage, with a snippet and the request
 * lifecycle pinned to it.
 */
function SkillsPinned() {
  const track = useRef(null);
  const progress = usePinProgress(track);
  const total = skills.length;
  const [active, setActive] = useState(0);
  useMotionValueEvent(progress, 'change', (value) => {
    setActive(Math.min(total - 1, Math.max(0, Math.floor(value * total))));
  });
  const drift = useRange(progress, [0, 1], [40, -40]);
  const playing = useInView(track);

  const jumpTo = (index) => {
    const element = track.current;
    if (!element) return;
    const top = element.getBoundingClientRect().top + window.scrollY;
    const distance = element.offsetHeight - window.innerHeight;
    scrollToY(top + ((index + 0.5) / total) * distance);
  };

  const skill = skills[active];

  return (
    <div ref={track} style={{ height: `${total * 85 + 100}vh` }} className="relative">
      <div className="sticky top-0 flex h-screen items-center">
        <div className="wrap grid w-full grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-center gap-[clamp(3rem,6vw,7rem)] pt-20 pb-8">
          <div className="flex flex-col gap-9">
            <div className="flex items-center justify-between text-sm tracking-[.14em] text-dim uppercase">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-moss" /> Skill areas
              </span>
              <span className="text-base tracking-normal normal-case tabular-nums">
                ({twoDigits(active + 1)} / {twoDigits(total)})
              </span>
            </div>

            <div className="min-h-[16.5rem]">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={skill.title}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16, transition: { duration: 0.18 } }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="grid gap-5"
                >
                  <div className="flex items-end gap-5">
                    <span
                      aria-hidden="true"
                      className="font-serif text-[clamp(4.5rem,7vw,7rem)] leading-[.8] font-light text-moss italic tabular-nums"
                    >
                      {twoDigits(active + 1)}
                    </span>
                    <h3 className="pb-1 text-[clamp(2.2rem,3.4vw,3.25rem)] leading-none text-bark">
                      {skill.title}
                    </h3>
                  </div>
                  <p className="max-w-[40ch] text-lg leading-snug">{skill.note}</p>
                  <ul className="flex flex-wrap gap-2" aria-label={`${skill.title} skills`}>
                    {skill.items.map((item) => (
                      <Chip key={item}>{item}</Chip>
                    ))}
                  </ul>
                </m.div>
              </AnimatePresence>
            </div>

            <ol aria-label="Skill areas">
              {skills.map((item, i) => (
                <SkillRow
                  key={item.title}
                  skill={item}
                  index={i}
                  active={active}
                  progress={progress}
                  total={total}
                  onSelect={() => jumpTo(i)}
                />
              ))}
            </ol>

            <a
              href="#contact"
              className="inline-flex w-fit items-center gap-1.5 text-base text-bark underline decoration-clay/40 underline-offset-[6px] transition-colors hover:decoration-bark"
            >
              Start a conversation <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>

          <m.div style={{ y: drift }} className="relative mx-auto w-full max-w-[min(100%,70vh)]">
            <div
              aria-hidden="true"
              className="absolute -inset-6 -z-10 -rotate-3 rounded-[2.5rem] bg-cream"
            />
            <ArtStage skill={skill} index={active} total={total} playing={playing} />
            <CodeChip skill={skill} />
            <Lifecycle active={active} />
          </m.div>
        </div>
      </div>
    </div>
  );
}

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="pb-24 md:pb-36">
      <div className="wrap">
        <SectionHead
          index="02"
          label="Skills"
          id="skills-title"
          title="A toolkit for the"
          muted="whole request lifecycle."
          intro="From the SQL Server schema to the last screen transition — the layers I work in every day, and the tools I reach for in each."
        />
      </div>
      <div className="hidden lg:block">
        <SkillsPinned />
      </div>
      <div className="wrap grid gap-4 sm:grid-cols-2 lg:hidden">
        {skills.map((skill, i) => (
          <SkillCard key={skill.title} skill={skill} index={i} />
        ))}
        <Reveal
          y={96}
          delay={0.3}
          className="flex min-h-[30rem] flex-col justify-between gap-10 rounded-[1.25rem] border border-line-2 bg-cream p-7 md:p-8"
        >
          <p className="text-base text-dim">Have a project in mind?</p>
          <div className="grid gap-6">
            <h3 className="text-[2.25rem] text-bark">
              Need this <em className="italic">on your team?</em>
            </h3>
            <p className="max-w-[34ch] text-[17px] leading-snug">
              Mobile app, web front end, or both — tell me what you are building.
            </p>
            <div>
              <Button href="#contact">Start a conversation</Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────── PROJECTS ───────────────────────── */
/** Drawn after the real MRH home screen: hero + search, coupon band, New & Featured, floating tab bar. */
function ShopScreen() {
  return (
    <div className="relative flex h-full flex-col bg-[#fdfbf3] font-serif text-[#2b1d14]">
      <div className="relative -mt-4 h-[38%] shrink-0 overflow-hidden bg-[linear-gradient(180deg,#9fb6cf_0%,#c9d3dc_38%,#8a6b7a_62%,#b76e8f_78%,#5b3a2e_100%)]">
        <div className="absolute inset-x-0 bottom-[22%] flex justify-center gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="size-5 rounded-full bg-[radial-gradient(circle,#c2541f_35%,#e7a1c0_40%,#d77fa6_70%,transparent_72%)]"
            />
          ))}
        </div>
        <div className="absolute inset-x-0 top-[26%] text-center">
          <svg viewBox="0 0 60 16" className="mx-auto h-3 w-10" aria-hidden="true">
            <path d="M0 16 L22 3 L30 9 L40 0 L60 16 Z" fill="#5a1a14" />
          </svg>
          <p className="text-[9px] tracking-wide">mountain rose herbs</p>
        </div>
        <div className="absolute inset-x-2 bottom-2 flex items-center gap-1 rounded-full border border-[#2b1d14]/60 bg-[#fdf8e6] px-2 py-1 font-sans text-[7px] text-[#6b5a3a]">
          <Search size={8} />
          What can we help you find today?
        </div>
      </div>
      <div className="shrink-0 bg-[#b39a5b] px-2 py-1.5 text-center">
        <p className="text-[8px] leading-tight">Save up to $75 on your Order*!</p>
        <p className="mt-0.5 font-sans text-[5.5px] font-semibold tracking-[.2em]">VIEW DETAILS</p>
      </div>
      <p className="mt-2 text-center font-sans text-[5px] tracking-[.2em] text-[#6b5a3a]">
        ORGANIC GOODS FOR NATURAL LIVING
      </p>
      <p className="text-center text-[10px]">New &amp; Featured</p>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5 px-2">
        {[
          ['California Poppy', '#e9b72a'],
          ['Goldenseal Root', '#6f7a2e'],
        ].map(([name, colour]) => (
          <div key={name} className="flex flex-col gap-0.5">
            <div className="grid aspect-square place-items-center rounded bg-white">
              <span className="relative h-9 w-4 rounded-t-[3px] rounded-b-sm bg-[#4a2a18]">
                <span className="absolute -top-2 left-1 h-2.5 w-2 rounded-t-full bg-[#1a1a1a]" />
                <span className="absolute inset-x-0.5 top-3 h-3 bg-[#f4efe2]" />
              </span>
              <span
                className="-mt-3 h-1.5 w-8 rounded-full opacity-80"
                style={{ background: colour }}
              />
            </div>
            <span className="text-[6.5px] leading-tight">{name}</span>
            <span className="font-sans text-[6px] text-[#8a6d1f]">★ 5</span>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-2 bottom-2 flex justify-around rounded-full border border-white/60 bg-[#e8e0cc]/90 py-1.5 font-sans text-[5.5px] font-semibold">
        {['Home', 'Shop', 'Cart', 'Account'].map((tab, i) => (
          <span key={tab} className={i ? 'text-[#5b4a3a]' : 'text-[#2b1d14]'}>
            {tab}
          </span>
        ))}
      </div>
    </div>
  );
}

function CheckinScreen() {
  const kids = [
    ['Ava M.', '7K4Q', 'bg-[#8ecae6]'],
    ['Noah K.', '7K4Q', 'bg-[#ffb4a2]'],
    ['Leo S.', 'P2X9', 'bg-[#b8e0a0]'],
  ];
  return (
    <div className="flex h-full flex-col gap-2.5 bg-[#f6f3f1] p-3 text-bark">
      <div className="font-serif text-[13px]">Sunday check-in</div>
      {kids.map(([name, code, colour]) => (
        <div key={name} className="flex items-center gap-2 rounded-lg bg-white p-2">
          <span
            className={`grid size-6 place-items-center rounded-full text-[9px] font-bold text-bark ${colour}`}
          >
            {name[0]}
          </span>
          <span className="flex-1 text-[9.5px]">{name}</span>
          <span className="rounded bg-moss/10 px-1 text-[8px] text-moss">{code}</span>
          <Check size={11} className="text-moss" />
        </div>
      ))}
      <div className="mt-auto flex items-center justify-center gap-1 rounded-full bg-moss py-2 text-[9.5px] font-semibold text-snow">
        <ShieldCheck size={11} />
        Print name tags
      </div>
    </div>
  );
}

function Phone({ className = '', children }) {
  return (
    <div
      className={`absolute aspect-[9/19] h-[300px] rounded-[30px] border border-white/25 bg-[#1b1a19] p-1.5 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] sm:h-[400px] lg:h-[460px] ${className}`}
    >
      <div className="absolute top-2.5 left-1/2 z-10 h-1.5 w-12 -translate-x-1/2 rounded-full bg-black/80" />
      <div className="h-full overflow-hidden rounded-[24px] bg-snow pt-4">{children}</div>
    </div>
  );
}

function ProjectScreen({ project, image }) {
  if (image) {
    return (
      <img src={image} alt="" loading="lazy" className="-mt-4 size-full object-cover object-top" />
    );
  }
  return project.mock === 'shop' ? <ShopScreen /> : <CheckinScreen />;
}

function ProjectCard({ project, index }) {
  const flip = index % 2 === 1;
  const image = shot(project.shot);
  const secondImage = shot(project.shot2);

  return (
    <article className="relative grid gap-10 pt-10 lg:grid-cols-2 lg:gap-20 lg:pt-14">
      <DrawLine edge="top" />
      <GrowIn
        role="img"
        aria-label={
          image ? `${project.title} app, first screen` : `Illustration of the ${project.title} app`
        }
        className={`relative min-h-[400px] rounded-[1.25rem] sm:min-h-[500px] lg:min-h-[600px] ${
          flip ? 'lg:order-2' : ''
        }`}
        innerClassName={`absolute inset-0 ${project.theme}`}
      >
        {secondImage && (
          <Parallax distance={['2rem', '-2rem']} className="absolute inset-0">
            <Phone className="top-1/2 left-1/2 hidden -translate-x-[95%] -translate-y-[54%] -rotate-6 opacity-90 sm:block">
              <img
                src={secondImage}
                alt=""
                loading="lazy"
                className="-mt-4 size-full object-cover object-top"
              />
            </Phone>
          </Parallax>
        )}
        <Parallax distance={['6rem', '-6rem']} className="absolute inset-0">
          <Phone
            className={`top-1/2 left-1/2 -translate-y-1/2 ${
              secondImage
                ? '-translate-x-1/2 sm:-translate-x-[20%] sm:rotate-3'
                : '-translate-x-1/2'
            }`}
          >
            <ProjectScreen project={project} image={image} />
          </Phone>
        </Parallax>
        <span className="absolute top-5 left-5 flex items-center gap-2 rounded-full bg-snow/90 px-3.5 py-2 text-sm text-bark">
          {project.mock === 'shop' ? (
            <>
              <WifiOff size={14} aria-hidden="true" /> Offline ready
            </>
          ) : (
            <>
              <ShieldCheck size={14} aria-hidden="true" /> Secure pickup
            </>
          )}
        </span>
      </GrowIn>

      <Reveal delay={0.2} className="flex flex-col gap-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3 text-base text-dim">
          <span className="tabular-nums">({twoDigits(index + 1)})</span>
          <span>
            {project.kind} · {project.year}
          </span>
        </div>
        <h3 className="text-[clamp(2.4rem,4.4vw,3.75rem)] text-bark">{project.title}</h3>
        <dl className="grid gap-5 text-lg leading-snug">
          <div className="grid gap-1">
            <dt className="text-sm tracking-[.14em] text-dim uppercase">The problem</dt>
            <dd>{project.problem}</dd>
          </div>
          <div className="grid gap-1">
            <dt className="text-sm tracking-[.14em] text-dim uppercase">My role</dt>
            <dd>{project.role}</dd>
          </div>
          <div className="grid gap-1 rounded-2xl bg-cream p-5">
            <dt className="text-sm tracking-[.14em] text-moss uppercase">Result</dt>
            <dd className="font-serif text-xl leading-snug text-bark">{project.result}</dd>
          </div>
        </dl>
        <ul className="flex flex-wrap gap-2" aria-label={`${project.title} tech stack`}>
          {project.tech.map((tech) => (
            <Chip key={tech}>{tech}</Chip>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap gap-x-8 gap-y-3 pt-2">
          {project.links.map((link) => (
            <SmartLink
              key={link.label}
              href={link.href}
              placeholder={`Add the ${project.title} ${link.label.replace(' ↗', '')} URL`}
              className="inline-flex items-center gap-1.5 text-lg text-bark underline decoration-clay/40 underline-offset-[6px] transition-colors hover:decoration-bark"
            >
              {link.label.replace(' ↗', '')}
              <ArrowUpRight size={17} aria-hidden="true" />
            </SmartLink>
          ))}
        </div>
      </Reveal>
    </article>
  );
}

/** Ask-me panel: an assistant-style way into the same facts. */
export function Ask() {
  return (
    <section
      id="ask"
      data-nav="dark"
      aria-labelledby="ask-title"
      className="bg-moss py-24 text-snow md:py-36"
    >
      <div className="wrap">
        <SectionHead
          index="03"
          label="Ask"
          id="ask-title"
          title="Ask about my work,"
          muted="get the short answer."
          intro="Pick a question. The answers are written from the same facts as the rest of this page."
          dark
        />
        <Reveal>
          <AskPanel />
        </Reveal>
      </div>
    </section>
  );
}

export function Projects() {
  return (
    <section id="work" aria-labelledby="work-title" className="py-24 md:py-36">
      <div className="wrap">
        <SectionHead
          index="04"
          label="Work"
          id="work-title"
          title="Apps I've shipped"
          muted="and the problems they solve."
          intro="Production web and mobile apps I work on at Cennest Technologies, for shoppers, families and childcare staff."
        />
        <div className="grid gap-20 md:gap-28">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>
        <SiteShowcase />
      </div>
    </section>
  );
}

/* ───────────────────────── EXPERIENCE ───────────────────────── */
/**
 * Like the reference's "path forward" steps: a sticky counter and progress
 * bar on the left; each entry on the right lights up as it reaches the
 * middle of the screen.
 */
export function Experience() {
  const list = useRef(null);
  const entries = useRef([]);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 60%', 'end 60%'] });

  useMotionValueEvent(scrollYProgress, 'change', () => {
    const line = window.innerHeight * 0.6;
    let reached = 0;
    entries.current.forEach((entry, i) => {
      if (entry && entry.getBoundingClientRect().top < line) reached = i;
    });
    setActive(reached);
  });

  const current = experience[active];

  return (
    <section id="experience" aria-labelledby="exp-title" className="pb-24 md:pb-36">
      <div className="wrap">
        <SectionHead
          index="05"
          label="Experience"
          id="exp-title"
          title="Where I've"
          muted="worked and studied."
        />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-24">
          <div aria-hidden="true" className="hidden lg:block">
            <div className="sticky top-32 flex gap-8">
              <div className="relative h-72 w-0.5 overflow-hidden rounded-full bg-clay/20">
                <m.span
                  style={{ scaleY: scrollYProgress }}
                  className="absolute inset-0 origin-top rounded-full bg-moss"
                />
              </div>
              <div className="grid content-start gap-3">
                <p className="flex items-baseline gap-3 font-serif text-bark">
                  <span className="relative inline-block h-[1em] overflow-hidden text-[7rem] leading-none">
                    <m.span
                      key={active}
                      initial={{ y: '100%' }}
                      animate={{ y: '0%' }}
                      transition={{ duration: 0.6, ease: EASE_OUT }}
                      className="block tabular-nums"
                    >
                      {twoDigits(active + 1)}
                    </m.span>
                  </span>
                  <span className="text-2xl text-dim">/ {twoDigits(experience.length)}</span>
                </p>
                <m.div
                  key={current.org}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE_OUT }}
                  className="grid gap-1"
                >
                  <p className="font-serif text-2xl text-bark italic">{current.org}</p>
                  <p className="text-base text-dim">{current.dates}</p>
                </m.div>
              </div>
            </div>
          </div>

          <ol ref={list} className="relative">
            <DrawLine edge="top" />
            {experience.map((entry, i) => {
              const isCurrent = /present/i.test(entry.dates);
              return (
                <li
                  key={`${entry.role}-${entry.org}`}
                  ref={(element) => {
                    entries.current[i] = element;
                  }}
                  className={`relative grid gap-5 py-10 transition-opacity duration-700 md:py-14 ${
                    i <= active ? '' : 'lg:opacity-35'
                  }`}
                >
                  <Reveal y={32} className="grid gap-5">
                    <div className="flex flex-wrap items-center gap-3 text-base text-dim">
                      <span className="tabular-nums">({twoDigits(i + 1)})</span>
                      <time>{entry.dates}</time>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-moss px-3 py-1 text-sm text-snow">
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-snow" />
                          Current
                        </span>
                      )}
                    </div>
                    <h3 className="text-[clamp(1.9rem,3.2vw,2.75rem)] text-bark">
                      {entry.role}
                      <em className="mt-1 block text-[0.7em] text-clay italic">{entry.org}</em>
                    </h3>
                    <p className="max-w-[60ch] text-lg leading-snug">{entry.summary}</p>
                    {entry.points.length > 0 && (
                      <ul className="grid gap-3">
                        {entry.points.map((point) => (
                          <li
                            key={point}
                            className="relative max-w-[62ch] pl-7 text-[17px] leading-snug before:absolute before:top-[0.55em] before:left-0 before:size-2 before:rounded-full before:bg-moss/70"
                          >
                            {point}
                          </li>
                        ))}
                      </ul>
                    )}
                  </Reveal>
                  <DrawLine delay={0.15} />
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
