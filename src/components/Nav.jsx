import { AnimatePresence, m } from 'motion/react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { gallery, profile } from '../data.js';
import { EASE, useOpenResume } from '../hooks.js';
import { pauseScroll, resumeScroll } from '../lib/smoothScroll.js';
import { galleryImages } from '../shots.js';
import Logo from './Logo.jsx';
import { Button } from './ui.jsx';

// The gallery link only appears once there are photos in src/assets/gallery.
const SECTIONS = [
  'about',
  'skills',
  'ask',
  'work',
  'experience',
  ...(galleryImages(gallery).length > 0 ? ['gallery'] : []),
  'contact',
];
const titleCase = (id) => id[0].toUpperCase() + id.slice(1);

/** Highlights the link for whichever section is in the middle of the screen. */
function useActiveSection(ids) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const id of ids) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

/** True when the part of the page just under the bar is a dark band (`data-nav="dark"`). */
function overDarkBand(nav) {
  if (!document.elementsFromPoint) return false;
  const under = document
    .elementsFromPoint(window.innerWidth / 2, 40)
    .find((element) => !nav?.contains(element));
  return Boolean(under?.closest('[data-nav="dark"]'));
}

/**
 * How the bar should look for the current scroll position (as on
 * polpharmabiologics.com):
 * - `top`: still at the very top, so no background at all;
 * - `dark`: over a dark band, so light type on a dark glass bar;
 * - `hidden`: deep in the footer (the page's own links take over), or
 *   scrolling down on a phone — it comes back as soon as you scroll up.
 */
function useNavScroll(navRef) {
  const [state, setState] = useState({ top: true, dark: true, hidden: false });

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    let tucked = false;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const phone = window.innerWidth < 640;
      if (!phone || y < 80 || y < lastY - 4) tucked = false;
      else if (y > lastY + 4) tucked = true;
      lastY = y;

      const footer = document.getElementById('contact');
      const inFooter = footer
        ? footer.getBoundingClientRect().top < window.innerHeight * 0.15
        : false;
      const next = { top: y < 40, dark: overDarkBand(navRef.current), hidden: tucked || inFooter };
      setState((current) =>
        current.top === next.top && current.dark === next.dark && current.hidden === next.hidden
          ? current
          : next,
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [navRef]);

  return state;
}

export default function Nav() {
  const openResume = useOpenResume();
  const active = useActiveSection(SECTIONS);
  const navRef = useRef(null);
  const { top, dark, hidden } = useNavScroll(navRef);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    if (!menuOpen) return undefined;
    pauseScroll();

    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      resumeScroll();
    };
  }, [menuOpen]);

  const light = dark || menuOpen; // white type over dark bands, the photo and the menu

  // At the very top: no bar, just a soft shade so the links read on any photo.
  let surface =
    'bg-linear-to-b from-[rgb(29_35_27/0.55)] to-transparent pt-[calc(28px+env(safe-area-inset-top,0px))] pb-6';
  if (!top && !menuOpen) {
    surface = dark
      ? 'bg-moss/75 py-3 shadow-[0_1px_0_rgb(241_241_241/0.1)] backdrop-blur-md'
      : 'bg-sand/92 py-3 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md';
  }

  return (
    <>
      <nav
        ref={navRef}
        aria-label="Primary"
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,padding,translate] duration-500 ${
          hidden && !menuOpen ? '-translate-y-[105%]' : ''
        } ${surface}`}
      >
        <div
          className={`wrap flex items-center justify-between gap-6 transition-colors duration-500 lg:grid lg:grid-cols-[1fr_auto_1fr] ${
            light ? 'text-snow' : 'text-bark'
          }`}
        >
          <a
            href="#top"
            className="relative z-[70] flex items-center gap-3 no-underline"
            aria-label={`${profile.firstName} ${profile.lastName}, back to top`}
          >
            <Logo size={40} title="" className="shrink-0" />
            <span className="hidden font-serif text-xl italic sm:inline">
              {profile.firstName} {profile.lastName}
            </span>
          </a>

          <ul className="hidden items-center gap-4 lg:flex">
            {SECTIONS.map((id, i) => (
              <Fragment key={id}>
                {i > 0 && (
                  <li aria-hidden="true" className="size-1.5 rounded-full bg-current opacity-45" />
                )}
                <li>
                  <a
                    href={`#${id}`}
                    aria-current={active === id ? 'true' : undefined}
                    className={`py-2 text-[17px] no-underline transition-opacity duration-300 hover:opacity-100 ${
                      active === id ? 'opacity-100' : 'opacity-75'
                    }`}
                  >
                    {titleCase(id)}
                  </a>
                </li>
              </Fragment>
            ))}
          </ul>

          <div className="flex items-center justify-end gap-5">
            <button
              type="button"
              onClick={openResume}
              className="hidden cursor-pointer bg-transparent text-[17px] text-current underline decoration-current/40 underline-offset-[6px] transition-colors hover:decoration-current xl:inline"
            >
              Résumé
            </button>
            <Button
              variant={light ? 'light' : 'dark'}
              size="sm"
              href="#contact"
              className="hidden lg:inline-flex"
            >
              Let&apos;s talk
            </Button>
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
              className="relative z-[70] flex cursor-pointer items-center gap-2.5 bg-transparent py-2 text-[17px] text-current lg:hidden"
            >
              {menuOpen ? 'Close' : 'Menu'}
              <span
                aria-hidden="true"
                className={`size-2 rounded-full bg-current transition-transform duration-300 ${
                  menuOpen ? 'scale-150' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <m.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[45] flex flex-col overflow-y-auto bg-moss px-[clamp(20px,4vw,56px)] pt-[calc(112px+env(safe-area-inset-top,0px))] pb-10 text-snow"
          >
            <p className="mb-4 text-base text-mist">Discover</p>
            {SECTIONS.map((id, i) => (
              <m.a
                key={id}
                href={`#${id}`}
                onClick={() => {
                  resumeScroll();
                  setMenuOpen(false);
                }}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.04, duration: 0.5, ease: EASE }}
                className="flex items-baseline justify-between border-b border-dashed border-snow/25 py-4 font-serif text-[2rem] leading-none italic no-underline"
              >
                {titleCase(id)}
                <span className="font-sans text-sm text-mist not-italic tabular-nums">
                  ({String(i + 1).padStart(2, '0')})
                </span>
              </m.a>
            ))}
            <div className="mt-8">
              <Button variant="light" onClick={openResume}>
                Download résumé
              </Button>
            </div>
            <p className="mt-auto pt-10 text-base text-mist">{profile.email}</p>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
