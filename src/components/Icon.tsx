import type { ReactNode } from 'react'

type IconName =
  | 'abacus'
  | 'timer'
  | 'timer-off'
  | 'settings'
  | 'bulb'
  | 'play'
  | 'stop'
  | 'correct'
  | 'wrong'
  | 'clipboard'
  | 'chart'
  | 'share'
  | 'reset'
  | 'back'
  | 'erase'
  | 'sparkle'
  | 'welcome'

const drawings: Record<IconName, ReactNode> = {
  abacus: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M3 15h18" />
      <rect
        x="6"
        y="7"
        width="4"
        height="4"
        rx="1"
        fill="currentColor"
        stroke="none"
      />
      <rect
        x="14"
        y="13"
        width="4"
        height="4"
        rx="1"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="14" r="8" />
      <path d="M9 2h6m-3 0v4m0 4v4l3 2m4-8 2-2" />
    </>
  ),
  'timer-off': (
    <>
      <path d="M9 2h6m-3 0v4m7 2 2-2M6.3 8.3A8 8 0 0 1 19.7 16M5 11a8 8 0 0 0 11 10m-4-11v1m-9-8 18 18" />
    </>
  ),
  settings: (
    <>
      <path
        d="m9 3-.6 2.5a7 7 0 0 0-1.6.9L4.4 5.7 2.8 8.5l1.8 1.8a7 7 0 0 0 0 2.8l-1.8 1.8 1.6 2.8 2.4-.7a7 7 0 0 0 1.6.9L9 21h3.2l.6-2.5a7 7 0 0 0 1.6-.9l2.4.7 1.6-2.8-1.8-1.8a7 7 0 0 0 0-2.8l1.8-1.8-1.6-2.8-2.4.7a7 7 0 0 0-1.6-.9L12.2 3z"
        transform="translate(1 0)"
      />
      <circle cx="11.6" cy="12" r="3" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 18v-2a6 6 0 1 1 6 0v2m-6 0h6m-5 3h4M12 1v1M3 5l1 1m16 0 1-1" />
    </>
  ),
  play: <path d="M8 5v14l12-7z" fill="currentColor" strokeLinejoin="round" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />,
  correct: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m7.5 12 3 3 6-7" />
    </>
  ),
  wrong: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 8.5 7 7m0-7-7 7" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="18" rx="2" />
      <rect x="9" y="2" width="6" height="4" rx="1.5" fill="white" />
      <path d="M9 10h6m-6 4h6m-6 4h4" />
    </>
  ),
  chart: (
    <>
      <path d="M4 3v17h17" />
      <rect
        x="7"
        y="13"
        width="3"
        height="4"
        rx=".5"
        fill="currentColor"
        stroke="none"
      />
      <rect
        x="12"
        y="9"
        width="3"
        height="8"
        rx=".5"
        fill="currentColor"
        stroke="none"
      />
      <rect
        x="17"
        y="5"
        width="3"
        height="12"
        rx=".5"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  share: (
    <>
      <path d="M12 15V3m-4 4 4-4 4 4M5 11v9h14v-9" />
    </>
  ),
  reset: (
    <>
      <path d="M4 11a8 8 0 1 1 2.3 6.7M4 4v7h7" />
    </>
  ),
  back: <path d="m10 5-7 7 7 7M3 12h17" />,
  erase: (
    <>
      <path d="M8 5h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H8l-6-7z" />
      <path d="m11 9 6 6m0-6-6 6" />
    </>
  ),
  sparkle: (
    <>
      <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z" />
      <path d="M4 3v4M2 5h4" />
    </>
  ),
  welcome: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 14q4 5 8 0M8.5 9h.01M15.5 9h.01" strokeWidth="2.5" />
    </>
  ),
}

// Labels remain visible next to icons; icons are decorative for assistive tech.
export default function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className="app-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {drawings[name]}
    </svg>
  )
}
