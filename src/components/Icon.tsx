import type { SVGProps } from 'react';

export type IconName =
  | 'home'
  | 'compass'
  | 'scan'
  | 'receipt'
  | 'user'
  | 'search'
  | 'cart'
  | 'leaf'
  | 'plus'
  | 'minus'
  | 'arrow-right'
  | 'arrow-left'
  | 'clock'
  | 'map-pin'
  | 'sparkles'
  | 'camera'
  | 'check'
  | 'close'
  | 'trash'
  | 'heart'
  | 'chart'
  | 'chevron-right'
  | 'bell'
  | 'store'
  | 'logout'
  | 'refresh'
  | 'edit'
  | 'package'
  | 'info'
  | 'star'
  | 'filter'
  | 'route'
  | 'truck'
  | 'shield'
  | 'leaf-outline';

const PATHS: Record<IconName, JSX.Element> = {
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m16 8-2.2 6L8 16l2.2-6z" />
    </>
  ),
  scan: (
    <>
      <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21c.8-3.7 3.8-5.6 7.5-5.6s6.7 1.9 7.5 5.6" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2.2l2.4 11h10.6l2-7.5H6" />
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
    </>
  ),
  leaf: (
    <>
      <path d="M20 4c-9 0-15 4.6-15 11.4 0 1.7.6 3.3.6 3.3S7 12 17 9.5c-3.4 2.8-7.4 4.4-9.3 9.6C14.4 21 20 16 20 4z" />
    </>
  ),
  'leaf-outline': (
    <>
      <path d="M20 4c-9 0-15 4.6-15 11.4 0 1.7.6 3.3.6 3.3S7 12 17 9.5c-3.4 2.8-7.4 4.4-9.3 9.6C14.4 21 20 16 20 4z" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  'arrow-right': <path d="M4 12h15M13 6l6 6-6 6" />,
  'arrow-left': <path d="M20 12H5M11 6l-6 6 6 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  'map-pin': (
    <>
      <path d="M12 21s7-6.4 7-11a7 7 0 1 0-14 0c0 4.6 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  sparkles: (
    <>
      <path d="M11 3l1.5 4.2L17 9l-4.5 1.8L11 15l-1.5-4.2L5 9l4.5-1.8z" />
      <path d="M18 14.5l.7 2 2 .7-2 .8-.7 2-.8-2-2-.8 2-.7z" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l1.8-2.6h6.4L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.4" />
    </>
  ),
  check: <path d="m5 12.5 4.6 4.5L19 6.5" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  trash: (
    <>
      <path d="M4 7h16M9.5 7V4h5v3M6.5 7l.9 13h9.2l.9-13" />
    </>
  ),
  heart: <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9z" />,
  chart: <path d="M4 20V11M10 20V4M16 20v-6M22 20H2" />,
  'chevron-right': <path d="m9 5 7 7-7 7" />,
  bell: (
    <>
      <path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 8-2.5 8h17S18 15 18 9" />
      <path d="M10 21h4" />
    </>
  ),
  store: (
    <>
      <path d="M3.5 9 5.5 4h13L20.5 9M3 9h18v11H3zM9.5 20v-6h5v6" />
    </>
  ),
  logout: (
    <>
      <path d="M15 3h4a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 1 0-2.3 5.7" />
      <path d="M20 4v7h-7" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4L18.5 9.5l-4-4L4 16z" />
      <path d="m13.5 6.5 4 4" />
    </>
  ),
  package: (
    <>
      <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
      <path d="M3 7.5 12 12l9-4.5M12 12v9" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.8v.2" />
    </>
  ),
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.2-5.4-2.9-5.4 2.9 1-6.2L3.2 9.5l6.1-.9z" />,
  filter: <path d="M3 5h18l-7 8v6l-4 2v-8z" />,
  route: (
    <>
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="5" r="2" />
      <path d="M8 19h6a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h7" />
    </>
  ),
  truck: (
    <>
      <path d="M2.5 6.5h10.5v10H2.5zM13 10h3.8l4 3.8v2.7h-7.8" />
      <circle cx="7" cy="18.5" r="1.7" />
      <circle cx="17.5" cy="18.5" r="1.7" />
    </>
  ),
  shield: <path d="M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z" />,
};

export function Icon({
  name,
  size = 20,
  strokeWidth = 1.8,
  ...rest
}: { name: IconName; size?: number; strokeWidth?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
