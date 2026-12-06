import type { SVGProps } from 'react';

export function Bow(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 120 84"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M59 38C46 18.5 25 14.5 16.5 26.5c-7.6 12.5 10.4 24 42 14.5" />
      <path d="M61 38c13-19.5 34-23.5 42.5-11.5 7.6 12.5-10.4 24-42 14.5" />
      <ellipse cx="60" cy="40" rx="5.4" ry="6.6" />
      <path d="M56.7 46.2c-1.7 9.3-5.2 16.6-11.2 23.6M63.3 46.2c1.7 9.3 5.2 16.6 11.2 23.6" />
    </svg>
  );
}

export function StarDivider(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 200 24" fill="none" aria-hidden="true" {...props}>
      <path d="M0 12h72" stroke="currentColor" strokeWidth="1" opacity=".45" />
      <path d="M128 12h72" stroke="currentColor" strokeWidth="1" opacity=".45" />
      <path
        d="M100 2.5c.75 6.2 3.3 8.75 9.5 9.5-6.2.75-8.75 3.3-9.5 9.5-.75-6.2-3.3-8.75-9.5-9.5 6.2-.75 8.75-3.3 9.5-9.5Z"
        fill="currentColor"
      />
      <circle cx="84" cy="12" r="1.6" fill="currentColor" opacity=".65" />
      <circle cx="116" cy="12" r="1.6" fill="currentColor" opacity=".65" />
    </svg>
  );
}
