import React from "react";

export function BrandLogo({
  inverted = false,
  compact = false,
}: {
  inverted?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Custom geometric academic mark — clean Persian calligraphy-inspired Q/K nib + answer bubble */}
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="9"
          fill={inverted ? "#FFFFFF" : "#0F5C52"}
        />
        <path
          d="M11 23.5L15.8 11.5H19.4L24.2 23.5H20.9L19.9 20.8H15.2L14.2 23.5H11ZM16.1 18.2H19L17.55 14.2L16.1 18.2Z"
          fill={inverted ? "#0F5C52" : "#FAF9F6"}
        />
        <circle cx="26.5" cy="10.5" r="2.5" fill="#C85A2B" />
      </svg>

      {!compact && (
        <div className="leading-tight">
          <div
            className={`text-[15px] font-black tracking-tight ${
              inverted ? "text-white" : "text-ink-950"
            }`}
          >
            آقای کنکور
          </div>
          <div
            className={`text-[10.5px] font-medium ${
              inverted ? "text-white/70" : "text-ink-600"
            }`}
          >
            مرجع تست و آزمون‌ساز
          </div>
        </div>
      )}
    </div>
  );
}
