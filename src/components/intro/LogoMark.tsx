import { forwardRef } from 'react'

// A trace of /Logo/Logo.png: the C in three pieces split by its two slashes.
const pieces = [
  'M915 400 L570 400 C470 400 390 480 362 612 L540 478 C553 472 565 470 580 470 L740 470 C772 470 796 482 808 510 Z',
  'M575 505 C545 505 520 515 500 532 L352 660 C350 680 349 700 350 718 Z',
  'M370 735 L487 630 C487 690 520 715 570 715 L870 715 L775 808 L560 808 C470 808 405 780 370 735 Z',
]

/** The C logo as an SVG, so its outline can be drawn with stroke-dashoffset. */
export const LogoMark = forwardRef<SVGSVGElement, { className?: string }>(
  function LogoMark({ className }, ref) {
    return (
      <svg
        ref={ref}
        className={className}
        viewBox="340 390 590 430"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="logo-mark-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--ac)" />
            <stop offset="1" stopColor="var(--ac2)" />
          </linearGradient>
        </defs>
        {pieces.map((d) => (
          <path key={d} d={d} pathLength={1} fill="url(#logo-mark-fill)" />
        ))}
      </svg>
    )
  },
)
