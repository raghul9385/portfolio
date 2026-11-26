import { useId } from 'react';

/**
 * Animated illustrations for the skills showcase, one per skill area, drawn
 * as glassy line-art on the dark stage. The motion lives in index.css
 * (`.ill-*`): transform and opacity only, paused while off screen and still
 * for visitors who ask for reduced motion.
 *
 * Note: an element with an animation class never also has an SVG
 * `transform` attribute — the CSS transform would replace it — so posed
 * groups wrap an inner animated group.
 */

const SNOW = '#f1f1f1';
const SAGE = '#a6cbb9';
const WARM = '#e6bf88';
const CORAL = '#eaa98f';
const MONO = "ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', monospace";

/** Shared gradients; ids are made unique per drawing so several can exist at once. */
function Defs({ id }) {
  return (
    <defs>
      <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={SNOW} stopOpacity="0.24" />
        <stop offset="1" stopColor={SNOW} stopOpacity="0.04" />
      </linearGradient>
      <linearGradient id={`${id}-sage`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={SAGE} stopOpacity="0.7" />
        <stop offset="1" stopColor={SAGE} stopOpacity="0.15" />
      </linearGradient>
      <radialGradient id={`${id}-glow`}>
        <stop offset="0" stopColor={SAGE} stopOpacity="0.45" />
        <stop offset="1" stopColor={SAGE} stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

const glass = (id) => ({
  fill: `url(#${id}-glass)`,
  stroke: SNOW,
  strokeOpacity: 0.4,
  strokeWidth: 1.2,
});
const delay = (seconds) => ({ '--d': `${seconds}s` });

/* ── Web frontend: a page assembling itself, then a click ── */
function WebArt({ id }) {
  return (
    <>
      <circle cx="200" cy="200" r="150" fill={`url(#${id}-glow)`} />
      <g className="ill-float">
        <rect x="56" y="78" width="288" height="218" rx="16" {...glass(id)} />
        <line x1="56" y1="106" x2="344" y2="106" stroke={SNOW} strokeOpacity="0.25" />
        {[76, 90, 104].map((cx) => (
          <circle key={cx} cx={cx} cy="92" r="4" fill={SNOW} fillOpacity="0.45" />
        ))}
        <rect x="124" y="86" width="160" height="12" rx="6" fill={SNOW} fillOpacity="0.12" />

        <rect
          className="ill-build"
          style={delay(0)}
          x="76"
          y="120"
          width="248"
          height="12"
          rx="4"
          fill={SNOW}
          fillOpacity="0.2"
        />
        <rect
          className="ill-build"
          style={delay(0.15)}
          x="76"
          y="144"
          width="140"
          height="62"
          rx="9"
          fill={`url(#${id}-sage)`}
        />
        <rect
          className="ill-build"
          style={delay(0.25)}
          x="228"
          y="148"
          width="96"
          height="8"
          rx="4"
          fill={SNOW}
          fillOpacity="0.45"
        />
        <rect
          className="ill-build"
          style={delay(0.3)}
          x="228"
          y="164"
          width="72"
          height="8"
          rx="4"
          fill={SNOW}
          fillOpacity="0.25"
        />
        <rect
          className="ill-build"
          style={delay(0.4)}
          x="228"
          y="184"
          width="58"
          height="18"
          rx="9"
          fill={WARM}
        />
        {[76, 162, 248].map((x, i) => (
          <rect
            key={x}
            className="ill-build"
            style={delay(0.5 + i * 0.1)}
            x={x}
            y="220"
            width="76"
            height="60"
            rx="9"
            fill={SNOW}
            fillOpacity="0.1"
            stroke={SNOW}
            strokeOpacity="0.25"
          />
        ))}

        <circle
          className="ill-ripple"
          cx="257"
          cy="193"
          r="10"
          fill="none"
          stroke={WARM}
          strokeWidth="2"
        />
        <g className="ill-cursor">
          <path
            d="M257 193 l0 22 l6 -6 l5 11 l5 -2 l-5 -11 l9 0 z"
            fill={SNOW}
            stroke="#2d372b"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      </g>

      <g className="ill-float-slow">
        <rect
          x="262"
          y="40"
          width="96"
          height="28"
          rx="14"
          fill="#3a4636"
          stroke={SNOW}
          strokeOpacity="0.3"
        />
        <text x="310" y="58" textAnchor="middle" fontFamily={MONO} fontSize="12" fill={SNOW}>
          {'<Card />'}
        </text>
      </g>
    </>
  );
}

/* ── Mobile: a floating phone with a live list and a notification ── */
function MobileArt({ id }) {
  const rows = Array.from({ length: 10 }, (_, i) => i);
  return (
    <>
      <circle cx="230" cy="200" r="150" fill={`url(#${id}-glow)`} />
      <g transform="rotate(-12 150 200)" opacity="0.55">
        <g className="ill-float-slow">
          <rect x="86" y="80" width="124" height="240" rx="22" {...glass(id)} />
          <rect x="104" y="112" width="88" height="10" rx="5" fill={SNOW} fillOpacity="0.3" />
          <rect x="104" y="132" width="60" height="8" rx="4" fill={SNOW} fillOpacity="0.2" />
          <rect x="104" y="160" width="88" height="70" rx="10" fill={`url(#${id}-sage)`} />
        </g>
      </g>

      <g transform="rotate(6 255 205)">
        <g className="ill-float">
          <rect x="182" y="58" width="150" height="292" rx="26" {...glass(id)} />
          <rect x="235" y="68" width="44" height="7" rx="3.5" fill={SNOW} fillOpacity="0.35" />
          <clipPath id={`${id}-screen`}>
            <rect x="194" y="86" width="126" height="244" rx="14" />
          </clipPath>
          <g clipPath={`url(#${id}-screen)`}>
            <rect x="194" y="86" width="126" height="244" fill={SNOW} fillOpacity="0.06" />
            <g className="ill-scroll">
              {[0, 1].flatMap((copy) =>
                rows.map((i) => {
                  const y = 98 + (copy * rows.length + i) * 44;
                  return (
                    <g key={`${copy}-${i}`}>
                      <circle
                        cx="214"
                        cy={y + 14}
                        r="10"
                        fill={i % 3 === 0 ? WARM : SAGE}
                        fillOpacity="0.8"
                      />
                      <rect
                        x="232"
                        y={y + 6}
                        width="66"
                        height="7"
                        rx="3.5"
                        fill={SNOW}
                        fillOpacity="0.5"
                      />
                      <rect
                        x="232"
                        y={y + 18}
                        width="44"
                        height="6"
                        rx="3"
                        fill={SNOW}
                        fillOpacity="0.22"
                      />
                    </g>
                  );
                }),
              )}
            </g>
            <g className="ill-drop">
              <rect x="200" y="94" width="114" height="36" rx="12" fill={SNOW} fillOpacity="0.95" />
              <circle cx="217" cy="112" r="8" fill={SAGE} />
              <rect x="231" y="104" width="60" height="6" rx="3" fill="#3a3331" fillOpacity="0.8" />
              <rect
                x="231"
                y="115"
                width="40"
                height="5"
                rx="2.5"
                fill="#3a3331"
                fillOpacity="0.4"
              />
            </g>
            <rect
              x="206"
              y="304"
              width="102"
              height="18"
              rx="9"
              fill="#2d372b"
              fillOpacity="0.85"
            />
          </g>
        </g>
      </g>

      <g className="ill-float-slow">
        <rect
          x="52"
          y="300"
          width="112"
          height="28"
          rx="14"
          fill="#3a4636"
          stroke={SNOW}
          strokeOpacity="0.3"
        />
        <circle cx="70" cy="314" r="4" className="ill-pulse" fill={SAGE} />
        <text x="82" y="318" fontFamily={MONO} fontSize="11" fill={SNOW}>
          offline ready
        </text>
      </g>
    </>
  );
}

/* ── UI engineering: a component kit in motion, swatches in orbit ── */
function CraftArt({ id }) {
  const swatches = [SAGE, WARM, CORAL, SNOW];
  return (
    <>
      <circle cx="200" cy="200" r="150" fill={`url(#${id}-glow)`} />
      <g className="ill-spin">
        <circle
          cx="200"
          cy="200"
          r="158"
          fill="none"
          stroke={SNOW}
          strokeOpacity="0.22"
          strokeDasharray="3 7"
        />
        {swatches.map((colour, i) => {
          const angle = (i / swatches.length) * Math.PI * 2;
          return (
            <circle
              key={colour}
              cx={200 + Math.cos(angle) * 158}
              cy={200 + Math.sin(angle) * 158}
              r="11"
              fill={colour}
              stroke="#2d372b"
              strokeWidth="2"
            />
          );
        })}
      </g>

      <g className="ill-float">
        <rect x="108" y="102" width="184" height="196" rx="24" {...glass(id)} />
        <rect x="136" y="132" width="128" height="38" rx="19" fill={WARM} />
        <text
          x="200"
          y="156"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize="13"
          fontWeight="600"
          fill="#3a3331"
        >
          Button
        </text>
        <rect x="136" y="192" width="46" height="24" rx="12" fill={`url(#${id}-sage)`} />
        <circle className="ill-toggle" cx="148" cy="204" r="9" fill={SNOW} />
        <line
          x1="198"
          y1="204"
          x2="264"
          y2="204"
          stroke={SNOW}
          strokeOpacity="0.35"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle className="ill-slide" cx="208" cy="204" r="8" fill={SNOW} />
        {swatches.map((colour, i) => (
          <circle key={colour} cx={148 + i * 28} cy="248" r="10" fill={colour} fillOpacity="0.9" />
        ))}
        <rect x="136" y="270" width="128" height="8" rx="4" fill={SNOW} fillOpacity="0.18" />
      </g>

      <path
        className="ill-draw"
        d="M64 336 C 140 262, 252 386, 336 306"
        fill="none"
        stroke={CORAL}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect
        x="58"
        y="330"
        width="12"
        height="12"
        rx="2"
        fill="none"
        stroke={SNOW}
        strokeOpacity="0.6"
      />
      <rect
        x="330"
        y="300"
        width="12"
        height="12"
        rx="2"
        fill="none"
        stroke={SNOW}
        strokeOpacity="0.6"
      />
    </>
  );
}

/* ── Backend: servers talking to an API, requests out and responses back ── */
function BackendArt({ id }) {
  const units = [118, 172, 226];
  return (
    <>
      <circle cx="290" cy="200" r="130" fill={`url(#${id}-glow)`} />
      {units.map((y, i) => (
        <g key={y}>
          <line
            x1="180"
            y1={y + 20}
            x2="252"
            y2="200"
            stroke={SNOW}
            strokeOpacity="0.25"
            strokeDasharray="2 5"
          />
          <circle
            className="ill-travel"
            style={{ ...delay(i * 0.6), '--dx': '72px', '--dy': `${200 - (y + 20)}px` }}
            cx="180"
            cy={y + 20}
            r="4.5"
            fill={SAGE}
          />
          <circle
            className="ill-travel"
            style={{
              ...delay(1.2 + i * 0.6),
              '--dx': '-72px',
              '--dy': `${y + 20 - 200}px`,
              '--t': '2.8s',
            }}
            cx="252"
            cy="200"
            r="3.5"
            fill={WARM}
          />
        </g>
      ))}

      <g className="ill-float-slow">
        {units.map((y, i) => (
          <g key={y}>
            <rect x="60" y={y} width="120" height="40" rx="9" {...glass(id)} />
            <line
              x1="76"
              y1={y + 14}
              x2="128"
              y2={y + 14}
              stroke={SNOW}
              strokeOpacity="0.3"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="76"
              y1={y + 26}
              x2="112"
              y2={y + 26}
              stroke={SNOW}
              strokeOpacity="0.2"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              className="ill-blink"
              style={delay(i * 0.35)}
              cx="160"
              cy={y + 14}
              r="3.5"
              fill={SAGE}
            />
            <circle
              className="ill-blink"
              style={delay(0.7 + i * 0.35)}
              cx="160"
              cy={y + 26}
              r="3.5"
              fill={WARM}
            />
          </g>
        ))}
      </g>

      <circle
        className="ill-pulse"
        cx="296"
        cy="200"
        r="62"
        fill="none"
        stroke={SAGE}
        strokeOpacity="0.6"
      />
      <g className="ill-float">
        <circle cx="296" cy="200" r="46" {...glass(id)} />
        <text
          x="296"
          y="205"
          textAnchor="middle"
          fontFamily={MONO}
          fontSize="15"
          fontWeight="600"
          fill={SNOW}
        >
          API
        </text>
      </g>

      <g className="ill-float-slow">
        <rect
          x="210"
          y="300"
          width="150"
          height="28"
          rx="14"
          fill="#3a4636"
          stroke={SNOW}
          strokeOpacity="0.3"
        />
        <text x="285" y="318" textAnchor="middle" fontFamily={MONO} fontSize="11" fill={SNOW}>
          GET /api/orders · 200
        </text>
      </g>
    </>
  );
}

/* ── Data: a database, a table being scanned, a chart breathing ── */
function DataArt({ id }) {
  const bars = [52, 86, 64, 104, 78];
  return (
    <>
      <circle cx="150" cy="190" r="140" fill={`url(#${id}-glow)`} />
      <g className="ill-float">
        <path d="M74 104 v124 a72 20 0 0 0 144 0 v-124" {...glass(id)} />
        <ellipse cx="146" cy="104" rx="72" ry="20" {...glass(id)} />
        {[146, 188].map((y, i) => (
          <path
            key={y}
            className="ill-pulse"
            style={delay(i * 0.5)}
            d={`M74 ${y} a72 20 0 0 0 144 0`}
            fill="none"
            stroke={SAGE}
            strokeWidth="2"
          />
        ))}
        <ellipse cx="146" cy="104" rx="40" ry="9" fill={SAGE} fillOpacity="0.35" />
      </g>

      <g className="ill-float-slow">
        <rect x="222" y="140" width="132" height="150" rx="12" {...glass(id)} />
        <rect x="222" y="140" width="132" height="26" rx="12" fill={SNOW} fillOpacity="0.16" />
        <rect
          className="ill-scan"
          x="226"
          y="170"
          width="124"
          height="20"
          rx="5"
          fill={SAGE}
          fillOpacity="0.4"
        />
        {[0, 1, 2, 3, 4].map((row) => (
          <g key={row}>
            <rect
              x="236"
              y={176 + row * 24}
              width="44"
              height="7"
              rx="3.5"
              fill={SNOW}
              fillOpacity="0.45"
            />
            <rect
              x="292"
              y={176 + row * 24}
              width="46"
              height="7"
              rx="3.5"
              fill={SNOW}
              fillOpacity="0.22"
            />
          </g>
        ))}
      </g>

      <g>
        {bars.map((height, i) => (
          <rect
            key={height}
            className="ill-grow"
            style={delay(i * 0.3)}
            x={70 + i * 26}
            y={338 - height}
            width="16"
            height={height}
            rx="4"
            fill={i === 3 ? WARM : SAGE}
            fillOpacity={i === 3 ? 0.95 : 0.6}
          />
        ))}
        <line x1="62" y1="339" x2="200" y2="339" stroke={SNOW} strokeOpacity="0.3" />
      </g>

      <g className="ill-float-slow">
        <rect
          x="234"
          y="66"
          width="128"
          height="28"
          rx="14"
          fill="#3a4636"
          stroke={SNOW}
          strokeOpacity="0.3"
        />
        <text x="298" y="84" textAnchor="middle" fontFamily={MONO} fontSize="11" fill={SNOW}>
          SELECT TOP (10)
        </text>
      </g>
    </>
  );
}

const ART = {
  react: WebArt,
  'react native': MobileArt,
  craft: CraftArt,
  '.net': BackendArt,
  sql: DataArt,
};

/** The illustration for a skill area (by its `tag` in data.js). */
export default function SkillArt({ tag, title }) {
  const id = useId().replace(/:/g, '');
  const Art = ART[tag] ?? WebArt;
  return (
    <svg
      viewBox="0 0 400 400"
      className="size-full overflow-visible"
      role="img"
      aria-label={`Illustration: ${title}`}
    >
      <Defs id={id} />
      <Art id={id} />
    </svg>
  );
}
