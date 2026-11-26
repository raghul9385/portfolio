import { m, useInView, useMotionValueEvent, useScroll } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  Children,
  cloneElement,
  useCallback,
  isValidElement,
  useLayoutEffect,
  useRef,
} from 'react';
import { EASE_OUT, useParallax, useToast } from '../hooks.js';

const cx = (...classes) => classes.filter(Boolean).join(' ');

/* ───────────── motion building blocks ───────────── */

/** Slides its children up and fades them in the first time they scroll into view. */
export function Reveal({ as = 'div', delay = 0, y = 48, className, children, ...rest }) {
  const Component = m[as];
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -20% 0px' }}
      transition={{ duration: 0.9, ease: EASE_OUT, delay }}
      {...rest}
    >
      {children}
    </Component>
  );
}

/**
 * Wraps every word of the text inside `node` (and inside nested elements) in
 * a span; with `mask`, each word also gets a clipping window around it.
 */
function splitWords(node, className, mask = false, key = 'w') {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node)
      .split(/(\s+)/)
      .map((part, i) => {
        if (!part || /^\s+$/.test(part)) return part;
        const word = (
          <span key={`${key}-${i}`} className={className}>
            {part}
          </span>
        );
        return mask ? (
          <span key={`${key}-${i}`} className="split-mask">
            {word}
          </span>
        ) : (
          word
        );
      });
  }
  if (Array.isArray(node))
    return node.map((child, i) => splitWords(child, className, mask, `${key}-${i}`));
  if (isValidElement(node) && node.props.children != null) {
    return cloneElement(
      node,
      { key: node.key ?? key },
      splitWords(Children.toArray(node.props.children), className, mask, key),
    );
  }
  return node;
}

/** Numbers the words of `container` by the line they sit on (--i), or one by one. */
function numberWords(container, selector, byLine) {
  let line = -1;
  let top = null;
  container.querySelectorAll(selector).forEach((word, i) => {
    if (!byLine) {
      word.style.setProperty('--i', i);
      return;
    }
    if (top === null || Math.abs(word.offsetTop - top) > 4) {
      line += 1;
      top = word.offsetTop;
    }
    word.style.setProperty('--i', line);
  });
}

/** Re-runs `measure` once fonts load and whenever the element changes size. */
function useMeasure(ref, measure) {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    measure(element);
    let cancelled = false;
    document.fonts?.ready.then(() => !cancelled && measure(element));
    const observer = new ResizeObserver(() => measure(element));
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [ref, measure]);
}

/**
 * Text that rises into place line by line (or word by word) — on first paint
 * with `onLoad`, otherwise when it scrolls into view.
 * `from` is how far each line starts below its spot (a share of its height).
 * `mask` slides the lines up from behind a hidden edge instead of fading them.
 *
 * `onLoad` runs as a plain CSS animation (data-shown="load"), so in the
 * pre-rendered page the hero text starts moving as soon as the HTML arrives
 * instead of waiting for JavaScript. Line order before the script measures
 * the lines comes from an inherited `--i` (set it on each line's wrapper).
 */
