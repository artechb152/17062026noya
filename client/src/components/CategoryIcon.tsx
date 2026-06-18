/**
 * Crisp line-art icons per category (replace the emoji glyphs).
 * Inherit color via currentColor; sized by the parent .icon container.
 */
interface Props {
  id: string;
}

const svg = {
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function CategoryIcon({ id }: Props) {
  switch (id) {
    case "ai":
      return (
        <svg {...svg}>
          <circle cx="13" cy="14" r="3.5" />
          <circle cx="35" cy="12" r="3.5" />
          <circle cx="22" cy="33" r="3.5" />
          <circle cx="37" cy="33" r="3" />
          <path d="M15.5 16.5 L20 30 M33 14 L24.5 30 M25 33 L34 33 M16 13.5 L31.5 12" />
        </svg>
      );
    case "sports":
      return (
        <svg {...svg}>
          <path d="M16 8 H32 V16 a8 8 0 0 1 -16 0 Z" />
          <path d="M16 10 H10 a6 6 0 0 0 8 7.5" />
          <path d="M32 10 H38 a6 6 0 0 1 -8 7.5" />
          <path d="M24 24 V31" />
          <path d="M18 31 H30 l3 9 H15 Z" />
        </svg>
      );
    case "movies":
      return (
        <svg {...svg}>
          <rect x="8" y="20" width="32" height="20" rx="3" />
          <path d="M8.5 20 L12 12 L40 8.5 L36.5 16.5 Z" />
          <path d="M17 12.5 l-3 7 M25 11.5 l-3 7 M33 10.5 l-3 7" />
        </svg>
      );
    case "history":
      return (
        <svg {...svg}>
          <path d="M11 15 L24 9 L37 15 Z" />
          <path d="M15 18 v18 M21 18 v18 M27 18 v18 M33 18 v18" />
          <path d="M10 36 H38 v4 H10 Z" />
        </svg>
      );
    default:
      return null;
  }
}
