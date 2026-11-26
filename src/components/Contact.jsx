import { m, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Copy, MessageCircle, Send } from 'lucide-react';
import { useRef, useState } from 'react';
import { gallery, profile, socials } from '../data.js';
import { EASE, useOpenResume, useToast } from '../hooks.js';
import {
  EMPTY_ENQUIRY,
  ENQUIRY_TYPES,
  mailtoLink,
  sendEnquiry,
  whatsAppLink,
} from '../lib/contact.js';
import { Navigation } from '../lib/navigation.js';
import { backgroundPhoto, galleryImages } from '../shots.js';
import Logo from './Logo.jsx';
import { Button, ParallaxImage, Reveal, SmartLink, SplitText, Sprig } from './ui.jsx';

const FIELD =
  'w-full rounded-none border-0 border-b border-line-2 bg-transparent px-0 py-3 text-lg text-bark placeholder:text-dim/70 transition-colors focus:border-bark focus:outline-none';
const LABEL = 'text-sm tracking-[.14em] uppercase text-dim';
const SOCIAL_ROW =
  'group flex items-center justify-between gap-4 border-b border-dashed border-snow/25 py-5 font-serif text-[1.75rem] leading-none text-snow transition-colors duration-200 hover:text-mist';

const hasGallery = galleryImages(gallery).length > 0;

const IDLE_HINT = { text: 'Goes straight to my inbox', error: false };

/** Finds the first field the browser considers invalid and explains it in plain words. */
function findInvalidField(form) {
  const field = [...form.elements].find((el) => el.willValidate && !el.checkValidity());
  if (!field) return null;

  if (field.type === 'email' && field.value) {
    return { field, message: 'Enter a valid email, like name@company.com' };
  }
  const label = form.querySelector(`label[for="${field.id}"]`)?.textContent.toLowerCase();
  return { field, message: `Fill in ${label}` };
}

