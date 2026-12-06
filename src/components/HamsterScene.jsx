import React from "react";

/* A hamster walks in, pulls the lamp cord, the light comes on. Pure SVG and CSS. */
export default function HamsterScene({ done }) {
  return (
    <div className={"scene" + (done ? " done" : "")} aria-hidden="true">
      <svg viewBox="0 0 560 340" className="scene-svg" role="img">
        <defs>
          <linearGradient id="light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe9b8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ffe9b8" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* floor */}
        <line x1="20" y1="286" x2="540" y2="286" className="floor" />

        {/* light cone */}
        <polygon className="light-cone" points="122,132 178,132 262,286 38,286" fill="url(#light)" />

        {/* lamp */}
        <g className="lamp">
          <rect x="147" y="120" width="6" height="166" className="pole" />
          <ellipse cx="150" cy="288" rx="34" ry="6" className="base" />
          <path d="M108 122 L192 122 L172 74 L128 74 Z" className="shade" />
          <circle cx="150" cy="130" r="7" className="bulb" />
        </g>

        {/* cord and ball */}
        <g className="cord">
          <line x1="168" y1="124" x2="168" y2="196" className="cord-line" />
          <circle cx="168" cy="202" r="6" className="cord-ball" />
        </g>

        {/* hamster */}
        <g className="hamster">
          <g className="ham-body">
            <ellipse cx="352" cy="252" rx="46" ry="38" className="fur" />
            <ellipse cx="352" cy="264" rx="30" ry="24" className="belly" />
            <circle cx="318" cy="222" r="30" className="fur" />
            <circle cx="300" cy="198" r="9" className="ear" />
            <circle cx="336" cy="194" r="9" className="ear" />
            <circle cx="306" cy="220" r="4.5" className="eye" />
            <circle cx="330" cy="220" r="4.5" className="eye" />
            <circle cx="316" cy="233" r="3.4" className="nose" />
            <path d="M316 237 q-5 6 -11 4" className="mouth" />
            <line x1="300" y1="231" x2="286" y2="228" className="whisker" />
            <line x1="300" y1="235" x2="286" y2="238" className="whisker" />
            <line x1="330" y1="231" x2="344" y2="228" className="whisker" />
            <line x1="330" y1="235" x2="344" y2="238" className="whisker" />
            <ellipse cx="330" cy="288" rx="14" ry="6" className="paw" />
            <ellipse cx="374" cy="286" rx="13" ry="6" className="paw" />
            {/* the arm that pulls */}
            <g className="arm">
              <path d="M318 252 q-16 -12 -30 -18" className="arm-line" />
              <circle cx="286" cy="232" r="7" className="paw" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
