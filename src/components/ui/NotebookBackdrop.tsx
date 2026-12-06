import React from "react";

interface NotebookBackdropProps {
  /** Opacity class, e.g. "opacity-[0.11]" or "opacity-[0.16]" */
  opacityClass?: string;
  /** Which image to layer softly underneath text */
  src?: string;
  /** Optional subtle edge fade direction */
  fade?: "soft" | "left" | "bottom";
}

export function NotebookBackdrop({
  opacityClass = "opacity-[0.12]",
  src = "/images/notebook-sheet.jpg",
  fade = "soft",
}: NotebookBackdropProps) {
  const maskClass =
    fade === "left"
      ? "[mask-image:linear-gradient(to_right,black_10%,rgba(0,0,0,0.4)_55%,transparent_100%)]"
      : fade === "bottom"
      ? "[mask-image:linear-gradient(to_bottom,black_25%,transparent_100%)]"
      : "[mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_95%)]";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${maskClass}`}
    >
      <img
        src={src}
        alt=""
        className={`h-full w-full object-cover object-center mix-blend-multiply dark:invert dark:mix-blend-screen dark:opacity-[0.07] ${opacityClass}`}
      />
    </div>
  );
}
