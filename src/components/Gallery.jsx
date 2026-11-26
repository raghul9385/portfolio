import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, Pause, Play, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { gallery, profile } from '../data.js';
import { EASE } from '../hooks.js';
import { pauseScroll, resumeScroll } from '../lib/smoothScroll.js';
import { galleryImages } from '../shots.js';
import { Button, Reveal, SectionHead } from './ui.jsx';

const HOLD_MS = 5000; // how long each photo stays before the next one fades in
const SWIPE_DISTANCE = 60;

const instagramHandle = (url) => url.replace(/\/$/, '').split('/').pop();
const twoDigits = (n) => String(n).padStart(2, '0');

/** Remembers where a pointer went down and reports a left/right swipe when it comes up. */
function useSwipe(onSwipe) {
  const startX = useRef(null);
  const swiped = useRef(false);
  return {
    swiped,
    handlers: {
      onPointerDown: (event) => {
        startX.current = event.clientX;
        swiped.current = false;
      },
      onPointerUp: (event) => {
        if (startX.current === null) return;
        const distance = event.clientX - startX.current;
        startX.current = null;
        if (Math.abs(distance) < SWIPE_DISTANCE) return;
        swiped.current = true;
        onSwipe(distance < 0 ? 1 : -1);
      },
    },
  };
}

/** Pauses the slideshow while the section is scrolled out of view. */
function useOnScreen(ref) {
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    if (!ref.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      threshold: 0.25,
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return onScreen;
}

function StepButtons({ onStep, className = '' }) {
  return [
    [-1, 'Previous photo', ChevronLeft, 'left-3 md:left-5'],
    [1, 'Next photo', ChevronRight, 'right-3 md:right-5'],
  ].map(([step, label, Icon, position]) => (
    <button
      key={label}
      type="button"
      aria-label={label}
      onClick={() => onStep(step)}
      className={`absolute ${position} top-1/2 z-10 size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-snow/25 bg-bark/70 text-snow transition-colors hover:bg-snow hover:text-bark ${className}`}
    >
      <Icon size={20} />
    </button>
  ));
}

function InstagramLink({ href }) {
  return (
    <a
      href={href || profile.instagram}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-base text-snow underline decoration-snow/40 underline-offset-[6px] transition-colors hover:decoration-snow"
    >
      View on Instagram <ArrowUpRight size={15} />
    </a>
  );
}

/* ───────────── full-screen viewer ───────────── */
function Lightbox({ images, index, direction, onStep, onClose }) {
  const reduce = useReducedMotion();
  const closeButton = useRef(null);
  const image = images[index];
  const slide = reduce ? 0 : 80;
  const swipe = useSwipe(onStep);

  useEffect(() => {
    const openedFrom = document.activeElement; // focus goes back here on close
    closeButton.current?.focus();
    document.body.style.overflow = 'hidden';
    pauseScroll();

    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onStep(1);
      if (event.key === 'ArrowLeft') onStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      resumeScroll();
      openedFrom?.focus?.();
    };
  }, [onClose, onStep]);

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[300] grid grid-rows-[auto_1fr_auto] bg-bark/97 text-snow"
    >
      <div className="wrap flex items-center justify-between py-4">
        <p className="text-base text-mist tabular-nums">
          {twoDigits(index + 1)} / {twoDigits(images.length)}
        </p>
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          aria-label="Close viewer"
          className="grid size-11 cursor-pointer place-items-center rounded-full border border-snow/25 bg-transparent text-snow transition-colors hover:bg-snow hover:text-bark"
        >
          <X size={18} />
        </button>
      </div>

      <div
        className="relative flex min-h-0 touch-pan-y items-center justify-center overflow-hidden px-4 md:px-20"
        {...swipe.handlers}
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <m.img
            key={image.name}
            src={image.full}
            alt={image.caption}
            custom={direction}
            variants={{
              enter: (dir) => ({ opacity: 0, x: dir * slide }),
              center: { opacity: 1, x: 0 },
              exit: (dir) => ({ opacity: 0, x: dir * -slide }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: EASE }}
            draggable={false}
            className="max-h-full max-w-full rounded-xl object-contain shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)] select-none"
          />
        </AnimatePresence>
        {images.length > 1 && <StepButtons onStep={onStep} className="hidden sm:grid" />}
      </div>

      <div className="wrap flex flex-wrap items-center justify-between gap-3 py-5">
        <p className="font-serif text-2xl italic">{image.caption}</p>
        <InstagramLink href={image.href} />
      </div>
    </m.div>
  );
}

/* ───────────── slideshow ───────────── */
/**
 * One large photo that slowly zooms and cross-fades to the next, with a
 * thumbnail strip to jump around. Hidden until there are photos.
 */
