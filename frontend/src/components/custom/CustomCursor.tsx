import { useEffect, useRef } from "react";

const FOLLOW_SPEED = 0.2; // 0 to 1. Lower = smoother/floatier, higher = snappier.
const INTERACTIVE = "a, button, [role='button'], input, textarea, select";

const CustomCursor = () => {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only for real mice. Touch screens have no cursor to follow.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    const dot = dotRef.current;
    if (!dot) return;

    let mouseX = 0;
    let mouseY = 0;
    let dotX = 0;
    let dotY = 0;
    let frame = 0;
    let started = false;

    const handleMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // On the first move, start at the mouse (no fly-in from the corner).
      if (!started) {
        started = true;
        dotX = mouseX;
        dotY = mouseY;
        dot.style.opacity = "1";
      }

      const overInteractive = (e.target as Element).closest(INTERACTIVE);
      dot.dataset.active = overInteractive ? "true" : "false";
    };

    const handleLeave = () => {
      dot.style.opacity = "0";
      started = false;
    };

    const tick = () => {
      dotX += (mouseX - dotX) * FOLLOW_SPEED;
      dotY += (mouseY - dotY) * FOLLOW_SPEED;
      dot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", handleLeave);
    frame = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.documentElement.removeEventListener("mouseleave", handleLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    // Outer div: position is driven by JS every frame.
    <div
      ref={dotRef}
      data-active="false"
      aria-hidden="true"
      className="group pointer-events-none fixed left-0 top-0 z-[60] opacity-0 transition-opacity duration-200"
    >
      {/* Inner div: look and hover scale, so CSS and JS never fight over `transform`. */}
      <div className="h-3 w-3 rounded-full border border-white/80 bg-linear-to-br from-secondary via-brand-highlight to-primary shadow-[0_0_12px_var(--secondary)] transition-transform duration-200 group-data-[active=true]:scale-150" />
    </div>
  );
};

export default CustomCursor;
