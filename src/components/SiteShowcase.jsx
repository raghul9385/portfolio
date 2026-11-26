import { ArrowUpRight } from 'lucide-react';
import { websites } from '../data.js';
import { shot } from '../shots.js';
import { ParallaxImage, Reveal } from './ui.jsx';

const domainOf = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');

/** Client sites as a grid of editorial cards: screenshot, category, name, summary. */
export default function SiteShowcase() {
  return (
    <div className="mt-28 md:mt-40">
      <Reveal className="mb-12 grid gap-6 border-t border-dashed border-clay/40 pt-10 lg:grid-cols-2 lg:items-end lg:gap-24 lg:pt-14">
        <div className="grid gap-4">
          <p className="text-base text-dim">From the archive · Wikpolt Softwares · 2023 — 2024</p>
          <h3 className="text-[clamp(2.2rem,4vw,3.5rem)] text-bark">
            {websites.length} client sites, <em className="italic">live on the web.</em>
          </h3>
        </div>
        <p className="max-w-[44ch] text-lg leading-snug lg:justify-self-end">
          Websites I built and launched for businesses and academic-services brands, from first
          layout to live launch.
        </p>
      </Reveal>

      <ul className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {websites.map((site, i) => (
          <Reveal as="li" key={site.href} y={96} delay={(i % 3) * 0.15}>
            <a
              href={site.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${site.name}, ${site.kind} — open the live site`}
              className="group grid gap-5 no-underline"
            >
              <div className="relative overflow-hidden rounded-[1.25rem] bg-cream">
                <ParallaxImage
                  src={shot(site.shot)}
                  alt={`${site.name} home page, first screen`}
                  depth={6}
                  className="relative aspect-[4/3] w-full"
                  imgClassName="object-top transition-[scale] duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]"
                />
                <span className="absolute top-4 left-4 rounded-full bg-snow/90 px-3 py-1.5 text-sm text-bark">
                  {domainOf(site.href)}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute right-4 bottom-4 grid size-11 place-items-center rounded-full bg-bark text-snow transition-transform duration-500 group-hover:rotate-45"
                >
                  <ArrowUpRight size={18} strokeWidth={1.75} />
                </span>
              </div>
              <div className="grid gap-2">
                <p className="text-sm tracking-[.14em] text-dim uppercase">{site.kind}</p>
                <h4 className="font-serif text-[1.75rem] leading-tight text-bark">{site.name}</h4>
                <p className="text-[17px] leading-snug">{site.summary}</p>
                <p className="pt-1 text-sm text-dim">{site.tech.join(' · ')}</p>
              </div>
            </a>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}