export function SplitText({
  as: Tag = 'div',
  by = 'lines',
  from = '50%',
  stagger = 0.1,
  duration = 0.6,
  delay = 0,
  onLoad = false,
  mask = false,
  className,
  style,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' });

  const measure = useCallback(
    (element) => numberWords(element, '.split-word', by === 'lines'),
    [by],
  );
  useMeasure(ref, measure);

  return (
    <Tag
      ref={ref}
      data-shown={onLoad ? 'load' : inView}
      className={className}
      style={{
        '--split-from': from,
        '--split-stagger': `${stagger}s`,
        '--split-duration': `${duration}s`,
        '--split-delay': `${delay}s`,
        ...(mask ? { '--split-ease': 'cubic-bezier(0.16, 1, 0.3, 1)', '--split-fade': 1 } : {}),
        ...style,
      }}
      {...rest}
    >
      {splitWords(children, 'split-word', mask)}
    </Tag>
  );
}

/**
 * A paragraph whose words brighten one after another as it scrolls up the
 * screen (scrubbed to the scroll position, so scrolling back dims them again).
 */
export function ScrubWords({ as: Tag = 'p', className, children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'start 30%'] });

  const measure = useCallback((element) => {
    const words = element.querySelectorAll('.scrub-word');
    numberWords(element, '.scrub-word', false);
    element.style.setProperty('--total', 1 + (words.length - 1) * 0.35);
  }, []);
  useMeasure(ref, measure);

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    ref.current?.style.setProperty('--p', progress.toFixed(4));
  });

  return (
    <Tag ref={ref} className={className}>
      {splitWords(children, 'scrub-word')}
    </Tag>
  );
}

/** A dashed hairline that draws itself from left to right when it comes into view. */
export function DrawLine({ className = 'text-clay/40', edge = 'bottom', delay = 0 }) {
  return (
    <m.span
      aria-hidden="true"
      className={cx(
        'pointer-events-none absolute inset-x-0 h-px rule-dashed',
        edge === 'top' ? 'top-0' : 'bottom-0',
        className,
      )}
      initial={{ clipPath: 'inset(0 100% 0 0)' }}
      whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
      viewport={{ once: true, margin: '0px 0px -15% 0px' }}
      transition={{ duration: 1.1, ease: EASE_OUT, delay }}
    />
  );
}

/**
 * A picture frame that opens out from a small window in its centre while the
 * picture inside settles from a slight zoom — used for the big image panels.
 */
export function GrowIn({ className, innerClassName = 'size-full', children, delay = 0, ...rest }) {
  return (
    <m.div
      className={cx('overflow-hidden', className)}
      initial={{ clipPath: 'inset(16% 18% 16% 18% round 1.25rem)' }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 1.25rem)' }}
      viewport={{ once: true, margin: '0px 0px -15% 0px' }}
      transition={{ duration: 1.2, ease: EASE_OUT, delay }}
      {...rest}
    >
      <m.div
        className={innerClassName}
        initial={{ scale: 1.15 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration: 1.4, ease: EASE_OUT, delay }}
      >
        {children}
      </m.div>
    </m.div>
  );
}

/**
 * An image that drifts inside its frame as the frame scrolls past, so the
 * picture seems to sit further back than the page. The image is drawn
 * taller than the frame (by `depth` above and below) so no edge ever shows.
 */
export function ParallaxImage({
  src,
  alt = '',
  depth = 12,
  scaleIn = true,
  className = 'relative',
  imgClassName,
  ...rest
}) {
  const frame = useRef(null);
  const y = useParallax(frame, [`-${depth}%`, `${depth}%`]);
  return (
    <div ref={frame} className={cx('overflow-hidden', className)}>
      <m.img
        src={src}
        alt={alt}
        loading="lazy"
        style={{ y, top: `-${depth}%`, height: `${100 + depth * 2}%` }}
        {...(scaleIn && {
          initial: { scale: 1.5 },
          whileInView: { scale: 1 },
          viewport: { once: true, margin: '0px 0px -20% 0px' },
          transition: { duration: 1.2, ease: [0.215, 0.61, 0.355, 1] },
        })}
        className={cx('absolute inset-x-0 w-full object-cover', imgClassName)}
        {...rest}
      />
    </div>
  );
}

/** Wraps children in a layer that moves by `distance` while it crosses the screen. */
export function Parallax({ distance = ['-4rem', '4rem'], offset, className, children }) {
  const ref = useRef(null);
  const y = useParallax(ref, distance, offset);
  return (
    <m.div ref={ref} style={{ y }} className={className}>
      {children}
    </m.div>
  );
}

/* ───────────── pieces ───────────── */