export default function Gallery({ images = galleryImages(gallery) }) {
  const reduce = useReducedMotion();
  const section = useRef(null);
  const strip = useRef(null);
  const onScreen = useOnScreen(section);

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);

  const autoplay = playing && !reduce && images.length > 1;
  const paused = !autoplay || hovered || !onScreen || viewerOpen;

  const step = useCallback(
    (by) => {
      setDirection(by);
      setIndex((current) => (current + by + images.length) % images.length);
    },
    [images.length],
  );

  const goTo = (target) => {
    setDirection(target > index ? 1 : -1);
    setIndex(target);
  };

  const closeViewer = useCallback(() => setViewerOpen(false), []);
  const swipe = useSwipe(step);

  // Keep the active thumbnail in view without scrolling the page itself.
  useEffect(() => {
    const thumb = strip.current?.children[index];
    if (!thumb) return;
    strip.current.scrollTo?.({
      left: thumb.offsetLeft - strip.current.clientWidth / 2 + thumb.clientWidth / 2,
      behavior: reduce ? 'auto' : 'smooth',
    });
  }, [index, reduce]);

  // Fetch the next photo ahead of time so the cross-fade never waits on the network.
  useEffect(() => {
    if (images.length > 1) new Image().src = images[(index + 1) % images.length].full;
  }, [images, index]);

  if (images.length === 0) return null;

  const image = images[index];
  const handle = profile.instagram ? instagramHandle(profile.instagram) : null;
  const roundButton =
    'grid size-10 cursor-pointer place-items-center rounded-full bg-snow/90 text-bark transition-colors hover:bg-snow';

  return (
    <section
      ref={section}
      id="gallery"
      data-nav="dark"
      aria-labelledby="gallery-title"
      className="bg-bark py-24 text-snow md:py-36"
    >
      <div className="wrap">
        <SectionHead
          index="06"
          label="Gallery"
          id="gallery-title"
          title="Off the keyboard,"
          muted="a few photos from Instagram."
          intro="Tea hills, forest walks and a few portraits, straight from my Instagram."
          dark
        />

        <Reveal
          role="region"
          aria-roledescription="carousel"
          aria-label="Photo gallery"
          data-paused={paused}
          style={{ '--hold': `${HOLD_MS}ms` }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') step(1);
            if (event.key === 'ArrowLeft') step(-1);
          }}
          className="grid gap-4"
        >
          <div className="relative">
            {/* ── stage ── */}
            <div className="relative aspect-[4/5] touch-pan-y overflow-hidden rounded-[1.25rem] bg-moss sm:aspect-[16/9]">
              <AnimatePresence initial={false}>
                <m.div
                  key={image.name}
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.9, ease: 'easeInOut' }}
                >
                  {/* A blurred copy fills the frame behind portrait photos. */}
                  <img
                    src={image.src}
                    alt=""
                    loading="lazy"
                    aria-hidden="true"
                    className="absolute inset-0 size-full scale-110 object-cover opacity-45 blur-2xl"
                  />
                  <img
                    src={image.src}
                    srcSet={
                      image.full === image.src
                        ? undefined
                        : `${image.src} 1000w, ${image.full} 2000w`
                    }
                    sizes="(min-width: 1360px) 1264px, 100vw"
                    alt={image.caption}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className={`relative size-full object-contain select-none ${reduce ? '' : 'gallery-zoom'}`}
                  />
                </m.div>
              </AnimatePresence>

              <button
                type="button"
                aria-label={`Open ${image.caption || 'photo'} full screen`}
                onClick={() => {
                  if (!swipe.swiped.current) setViewerOpen(true);
                }}
                {...swipe.handlers}
                className="absolute inset-0 z-[1] cursor-zoom-in bg-transparent"
              />

              <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4">
                <span className="rounded-full bg-snow/90 px-3.5 py-1.5 text-sm text-bark tabular-nums">
                  {twoDigits(index + 1)} / {twoDigits(images.length)}
                </span>
                <span className="pointer-events-auto flex gap-2">
                  {!reduce && images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPlaying((value) => !value)}
                      aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
                      className={roundButton}
                    >
                      {playing ? <Pause size={15} /> : <Play size={15} />}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setViewerOpen(true)}
                    aria-label="View full screen"
                    className={roundButton}
                  >
                    <Expand size={15} />
                  </button>
                </span>
              </div>

              {images.length > 1 && <StepButtons onStep={step} className="hidden sm:grid" />}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-end justify-between gap-3 bg-gradient-to-t from-bark/90 via-bark/40 to-transparent p-5 pt-16 md:p-6 md:pt-20">
                <AnimatePresence mode="wait" initial={false}>
                  <m.p
                    key={image.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="font-serif text-2xl text-snow italic md:text-3xl"
                  >
                    {image.caption}
                  </m.p>
                </AnimatePresence>
                <span className="pointer-events-auto">
                  <InstagramLink href={image.href} />
                </span>
              </div>
            </div>
          </div>

          {/* ── timer: when the bar fills, the next photo comes in ── */}
          {autoplay && (
            <div aria-hidden="true" className="h-px overflow-hidden rounded-full bg-snow/20">
              <span
                key={image.name}
                className="gallery-timer block h-full bg-snow"
                onAnimationEnd={() => step(1)}
              />
            </div>
          )}

          {/* ── thumbnails ── */}
          <div
            ref={strip}
            role="group"
            aria-label="Choose a photo"
            className="flex snap-x gap-2.5 overflow-x-auto pb-2"
          >
            {images.map((item, i) => {
              const active = i === index;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show photo ${i + 1}: ${item.caption || 'untitled'}`}
                  aria-current={active ? 'true' : undefined}
                  className={`relative size-16 shrink-0 cursor-pointer snap-start overflow-hidden rounded-xl border-2 p-0 transition duration-300 sm:size-20 ${
                    active
                      ? 'border-snow opacity-100'
                      : 'border-transparent opacity-50 hover:opacity-90'
                  }`}
                >
                  <img
                    src={item.thumb}
                    alt=""
                    loading="lazy"
                    className={`size-full object-cover transition-transform duration-500 ${active ? 'scale-105' : ''}`}
                  />
                </button>
              );
            })}
          </div>
        </Reveal>

        {handle && (
          <Reveal className="mt-12 flex justify-center">
            <Button
              variant="light"
              href={profile.instagram}
              icon={ArrowUpRight}
              target="_blank"
              rel="noopener noreferrer"
            >
              More on Instagram · @{handle}
            </Button>
          </Reveal>
        )}
      </div>

      <AnimatePresence>
        {viewerOpen && (
          <Lightbox
            images={images}
            index={index}
            direction={direction}
            onStep={step}
            onClose={closeViewer}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