export default function Contact() {
  const toast = useToast();
  const openResume = useOpenResume();
  const [form, setForm] = useState(EMPTY_ENQUIRY);
  const [hint, setHint] = useState(IDLE_HINT);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const updateField = (key) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [key]: value }));
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      toast('Email copied to clipboard');
    } catch {
      toast(`Copy blocked. Email: ${profile.email}`);
    }
  };

  const openWhatsApp = () => {
    if (!profile.whatsapp) {
      toast('Add your number as profile.whatsapp in src/data.js');
      return;
    }
    Navigation.openInNewTab(whatsAppLink(profile.whatsapp, form));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending) return;

    const invalid = findInvalidField(event.currentTarget);
    if (invalid) {
      setHint({ text: invalid.message, error: true });
      invalid.field.focus();
      return;
    }

    setSending(true);
    setHint({ text: 'Sending…', error: false });

    try {
      const routes = await sendEnquiry(form);
      setSent(true);
      setForm(EMPTY_ENQUIRY);
      setHint({
        text: routes.length ? `Delivered to my ${routes.join(' and ')}` : 'Message received',
        error: false,
      });
      toast('Message sent — I reply within a working day');
    } catch {
      // The API is down or not deployed yet, so hand the message to their email app.
      setHint({ text: 'Server unavailable — opening your email app instead', error: true });
      toast('Opening your email app');
      Navigation.goTo(mailtoLink(form, profile.email));
    } finally {
      setSending(false);
    }
  };

  let submitLabel = 'Send brief';
  if (sending) submitLabel = 'Sending…';
  else if (sent) submitLabel = 'Send another';

  const background = backgroundPhoto(profile.contactPhoto);

  // Footer curtain (as on polpharmabiologics.com): while the footer rises into
  // view its contents start a quarter-screen higher and shaded, then settle,
  // so the page above seems to lift off a footer that was underneath it.
  const footer = useRef(null);
  const { scrollYProgress: reveal } = useScroll({
    target: footer,
    offset: ['start end', 'start start'],
  });
  const curtainY = useTransform(reveal, [0, 1], ['-25vh', '0vh']);
  const curtainShade = useTransform(reveal, [0, 1], [0.5, 0]);

  return (
    <footer
      ref={footer}
      id="contact"
      data-nav="dark"
      aria-labelledby="contact-title"
      className="relative overflow-hidden bg-moss text-snow"
    >
      <m.div
        aria-hidden="true"
        style={{ opacity: curtainShade }}
        className="pointer-events-none absolute inset-0 z-10 bg-black"
      />
      <m.div style={{ y: curtainY }}>
        {/* ── call to action over a photo ── */}
        <div className="relative isolate overflow-hidden">
          {background && (
            <ParallaxImage
              {...background}
              aria-hidden="true"
              depth={22}
              className="absolute inset-0 -z-20"
              imgClassName="object-[30%_center]"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(45_55_43/0.72)_0%,rgb(45_55_43/0.82)_70%,var(--color-moss)_100%)]"
          />
          <div className="wrap grid justify-items-center gap-8 py-28 text-center md:py-44">
            <p className="flex items-center gap-3 text-lg">
              <Sprig className="size-7" />
              Contact
              <span className="text-mist tabular-nums">({hasGallery ? '07' : '06'})</span>
            </p>
            <SplitText
              as="h2"
              id="contact-title"
              stagger={0.15}
              className="max-w-[14ch] text-[clamp(2.8rem,7.5vw,7rem)] leading-[.95] font-light italic"
            >
              Got something that needs to ship?
            </SplitText>
            <p className="max-w-[52ch] text-lg leading-snug text-snow/85">
              I reply within one working day. The best first message says what you&apos;re building,
              the rough timeline, and what&apos;s currently in the way.
            </p>
            <div className="flex max-w-full flex-wrap items-center justify-center gap-4">
              <a
                href={`mailto:${profile.email}`}
                className="font-serif text-[clamp(1.4rem,3.2vw,2.4rem)] [overflow-wrap:anywhere] text-snow underline decoration-snow/40 decoration-1 underline-offset-8 transition-colors hover:decoration-snow"
              >
                {profile.email}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                aria-label="Copy email address"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-snow/35 bg-transparent px-4 py-2 text-sm text-snow transition-colors hover:bg-snow hover:text-moss"
              >
                <Copy size={13} />
                Copy
              </button>
            </div>
          </div>
        </div>

        {/* ── links and the form ── */}
        <div className="wrap grid gap-14 pt-8 pb-20 lg:grid-cols-[1fr_1.2fr] lg:gap-24">
          <Reveal className="grid content-start">
            <p className="mb-2 text-base text-mist">Elsewhere</p>
            {socials.map((social) =>
              social.label === 'Résumé' && !social.href ? (
                <button
                  key={social.label}
                  type="button"
                  onClick={openResume}
                  className={`${SOCIAL_ROW} cursor-pointer bg-transparent text-left`}
                >
                  Résumé
                  <span className="flex items-center gap-2 font-sans text-sm text-mist">
                    build PDF
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </span>
                </button>
              ) : (
                <SmartLink
                  key={social.label}
                  href={social.href}
                  placeholder={social.placeholder}
                  className={`${SOCIAL_ROW} no-underline`}
                >
                  {social.label}
                  <span className="flex items-center gap-2 font-sans text-sm text-mist">
                    {social.meta}
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </SmartLink>
              ),
            )}
          </Reveal>

          <Reveal
            as="form"
            delay={0.1}
            onSubmit={handleSubmit}
            noValidate
            aria-label="Contact form"
            className="relative grid gap-7 rounded-[1.25rem] bg-cream p-7 text-clay md:p-10"
          >
            <h3 className="text-[2.25rem] text-bark">
              Send a <em className="italic">quick brief</em>
            </h3>
            <div className="grid gap-7 sm:grid-cols-2">
              <div className="grid gap-1">
                <label htmlFor="f-name" className={LABEL}>
                  Your name
                </label>
                <input
                  id="f-name"
                  autoComplete="name"
                  required
                  placeholder="Priya Raman"
                  value={form.name}
                  onChange={updateField('name')}
                  className={FIELD}
                />
              </div>
              <div className="grid gap-1">
                <label htmlFor="f-email" className={LABEL}>
                  Your email
                </label>
                <input
                  id="f-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="priya@company.com"
                  value={form.email}
                  onChange={updateField('email')}
                  className={FIELD}
                />
              </div>
            </div>
            <div className="grid gap-1">
              <label htmlFor="f-type" className={LABEL}>
                What is it?
              </label>
              <select
                id="f-type"
                value={form.type}
                onChange={updateField('type')}
                className={FIELD}
              >
                {ENQUIRY_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-1">
              <label htmlFor="f-msg" className={LABEL}>
                Message
              </label>
              <textarea
                id="f-msg"
                required
                value={form.message}
                onChange={updateField('message')}
                className={`${FIELD} min-h-32 resize-y`}
                placeholder="We're building a React Native app and need someone to own the mobile UI for ~3 months…"
              />
            </div>

            {/* Honeypot: hidden from people, so only bots fill it in. */}
            <div aria-hidden="true" className="absolute left-[-9999px] size-px overflow-hidden">
              <label htmlFor="f-company">Company (leave blank)</label>
              <input
                id="f-company"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                value={form.company}
                onChange={updateField('company')}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <m.span
                key={hint.text}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                aria-live="polite"
                data-testid="form-hint"
                className={`text-[15px] ${hint.error ? 'font-medium text-[#8c3a2b]' : 'text-dim'}`}
              >
                {hint.text}
              </m.span>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={openWhatsApp}
                  className="inline-flex h-[3.25rem] cursor-pointer items-center gap-2 rounded-full border border-line-2 bg-transparent px-5 text-base text-bark transition-colors hover:border-bark hover:bg-bark hover:text-snow"
                >
                  <MessageCircle size={17} strokeWidth={1.6} /> WhatsApp
                </button>
                <Button
                  type="submit"
                  variant="moss"
                  disabled={sending}
                  icon={sending ? Send : ArrowRight}
                >
                  {submitLabel}
                </Button>
              </div>
            </div>
          </Reveal>
        </div>

        <p
          aria-hidden="true"
          className="wordmark -mb-[0.12em] pb-[0.22em] text-center font-serif text-[clamp(5rem,22vw,19rem)] leading-[.8] font-light tracking-[-.03em] italic select-none"
        >
          {profile.firstName}
        </p>

        <div className="wrap flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-snow/25 pt-6 pb-8 text-[15px] text-mist">
          <span className="flex items-center gap-3">
            <Logo size={30} title="" className="text-snow" />© {new Date().getFullYear()}{' '}
            {profile.firstName} {profile.lastName}
          </span>
          <a href="#top" className="text-mist no-underline transition-colors hover:text-snow">
            Back to top ↑
          </a>
        </div>
      </m.div>
    </footer>
  );
}
