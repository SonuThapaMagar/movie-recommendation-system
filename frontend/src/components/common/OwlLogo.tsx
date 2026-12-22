import { useId } from "react";

type OwlLogoProps = {
  variant?: "default" | "onPrimary";
  className?: string;
};

const OwlLogo = ({ variant = "default", className }: OwlLogoProps) => {
  const gradientId = useId();
  const onPrimary = variant === "onPrimary";

  return (
    <svg
      viewBox="0 0 256 200"
      className={className}
      role="img"
      aria-label="WatchNext owl logo"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1A8FD6" />
          <stop offset="1" stopColor="#003E66" />
        </linearGradient>
      </defs>

      {/* head + ear tufts */}
      <path
        fill={onPrimary ? "#fff" : `url(#${gradientId})`}
        d="M24 20 L88 52 Q128 42 168 52 L232 20 L226 120 Q222 176 128 184 Q34 176 30 120 Z"
      />

      {/* face discs */}
      <circle
        cx="86"
        cy="112"
        r="34"
        fill={onPrimary ? "#00619D" : "#EAF5FC"}
      />
      <circle
        cx="170"
        cy="112"
        r="34"
        fill={onPrimary ? "#00619D" : "#EAF5FC"}
      />

      {/* irises */}
      <circle cx="86" cy="112" r="21" fill="#FFB703" />
      <circle cx="170" cy="112" r="21" fill="#FFB703" />

      {/* left pupil + right play-button pupil */}
      <circle cx="86" cy="112" r="9" fill="#003E66" />
      <path fill="#003E66" d="M163 101 L163 123 L182 112 Z" />

      {/* beak */}
      <path fill="#FFB703" d="M128 126 L118 144 L128 162 L138 144 Z" />
    </svg>
  );
};

export default OwlLogo;
