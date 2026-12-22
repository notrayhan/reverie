"use client";

// Clean, perspective eye-level bedroom architecture and furniture in crisp vector
// SVG. Every surface reads from CSS custom properties so genre themes and future
// collectible reskins (turntable colors, CRT casing, rug, sky) only swap tokens.
export default function RoomSceneSvg({ playing }: { playing: boolean }) {
  return (
    <svg
      className="room-svg"
      viewBox="0 0 1200 750"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="wallBackGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--wall-top)" />
          <stop offset="100%" stopColor="var(--wall-bottom)" />
        </linearGradient>
        <linearGradient id="wallSideGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--wall-side-deep)" />
          <stop offset="100%" stopColor="var(--wall-side)" />
        </linearGradient>
        <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--floor-top)" />
          <stop offset="100%" stopColor="var(--floor-bottom)" />
        </linearGradient>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--sky-top)" />
          <stop offset="56%" stopColor="var(--sky-mid)" />
          <stop offset="100%" stopColor="var(--sky-bottom)" />
        </linearGradient>
        <linearGradient id="deskTopGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--desk-back)" />
          <stop offset="100%" stopColor="var(--desk-top)" />
        </linearGradient>
        <linearGradient id="windowRayGrad" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="var(--sky-bottom)" stopOpacity="0.24" />
          <stop offset="100%" stopColor="var(--sky-bottom)" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="lampPoolGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0.34" />
          <stop offset="55%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0.1" />
          <stop offset="100%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="artWashGrad" cx="30%" cy="52%" r="52%">
          <stop offset="0%" stopColor="var(--wall-live, transparent)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      {/* Back wall and perspective side walls for real room depth */}
      <rect x="0" y="0" width="1200" height="535" fill="url(#wallBackGrad)" />
      <polygon points="0,0 105,65 105,535 0,610" fill="url(#wallSideGrad)" />
      <polygon points="1200,0 1110,65 1110,535 1200,610" fill="var(--wall-side-deep)" opacity="0.75" />

      {/* Ceiling angle line and subtle wall baseboard */}
      <polyline points="0,0 105,65 1110,65 1200,0" fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="3" />
      <line x1="105" y1="65" x2="105" y2="535" stroke="rgba(0,0,0,0.22)" strokeWidth="2" />
      <line x1="1110" y1="65" x2="1110" y2="535" stroke="rgba(0,0,0,0.22)" strokeWidth="2" />
      <rect x="105" y="515" width="1005" height="20" fill="var(--wood-dark)" />
      <polygon points="0,586 105,515 105,535 0,610" fill="var(--wood-shadow)" />
      <polygon points="1110,515 1200,586 1200,610 1110,535" fill="var(--wood-shadow)" />

      {/* Perspective floor planks and cozy rug edge */}
      <polygon points="0,610 105,535 1110,535 1200,610 1200,750 0,750" fill="url(#floorGrad)" />
      <g stroke="rgba(0,0,0,0.22)" strokeWidth="1.5">
        <line x1="250" y1="535" x2="130" y2="750" />
        <line x1="430" y1="535" x2="380" y2="750" />
        <line x1="605" y1="535" x2="605" y2="750" />
        <line x1="780" y1="535" x2="830" y2="750" />
        <line x1="960" y1="535" x2="1080" y2="750" />
      </g>
      <polygon points="90,665 390,645 435,750 25,750" fill="var(--rug-main)" opacity="0.88" />
      <polygon points="108,676 376,659 415,750 50,750" fill="none" stroke="var(--rug-trim)" strokeWidth="3" />

      {/* Window on the back-left wall with recessed sill and curtains */}
      <g>
        <rect x="150" y="102" width="240" height="236" rx="6" fill="var(--wood-dark)" />
        <rect x="166" y="118" width="208" height="202" rx="3" fill="url(#skyGrad)" />
        {/* Soft dusk clouds */}
        <path d="M166 250 q40 -14 82 2 t76 -4 q24 -6 50 4 v68 h-208 z" fill="var(--sky-bottom)" opacity="0.28" />
        <circle cx="322" cy="166" r="18" fill="var(--ink)" opacity="0.72" />
        {/* Mullions */}
        <rect x="266" y="118" width="8" height="202" fill="var(--wood-dark)" />
        <rect x="166" y="218" width="208" height="10" fill="var(--wood-dark)" />
        {/* Deep wooden windowsill */}
        <polygon points="136,334 404,334 412,350 128,350" fill="var(--wood-mid)" />
        <rect x="128" y="350" width="284" height="10" rx="2" fill="var(--wood-shadow)" />
        {/* Curtain rod and draped panels */}
        <rect x="114" y="88" width="312" height="7" rx="3.5" fill="var(--wood-shadow)" />
        <circle cx="114" cy="91.5" r="7" fill="var(--brass)" />
        <circle cx="426" cy="91.5" r="7" fill="var(--brass)" />
        <path d="M124 95 h56 l-10 156 q-12 72 -4 148 h-46 q10 -90 4 -152 z" fill="var(--curtain)" opacity="0.95" />
        <path d="M360 95 h56 l-4 152 q-6 62 4 152 h-46 q8 -76 -4 -148 z" fill="var(--curtain)" opacity="0.95" />
        <path d="M148 95 v298 M160 95 v220 M380 95 v220 M392 95 v298" stroke="rgba(0,0,0,0.16)" strokeWidth="2" />
      </g>

      {/* Diagonal window light spill */}
      <polygon points="166,320 374,320 610,550 180,550" fill="url(#windowRayGrad)" />

      {/* Midground floating wall shelf + colorful vinyl records */}
      <g>
        <ellipse cx="695" cy="306" rx="185" ry="14" fill="rgba(0,0,0,0.28)" />
        {/* Vinyl jackets and spines */}
        <g>
          <rect x="572" y="182" width="14" height="92" rx="2" fill="var(--spine-1)" />
          <rect x="588" y="170" width="16" height="104" rx="2" fill="var(--spine-2)" />
          <rect x="606" y="186" width="12" height="88" rx="2" fill="var(--spine-3)" />
          <rect x="620" y="174" width="18" height="100" rx="2" fill="var(--spine-4)" />
          <rect x="640" y="178" width="14" height="96" rx="2" fill="var(--spine-5)" />
          <rect x="656" y="168" width="16" height="106" rx="2" fill="var(--spine-1)" />
          <rect x="674" y="184" width="13" height="90" rx="2" fill="var(--spine-3)" />
          <rect x="689" y="172" width="15" height="102" rx="2" fill="var(--spine-2)" />
          {/* Slightly leaning front sleeve */}
          <polygon points="708,176 742,172 752,274 714,274" fill="var(--spine-4)" />
          <circle cx="729" cy="216" r="10" fill="rgba(242,233,221,0.35)" />
        </g>
        {/* Wooden shelf plank (3D top edge + front lip) */}
        <polygon points="502,272 872,272 886,282 488,282" fill="var(--wood-mid)" />
        <rect x="488" y="282" width="398" height="16" rx="3" fill="var(--wood-dark)" />
      </g>

      {/* Ambient album-art color wash */}
      <rect x="0" y="0" width="1200" height="750" fill="url(#artWashGrad)" />

      {/* Foreground wide wooden desk */}
      <g>
        {/* Desk legs & under-shadow */}
        <polygon points="90,628 1110,628 1150,750 50,750" fill="rgba(0,0,0,0.3)" />
        <rect x="92" y="616" width="38" height="134" fill="var(--wood-shadow)" />
        <rect x="1070" y="616" width="38" height="134" fill="var(--wood-shadow)" />
        {/* Desk top perspective slab */}
        <polygon points="58,488 1142,488 1200,602 0,602" fill="url(#deskTopGrad)" />
        <g stroke="rgba(0,0,0,0.1)" strokeWidth="1.5">
          <line x1="34" y1="534" x2="1166" y2="534" />
          <line x1="16" y1="570" x2="1184" y2="570" />
        </g>
        {/* Front beveled lip */}
        <rect x="0" y="602" width="1200" height="24" fill="var(--wood-dark)" />
        <line x1="0" y1="602" x2="1200" y2="602" stroke="rgba(255,240,215,0.12)" strokeWidth="2" />
      </g>

      {/* Warm brass desk lamp casting golden pool across the left foreground */}
      <g>
        <ellipse cx="268" cy="542" rx="220" ry="96" fill="url(#lampPoolGrad)" />
        <ellipse cx="144" cy="518" rx="34" ry="10" fill="var(--brass-dark)" />
        <rect x="139" y="458" width="10" height="60" rx="4" fill="var(--brass)" />
        <line x1="144" y1="458" x2="188" y2="412" stroke="var(--brass)" strokeWidth="8" strokeLinecap="round" />
        <polygon points="164,404 222,392 246,438 158,448" fill="var(--brass)" />
        <ellipse cx="202" cy="443" rx="44" ry="10" fill="var(--lamp-live, var(--lamp-theme))" opacity="0.92" />
        <ellipse cx="202" cy="443" rx="18" ry="6" fill="#fff6df" opacity="0.95" />
      </g>

      {/* Left foreground: reskinnable vintage turntable sitting solidly on the desk */}
      <g className="svg-turntable">
        {/* Grounded contact shadow */}
        <polygon points="164,578 446,578 468,592 146,592" fill="rgba(0,0,0,0.42)" />
        {/* Wooden plinth (side + front + top perspective) */}
        <polygon points="184,504 426,504 456,554 156,554" fill="var(--turntable-top)" />
        <rect x="156" y="554" width="300" height="24" rx="3" fill="var(--turntable-body)" />
        <line x1="156" y1="554" x2="456" y2="554" stroke="var(--turntable-trim)" strokeWidth="2" />
        {/* Rubber feet */}
        <rect x="174" y="578" width="24" height="7" rx="3" fill="#181214" />
        <rect x="414" y="578" width="24" height="7" rx="3" fill="#181214" />
        {/* Brushed platter + dark grooved vinyl record */}
        <ellipse cx="288" cy="527" rx="94" ry="26" fill="#8b837d" />
        <ellipse cx="288" cy="524" rx="90" ry="24" fill="var(--vinyl-color)" />
        <ellipse cx="288" cy="524" rx="70" ry="18" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
        <ellipse cx="288" cy="524" rx="50" ry="13" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
        <ellipse
          cx="288"
          cy="524"
          rx="27"
          ry="7.5"
          fill="var(--vinyl-label-color)"
          className={playing ? "svg-vinyl-label is-playing" : "svg-vinyl-label"}
        />
        <ellipse cx="288" cy="524" rx="4" ry="1.4" fill="#181214" />
        {/* Tonearm pivot & silver arm */}
        <ellipse cx="406" cy="516" rx="14" ry="6" fill="#463d40" />
        <line x1="406" y1="514" x2="348" y2="531" stroke="#cfc6bf" strokeWidth="4" strokeLinecap="round" />
        <rect x="336" y="529" width="16" height="5" rx="2" fill="#2c2528" transform="rotate(-12 344 531)" />
        {/* Power dot & pitch slider */}
        <circle cx="184" cy="542" r="4" fill={playing ? "var(--lamp-live, var(--lamp-theme))" : "#5a4d50"} />
        <rect x="404" y="534" width="24" height="10" rx="2" fill="#2c2528" />
        <rect x="412" y="536" width="8" height="6" rx="1" fill="#cfc6bf" />
      </g>

      {/* Right foreground: reskinnable retro CRT monitor sitting on the desk */}
      <g className="svg-computer">
        {/* Grounded desk shadow */}
        <ellipse cx="944" cy="574" rx="136" ry="18" fill="rgba(0,0,0,0.44)" />
        {/* Pedestal stand */}
        <polygon points="886,536 1002,536 1020,564 868,564" fill="var(--crt-shadow)" />
        <rect x="868" y="564" width="152" height="12" rx="4" fill="var(--crt-bezel)" />
        {/* Side depth shell (gives 3D mass while keeping front glass flat!) */}
        <polygon points="790,312 818,296 1084,296 1084,518 1060,538 790,538" fill="var(--crt-shadow)" />
        {/* Front flat CRT bezel */}
        <rect x="790" y="312" width="276" height="226" rx="18" fill="var(--crt-case)" stroke="var(--crt-bezel)" strokeWidth="4" />
        {/* Recessed screen frame backing */}
        <rect x="814" y="336" width="228" height="170" rx="10" fill="#14100f" />
        {/* Tiny power LED */}
        <circle cx="1028" cy="522" r="4" fill="var(--teal)" />
        <rect x="980" y="519" width="32" height="5" rx="2" fill="var(--crt-shadow)" opacity="0.6" />
      </g>
    </svg>
  );
}
