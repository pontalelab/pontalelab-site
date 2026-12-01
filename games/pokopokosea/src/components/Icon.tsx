import type { SeaTheme } from '../types';

// 絵文字アイコンの代わりに使う、太線で統一したSVGアイコン。
// 端末ごとに絵文字の見た目が変わる問題をなくし、UI全体のトーンをそろえる。

export type IconName =
  | 'sound-on'
  | 'sound-off'
  | 'gear'
  | 'search'
  | 'back'
  | 'home'
  | 'check'
  | 'warning'
  | 'star'
  | 'fish'
  | 'wave'
  | 'coral'
  | 'lantern'
  | 'book';

/** 難易度（海のテーマ）ごとのアイコン */
export const STAGE_ICON: Record<SeaTheme, IconName> = {
  shallow: 'wave',
  reef: 'coral',
  deep: 'lantern',
};

interface Props {
  name: IconName;
  size?: number;
  className?: string;
}

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export function Icon({ name, size = 24, className }: Props) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

const PATHS: Record<IconName, JSX.Element> = {
  'sound-on': (
    <g {...STROKE}>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
      <path d="M15.5 9a4 4 0 0 1 0 6" />
      <path d="M18.2 6.5a7.5 7.5 0 0 1 0 11" />
    </g>
  ),
  'sound-off': (
    <g {...STROKE}>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
      <path d="M16 9.5l5 5M21 9.5l-5 5" />
    </g>
  ),
  gear: (
    <g>
      <g fill="currentColor">
        <circle cx="12" cy="12" r="6.8" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map(a => (
          <rect key={a} x="10.2" y="2" width="3.6" height="5" rx="1.2" transform={`rotate(${a} 12 12)`} />
        ))}
      </g>
      <circle cx="12" cy="12" r="2.6" fill="#fff" />
    </g>
  ),
  search: (
    <g {...STROKE} strokeWidth={3}>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" />
    </g>
  ),
  back: (
    <g {...STROKE} strokeWidth={3.2}>
      <path d="M14.5 5.5L8 12l6.5 6.5" />
    </g>
  ),
  home: (
    <g {...STROKE}>
      <path d="M4 11.5L12 4.5l8 7" />
      <path d="M6.5 10v9.5h11V10" />
      <path d="M10.2 19.5v-5h3.6v5" />
    </g>
  ),
  check: (
    <g {...STROKE} strokeWidth={3.2}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </g>
  ),
  warning: (
    <g {...STROKE}>
      <path d="M12 3.5L21.5 20h-19z" />
      <path d="M12 10v4.5" />
      <circle cx="12" cy="17.3" r="0.6" fill="currentColor" />
    </g>
  ),
  star: (
    <path
      d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
  ),
  fish: (
    <g>
      <path
        d="M3 12c2.6-4 6.4-5.6 10-5.2 3 .3 5.3 2.2 6.8 5.2-1.5 3-3.8 4.9-6.8 5.2-3.6.4-7.4-1.2-10-5.2z"
        fill="currentColor"
      />
      <path d="M19.5 12l2.5-3.2v6.4z" fill="currentColor" />
      <circle cx="8.2" cy="11" r="1.3" fill="#fff" />
    </g>
  ),
  wave: (
    <g {...STROKE}>
      <circle cx="16.5" cy="7" r="3" fill="currentColor" stroke="none" />
      <path d="M2.5 14c2 0 2-1.8 4-1.8s2 1.8 4 1.8 2-1.8 4-1.8 2 1.8 4 1.8 2-1.8 3-1.8" />
      <path d="M2.5 18.5c2 0 2-1.8 4-1.8s2 1.8 4 1.8 2-1.8 4-1.8 2 1.8 4 1.8 2-1.8 3-1.8" />
    </g>
  ),
  coral: (
    <g {...STROKE}>
      <path d="M12 21v-7M12 14l-4-3.5V6M12 14l4-4V5M8 10.5L5 8.5V5.5M16 10l3-2V5" />
      <path d="M6 21h12" />
    </g>
  ),
  book: (
    <g {...STROKE}>
      <path d="M12 6.5C10 5 7 4.6 3.5 5v13c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.5V5C17 4.6 14 5 12 6.5z" fill="currentColor" fillOpacity="0.25" />
      <path d="M12 6.5v13" />
    </g>
  ),
  lantern: (
    <g {...STROKE}>
      <path d="M4 15c2.5-4 6-5.5 9.5-5 2.6.4 4.6 2 6 5-1.4 3-3.4 4.6-6 5-3.5.5-7-1-9.5-5z" fill="currentColor" />
      <path d="M8 10.2C8 6 10 3.5 13.5 3.5" />
      <circle cx="15" cy="3.5" r="1.8" fill="#FFF3A6" stroke="#FFF3A6" />
      <circle cx="8.5" cy="14" r="1.1" fill="#fff" stroke="none" />
    </g>
  ),
};
