/** "RB" monogram in a thin circle, set in Fraunces italic. Takes its colour from `currentColor`. */
export default function Logo({ size = 36, className = '', title = 'Raghul Babu' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={className}
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
    >
      <circle cx="20" cy="20" r="19" fill="none" stroke="currentColor" strokeOpacity="0.55" />
      <text
        x="20"
        y="25.5"
        textAnchor="middle"
        fontFamily="'Fraunces Variable', 'Fraunces', Georgia, serif"
        fontStyle="italic"
        fontWeight="400"
        fontSize="16"
        fill="currentColor"
      >
        RB
      </text>
    </svg>
  );
}
