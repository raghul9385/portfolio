import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';
import { useCallback, useRef, useState } from 'react';
import Contact from './components/Contact.jsx';
import Gallery from './components/Gallery.jsx';
import Hero from './components/Hero.jsx';
import Nav from './components/Nav.jsx';
import { About, Ask, Experience, Projects, Skills, Ticker } from './components/Sections.jsx';
import { EASE, ToastContext } from './hooks.js';

function Page({ toast }) {
  return (
    <div>
      <a
        href="#main"
        className="absolute -top-16 left-4 z-[400] rounded-md bg-bark px-4 py-2 font-medium text-snow no-underline focus:top-4"
      >
        Skip to content
      </a>
      <Nav />
      <Hero />
      <Ticker />
      <main id="main">
        <About />
        <Skills />
        <Ask />
        <Projects />
        <Experience />
        <Gallery />
      </main>
      <Contact />
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(24px+env(safe-area-inset-bottom,0px))] z-[260] flex justify-center px-4"
      >
        <AnimatePresence>
          {toast && (
            <m.div
              key={toast.id}
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="flex items-center gap-2.5 rounded-full bg-bark px-5 py-3 text-[15px] text-snow shadow-[0_20px_40px_-12px_rgb(58_51_49/0.5)]"
            >
              <span aria-hidden="true" className="size-2 rounded-full bg-snow" />
              {toast.text}
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function App() {
  const [toast, setToast] = useState(null);
  const timer = useRef();
  const notify = useCallback((text) => {
    setToast({ text, id: Date.now() });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {/* Loads only the DOM animation features the page uses (no drag or layout). */}
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <Page toast={toast} />
        </MotionConfig>
      </LazyMotion>
    </ToastContext.Provider>
  );
}
