import React from 'react';

export default function MonolithLogo({ variant = 'ribbon-m', size = 38 }) {
  return (
    <svg
      className="monolith-logo-svg"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Monolith M logo"
    >
      {variant === 'ribbon-m' && (
        <g>
          <polygon points="5,41 5,9 14,15 14,41" fill="var(--text-primary)" />
          <polygon points="5,9 14,9 24,25 24,35" fill="var(--accent-primary)" />
          <polygon points="24,25 34,9 43,9 24,35" fill="var(--text-primary)" opacity="0.62" />
          <polygon points="34,15 43,9 43,41 34,41" fill="var(--text-primary)" />
        </g>
      )}

      {variant === 'neg-slab' && (
        <g>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M4 4H44V44H4V4ZM11 37V12H16.5L24 25.5L31.5 12H37V37H31.5V21.5L24 34.5L16.5 21.5V37H11Z"
            fill="var(--text-primary)"
          />
          <polygon points="21.5,12 26.5,12 24,17" fill="var(--accent-primary)" />
        </g>
      )}

      {variant === 'slash-m' && (
        <g>
          <polygon points="3,40 12,8 20,8 11,40" fill="var(--text-primary)" />
          <polygon points="15,8 23,8 28,28 21,28" fill="var(--accent-primary)" />
          <polygon points="22,28 33,8 41,8 29,28" fill="var(--text-primary)" opacity="0.7" />
          <polygon points="28,40 37,8 45,8 36,40" fill="var(--text-primary)" />
        </g>
      )}

      {variant === 'arch-m' && (
        <g>
          <path
            d="M7 40V20C7 13.4 11.5 9 16.5 9C21 9 24 12.6 24 18.2V40"
            stroke="var(--text-primary)"
            strokeWidth="6"
            strokeLinecap="square"
            fill="none"
          />
          <path
            d="M24 40V18.2C24 12.6 27 9 31.5 9C36.5 9 41 13.4 41 20V40"
            stroke="var(--text-primary)"
            strokeWidth="6"
            strokeLinecap="square"
            fill="none"
          />
          <rect x="21" y="28" width="6" height="15" fill="var(--accent-primary)" />
        </g>
      )}

      {variant === 'wire-m' && (
        <g>
          <path
            d="M6 40V8L24 28L42 8V40"
            stroke="var(--text-primary)"
            strokeWidth="3"
            strokeLinejoin="miter"
            strokeLinecap="square"
            fill="none"
          />
          <path
            d="M12 40V21L24 34L36 21V40"
            stroke="var(--accent-primary)"
            strokeWidth="2.6"
            strokeLinejoin="miter"
            strokeLinecap="square"
            fill="none"
          />
          <rect x="22" y="8" width="4" height="4" fill="var(--accent-primary)" />
        </g>
      )}

      {variant === 'chevron-m' && (
        <g>
          <polygon points="4,40 16,10 27,40 20.5,40 16,26 10.5,40" fill="var(--text-primary)" />
          <polygon points="21,40 32,10 44,40 37.5,40 32,26 27.5,40" fill="var(--text-primary)" opacity="0.72" />
          <polygon points="24,8 28.5,14 24,20 19.5,14" fill="var(--accent-primary)" />
        </g>
      )}

      {variant === 'stencil-m' && (
        <g>
          <rect x="5" y="7" width="7.5" height="19" fill="var(--text-primary)" />
          <rect x="5" y="29" width="7.5" height="12" fill="var(--text-primary)" />
          <rect x="35.5" y="7" width="7.5" height="12" fill="var(--text-primary)" />
          <rect x="35.5" y="22" width="7.5" height="19" fill="var(--text-primary)" />
          <polygon points="15.5,7 24,24.5 32.5,7 32.5,17.5 24,35 15.5,17.5" fill="var(--accent-primary)" />
        </g>
      )}

      {variant === 'beam-m' && (
        <g>
          <rect x="4" y="7" width="14" height="4.5" fill="var(--text-primary)" />
          <rect x="30" y="7" width="14" height="4.5" fill="var(--text-primary)" />
          <rect x="4" y="36.5" width="14" height="4.5" fill="var(--text-primary)" />
          <rect x="30" y="36.5" width="14" height="4.5" fill="var(--text-primary)" />
          <rect x="8.5" y="11" width="5" height="26" fill="var(--text-primary)" />
          <rect x="34.5" y="11" width="5" height="26" fill="var(--text-primary)" />
          <polygon points="13.5,11 19,11 24,27 29,11 34.5,11 26.5,38 21.5,38" fill="var(--accent-primary)" />
        </g>
      )}

      {variant === 'chrome-m' && (
        <g>
          <path
            d="M3 41L10 7L24 23L38 7L45 41L36 33L33 19L24 31L15 19L12 33L3 41Z"
            fill="var(--text-primary)"
          />
          <polygon points="24,26 28,41 24,36 20,41" fill="var(--accent-primary)" />
          <polygon points="24,6 27,13 24,17 21,13" fill="var(--accent-primary)" />
        </g>
      )}

      {variant === 'echo-m' && (
        <g>
          <path
            d="M11 35V9L25 23L39 9V35"
            stroke="var(--accent-primary)"
            strokeWidth="4"
            strokeLinejoin="miter"
            fill="none"
            opacity="0.9"
          />
          <path
            d="M8.5 38V12L22.5 26L36.5 12V38"
            stroke="var(--text-primary)"
            strokeWidth="2.2"
            strokeLinejoin="miter"
            fill="none"
            opacity="0.45"
          />
          <path
            d="M6 41V15L20 29L34 15V41"
            stroke="var(--text-primary)"
            strokeWidth="5"
            strokeLinejoin="miter"
            fill="none"
          />
        </g>
      )}
    </svg>
  );
}