/** A small botanical sprig, used as the section marker. */
export function Sprig({ className = 'size-7' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 21.5V7" />
      <path d="M12 14c-3.6 0-5.7-2.1-6.2-5.8 3.6.2 5.8 2.3 6.2 5.8Z" />
      <path d="M12 10.5c3.3 0 5.2-1.9 5.7-5.2-3.3.2-5.3 2.1-5.7 5.2Z" />
      <path d="M12 18.5c2.8 0 4.6-1.5 5.1-4.3-2.9.1-4.7 1.6-5.1 4.3Z" />
      <circle cx="12" cy="4.6" r="1.4" />
    </svg>
  );
}

const VARIANTS = { light: '', dark: 'cta-dark', moss: 'cta-moss' };

/**
 * Pill button with a round arrow that grows to fill it on hover.
 * Renders an <a> when given `href`. `variant`: light | dark | moss.
 */
export function Button({
  variant = 'dark',
  size = 'md',
  href,
  icon: Icon = ArrowRight,
  className,
  children,
  ...rest
}) {
  const Tag = href ? 'a' : 'button';
  return (
    <Tag
      href={href}
      className={cx('cta', VARIANTS[variant], size === 'sm' && 'cta-sm', className)}
      {...rest}
    >
      <span>{children}</span>
      <span className="cta-dot" aria-hidden="true">
        <Icon size={size === 'sm' ? 16 : 18} strokeWidth={1.75} />
      </span>
    </Tag>
  );
}

/** Anchor that shows a reminder toast instead of navigating while `href` is still empty. */
export function SmartLink({ href, placeholder = 'Add this link', children, ...rest }) {
  const toast = useToast();

  if (href) {
    const external = /^https?:/.test(href);
    return (
      <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <a
      href="#"
      onClick={(event) => {
        event.preventDefault();
        toast(`${placeholder} in src/data.js`);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

/**
 * Section opener: sprig + label over a dashed rule that draws itself in, then
 * the heading rising line by line on the left and an optional intro on the
 * right. `muted` is set in italic. `dark` is for the moss and bark bands.
 */
export function SectionHead({ index, label, title, muted, intro, id, dark = false }) {
  return (
    <div className="mb-14 md:mb-20">
      <Reveal y={16} className="relative flex items-center gap-3 pb-4">
        <Sprig className={`size-7 ${dark ? 'text-snow' : 'text-moss'}`} />
        <span className={`text-lg ${dark ? 'text-snow' : 'text-bark'}`}>{label}</span>
        {index && (
          <span className={`ml-auto text-base tabular-nums ${dark ? 'text-mist' : 'text-dim'}`}>
            ({index})
          </span>
        )}
        <DrawLine className={dark ? 'text-snow/35' : 'text-clay/40'} />
      </Reveal>
      <div className="mt-10 grid items-end gap-6 md:mt-14 lg:grid-cols-2 lg:gap-24">
        <SplitText
          as="h2"
          id={id}
          mask
          from="110%"
          duration={0.8}
          className={`max-w-[16ch] text-[clamp(2.4rem,5vw,4.25rem)] ${
            dark ? 'text-snow' : 'text-bark'
          }`}
        >
          {title} {muted && <em className="italic">{muted}</em>}
        </SplitText>
        {intro && (
          <SplitText
            as="p"
            from="100%"
            duration={0.9}
            delay={0.15}
            className={`max-w-[46ch] text-lg leading-snug lg:justify-self-end ${
              dark ? 'text-mist' : 'text-clay'
            }`}
          >
            {intro}
          </SplitText>
        )}
      </div>
    </div>
  );
}

/** Small rounded chip for tech names. */
export function Chip({ dark = false, children }) {
  return (
    <li
      className={`rounded-full border px-3 py-1.5 text-[13px] leading-none ${
        dark ? 'border-snow/25 text-snow/90' : 'border-line-2 text-clay'
      }`}
    >
      {children}
    </li>
  );
}
