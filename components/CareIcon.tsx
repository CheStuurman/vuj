interface CareIconProps {
  type:
    | "hand-wash"
    | "no-bleach"
    | "no-tumble-dry"
    | "iron-low"
    | "dry-clean";
  size?: number;
  className?: string;
}

export default function CareIcon({
  type,
  size = 26,
  className = "",
}: CareIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };

  switch (type) {
    case "hand-wash":
      return (
        <svg {...common}>
          {/* Wash tub with hand in water */}
          <path d="M4 10h16a1 1 0 0 1 1 1v3.5A3.5 3.5 0 0 1 17.5 18h-11A3.5 3.5 0 0 1 3 14.5V11a1 1 0 0 1 1-1Z" />
          <path d="M12 5.5V9" />
          <path d="M10 7.5a2 2 0 0 1 4 0" />
          <path d="M7 12c1.3 1 2.7 1 4 0s2.7-1 4 0 2.7 1 4 0" />
        </svg>
      );

    case "no-bleach":
      return (
        <svg {...common}>
          {/* Triangle with a cross */}
          <path d="M12 4.5 20 19H4L12 4.5Z" />
          <path d="m9.5 13.5 5 5" />
          <path d="m14.5 13.5-5 5" />
        </svg>
      );

    case "no-tumble-dry":
      return (
        <svg {...common}>
          {/* Square with circle and cross */}
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <circle cx="12" cy="12" r="3.5" />
          <path d="m10.5 10.5 3 3" />
          <path d="m13.5 10.5-3 3" />
        </svg>
      );

    case "iron-low":
      return (
        <svg {...common}>
          {/* Iron with one low dot */}
          <path d="M3 15h18v1.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5V15Z" />
          <path d="M8 15v-3.5A1.5 1.5 0 0 1 9.5 10H12" />
          <path d="M12 10h3l1 5" />
          <circle
            cx="9"
            cy="12.5"
            r="0.5"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      );

    case "dry-clean":
      return (
        <svg {...common}>
          {/* Dry-clean circle with P */}
          <circle cx="12" cy="12" r="7.5" />
          <path d="M9.5 15V9h3a1.8 1.8 0 0 1 0 3.6H9.5" />
        </svg>
      );
  }
}
