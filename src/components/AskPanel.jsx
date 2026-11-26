import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { about, experience, profile, projects, websites } from '../data.js';
import { EASE } from '../hooks.js';

/** Answers are written from the same data as the rest of the page — nothing is invented here. */
const QA = [
  {
    q: 'What does he build?',
    a: () =>
      `Mobile apps and the web front ends around them. Right now: ${projects.map((p) => `${p.title} (${p.kind.toLowerCase()})`).join(', ')}. Before that, ${websites.length} client websites at Wikpolt Softwares.`,
  },
  {
    q: 'Which stack?',
    a: () =>
      `${profile.dailyStack} day to day — React Native with Expo and Redux Toolkit on mobile, React on the web, C# / ASP.NET and SQL Server behind them.`,
  },
  {
    q: 'What is he doing now?',
    a: () =>
      `${experience[0].role} at ${experience[0].org}, ${experience[0].dates.toLowerCase()}. ${experience[0].summary}`,
  },
  {
    q: profile.availability ? 'Is he available?' : 'How do I reach him?',
    a: () =>
      `${profile.availability ? `${profile.availability}. ` : ''}Based in ${profile.location}. The fastest route is ${profile.email} — he replies within a working day.`,
  },
  {
    q: 'How does he work?',
    a: () => about.principles.slice(0, 3).join(' '),
  },
];

const THINKING = 520;

/** An assistant-style panel: pick a question, watch the answer stream in. */
export default function AskPanel() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('thinking');
  const [shown, setShown] = useState('');

  const answer = QA[index].a();

  const pickQuestion = (i) => {
    if (i === index) return;
    setIndex(i);
    setPhase('thinking');
    setShown('');
  };

  // "Think" for a moment, then type the answer out at roughly 58 characters a second.
  useEffect(() => {
    if (reduce) return undefined;

    let frame;
    const thinking = setTimeout(() => {
      setPhase('streaming');
      const startedAt = performance.now();
      const step = (now) => {
        const chars = Math.floor(((now - startedAt) / 1000) * 58);
        setShown(answer.slice(0, chars));
        if (chars < answer.length) frame = requestAnimationFrame(step);
        else setPhase('done');
      };
      frame = requestAnimationFrame(step);
    }, THINKING);

    return () => {
      clearTimeout(thinking);
      cancelAnimationFrame(frame);
    };
  }, [answer, reduce]);

  // With reduced motion the whole answer shows straight away.
  const visiblePhase = reduce ? 'done' : phase;
  const visibleText = reduce ? answer : shown;

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap gap-2.5" role="group" aria-label="Questions">
        {QA.map((item, i) => (
          <button
            key={item.q}
            type="button"
            onClick={() => pickQuestion(i)}
            aria-pressed={i === index}
            className={`cursor-pointer rounded-full border px-5 py-3 text-base transition-colors duration-300 ${
              i === index
                ? 'border-snow bg-snow text-moss'
                : 'border-snow/30 bg-transparent text-snow hover:border-snow/70'
            }`}
          >
            ({item.q})
          </button>
        ))}
      </div>

      <div className="grid gap-8 rounded-[1.25rem] bg-moss-2 p-7 md:p-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <div className="grid content-start gap-4">
          <p className="flex items-center gap-2 text-sm tracking-[.14em] text-mist uppercase">
            <Sparkles size={14} aria-hidden="true" /> Scripted answers
          </p>
          <h3 className="text-[clamp(2rem,3.4vw,3rem)] text-snow italic">{QA[index].q}</h3>
          <p className="text-[15px] text-mist">Built from this page’s data, not a live model.</p>
        </div>

        <div className="min-h-[9rem] lg:border-l lg:border-dashed lg:border-snow/25 lg:pl-20">
          <AnimatePresence mode="wait">
            {visiblePhase === 'thinking' ? (
              <m.p
                key="thinking"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-lg text-mist"
              >
                Thinking…
              </m.p>
            ) : (
              <m.p
                key={`answer-${index}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="text-[clamp(1.15rem,1.6vw,1.4rem)] leading-relaxed text-snow"
              >
                {visibleText}
                {visiblePhase === 'streaming' && (
                  <span className="ml-0.5 inline-block h-5 w-1.5 translate-y-0.5 animate-blink bg-snow" />
                )}
              </m.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
