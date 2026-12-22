import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "cn";

const SHOW_AFTER_PX = 400;
const SIZE = 56;
const RADIUS = SIZE / 2;

// Wave repeats every 28 units; width 112 leaves room for the 28-unit slide.
const WAVE_PATH =
  "M0 4 Q7 0 14 4 T28 4 T42 4 T56 4 T70 4 T84 4 T98 4 T112 4 L112 90 L0 90 Z";

const BackToTopButton = () => {
  const [progress, setProgress] = useState(0); // 0 to 1
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const range = scrollable - SHOW_AFTER_PX;
      const raw = range > 0 ? (window.scrollY - SHOW_AFTER_PX) / range : 0;

      setProgress(Math.min(Math.max(raw, 0), 1));
      setIsVisible(window.scrollY > SHOW_AFTER_PX);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleClick = () => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  // 44 = a visible band of wave at the start, -8 = fully covered at 100%.
  const waveY = 44 - 52 * progress;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Back to top"
      title="Back to top"
      tabIndex={isVisible ? 0 : -1}
      className={cn(
        "fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full",
        "cursor-pointer bg-card text-foreground",
        "shadow-[0_0_16px_var(--secondary)] hover:shadow-[0_0_26px_var(--secondary)]",
        "transition-all duration-300 hover:scale-110",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        isVisible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="btt-clip">
            <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} />
          </clipPath>
        </defs>

        <g clipPath="url(#btt-clip)">
          <g
            style={{
              transform: `translateY(${waveY}px)`,
              transition: "transform 150ms linear",
            }}
          >
            <g>
              <path d={WAVE_PATH} className="fill-secondary" />
              <animateTransform
                attributeName="transform"
                type="translate"
                from="0 0"
                to="-28 0"
                dur="1.4s"
                repeatCount="indefinite"
              />
            </g>
          </g>
        </g>
      </svg>

      <ArrowUp size={22} strokeWidth={2.5} className="relative" />
    </button>
  );
};

export default BackToTopButton;
