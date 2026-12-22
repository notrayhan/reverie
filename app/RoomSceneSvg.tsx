"use client";

// Soft, warm study-desk bedroom in crisp rounded vector SVG.
// Every surface reads from CSS custom properties so genre themes and future
// collectible reskins (turntable colors, CRT casing, desk mat, rug, sky) swap
// cleanly with zero SVG duplication.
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
        <radialGradient id="wallWarmBounce" cx="42%" cy="62%" r="60%">
          <stop offset="0%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0.15" />
          <stop offset="60%" stopColor="var(--wall-top)" stopOpacity="0.04" />
          <stop offset="100%" stopColor="var(--wall-side-deep)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="roomVignette" cx="50%" cy="48%" r="72%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#120b0c" stopOpacity="0.46" />
        </radialGradient>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--sky-top)" />
          <stop offset="52%" stopColor="var(--sky-mid)" />
          <stop offset="100%" stopColor="var(--sky-bottom)" />
        </linearGradient>
        <linearGradient id="deskTopGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--desk-back)" />
          <stop offset="100%" stopColor="var(--desk-top)" />
        </linearGradient>
        <linearGradient id="windowRayGrad" x1="0.15" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="var(--sky-bottom)" stopOpacity="0.22" />
          <stop offset="65%" stopColor="var(--sky-mid)" stopOpacity="0.06" />
          <stop offset="100%" stopColor="var(--sky-bottom)" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="lampHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0.28" />
          <stop offset="48%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0.09" />
          <stop offset="100%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff1cf" stopOpacity="0.62" />
          <stop offset="40%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="deskPoolGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0.22" />
          <stop offset="55%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0.06" />
          <stop offset="100%" stopColor="var(--lamp-live, var(--lamp-theme))" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="contactShadowGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#140c0a" stopOpacity="0.46" />
          <stop offset="65%" stopColor="#140c0a" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#140c0a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="underDeskShadowGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#120b09" stopOpacity="0.48" />
          <stop offset="65%" stopColor="#120b09" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#120b09" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="shelfShadowGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#160d0b" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#160d0b" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="artWashGrad" cx="28%" cy="54%" r="52%">
          <stop offset="0%" stopColor="var(--wall-live, transparent)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <clipPath id="windowPaneClip">
          <rect x="132" y="114" width="220" height="222" rx="14" />
        </clipPath>
      </defs>

      {/* Soft warm room wall (no harsh box seams!) */}
      <rect x="0" y="0" width="1200" height="585" fill="url(#wallBackGrad)" />
      <rect x="0" y="0" width="1200" height="585" fill="url(#wallWarmBounce)" />
      {/* Subtle warm wainscoting lower wall & rounded molding rail */}
      <rect x="0" y="420" width="1200" height="165" fill="var(--wall-wainscot)" opacity="0.52" />
      <rect x="0" y="414" width="1200" height="8" rx="4" fill="var(--wood-dark)" opacity="0.7" />
      {/* Subtle curved corner shadows instead of razor-sharp polygon edges */}
      <rect x="0" y="0" width="90" height="585" fill="var(--wall-side-deep)" opacity="0.32" />
      <rect x="1110" y="0" width="90" height="585" fill="var(--wall-side-deep)" opacity="0.36" />

      {/* Warm wood floor below the study desk */}
      <rect x="0" y="585" width="1200" height="165" fill="var(--floor-bottom)" />
      <rect x="0" y="585" width="1200" height="46" fill="var(--floor-top)" opacity="0.45" />
      {/* Soft rounded rug edge */}
      <rect x="82" y="646" width="380" height="118" rx="22" fill="var(--rug-main)" opacity="0.88" />
      <rect x="102" y="662" width="340" height="92" rx="16" fill="none" stroke="var(--rug-trim)" strokeWidth="3" strokeDasharray="10 6" />

      {/* Recessed rounded dusk window on the left with soft curtains */}
      <g>
        {/* Outer soft frame */}
        <rect x="114" y="96" width="256" height="258" rx="22" fill="var(--wood-dark)" />
        {/* Sky inside rounded clip */}
        <g clipPath="url(#windowPaneClip)">
          <rect x="132" y="114" width="220" height="222" fill="url(#skyGrad)" />
          {/* Soft layered twilight clouds */}
          <ellipse cx="185" cy="274" rx="76" ry="26" fill="var(--sky-bottom)" opacity="0.34" />
          <ellipse cx="288" cy="264" rx="88" ry="30" fill="var(--sky-bottom)" opacity="0.28" />
          <ellipse cx="236" cy="296" rx="120" ry="32" fill="var(--sky-bottom)" opacity="0.24" />
          {/* Soft moon + warm glow */}
          <circle cx="302" cy="166" r="30" fill="#fff2d6" opacity="0.16" />
          <circle cx="302" cy="166" r="15" fill="#fdf1d6" opacity="0.88" />
          {/* Cozy window panes */}
          <rect x="238" y="114" width="8" height="222" fill="var(--wood-dark)" />
          <rect x="132" y="220" width="220" height="10" fill="var(--wood-dark)" />
        </g>
        {/* Rounded wooden windowsill */}
        <rect x="100" y="340" width="284" height="22" rx="11" fill="var(--wood-mid)" />
        <rect x="106" y="354" width="272" height="10" rx="5" fill="var(--wood-shadow)" opacity="0.7" />
        {/* Curtain rod + soft billowing draped curtains */}
        <rect x="88" y="84" width="308" height="9" rx="4.5" fill="var(--wood-shadow)" />
        <circle cx="88" cy="88.5" r="8" fill="var(--brass)" />
        <circle cx="396" cy="88.5" r="8" fill="var(--brass)" />
        <path
          d="M98 92 C122 92 146 92 154 96 C152 156 140 202 136 254 C144 300 148 344 140 398 C126 408 102 406 94 396 C90 330 96 244 92 162 C91 124 92 100 98 92 Z"
          fill="var(--curtain)"
          opacity="0.96"
        />
        <path
          d="M386 92 C362 92 338 92 330 96 C332 156 344 202 348 254 C340 300 336 344 344 398 C358 408 382 406 390 396 C394 330 388 244 392 162 C393 124 392 100 386 92 Z"
          fill="var(--curtain)"
          opacity="0.96"
        />
        {/* Soft curtain fold curves + rounded tiebacks */}
        <path d="M118 96 C122 180 112 290 114 396" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="3" strokeLinecap="round" />
        <path d="M366 96 C362 180 372 290 370 396" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="3" strokeLinecap="round" />
        <rect x="92" y="250" width="46" height="9" rx="4.5" fill="var(--brass-dark)" opacity="0.72" />
        <rect x="346" y="250" width="46" height="9" rx="4.5" fill="var(--brass-dark)" opacity="0.72" />
      </g>

      {/* Soft diffused window light spill (pure gradient, no blur filter cost) */}
      <path d="M142 352 L344 352 L575 510 L145 510 Z" fill="url(#windowRayGrad)" />

      {/* Warm fairy string light pinned from curtain rod to wall hook */}
      <g>
        <path d="M396 89 Q500 134 590 116 Q720 144 854 114" fill="none" stroke="rgba(45, 32, 26, 0.72)" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="854" cy="114" r="4" fill="var(--brass)" />
        {[
          [432, 102],
          [482, 115],
          [534, 119],
          [588, 116],
          [648, 125],
          [712, 129],
          [774, 125],
          [828, 119],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <rect x={cx - 2} y={cy} width="4" height="5" rx="1" fill="var(--wood-shadow)" />
            <circle cx={cx} cy={cy + 7} r="14" fill="url(#bulbGlow)" />
            <circle cx={cx} cy={cy + 7} r="3.5" fill="#fff3d1" opacity="0.92" />
          </g>
        ))}
      </g>

      {/* Midground floating wooden shelf with rounded brackets & vinyl collection */}
      <g>
        <rect x="498" y="278" width="398" height="32" rx="10" fill="url(#shelfShadowGrad)" />
        {/* Curved wooden brackets */}
        <path d="M558 276 h14 v24 q-2 10 -14 14 z" fill="var(--wood-shadow)" />
        <path d="M812 276 h14 v24 q-2 10 -14 14 z" fill="var(--wood-shadow)" />
        {/* Rounded vinyl spines & sleeves */}
        <g>
          <rect x="572" y="182" width="17" height="84" rx="5" fill="var(--spine-1)" />
          <rect x="591" y="170" width="19" height="96" rx="5" fill="var(--spine-2)" />
          <rect x="612" y="186" width="15" height="80" rx="4" fill="var(--spine-3)" />
          <rect x="629" y="174" width="21" height="92" rx="5" fill="var(--spine-4)" />
          <rect x="652" y="178" width="17" height="88" rx="5" fill="var(--spine-5)" />
          <rect x="671" y="168" width="19" height="98" rx="5" fill="var(--spine-1)" />
          <rect x="692" y="182" width="16" height="84" rx="4" fill="var(--spine-3)" />
          <rect x="710" y="172" width="18" height="94" rx="5" fill="var(--spine-2)" />
          {/* Leaning rounded record jacket */}
          <rect x="734" y="174" width="46" height="92" rx="6" fill="var(--spine-4)" transform="rotate(9 757 266)" />
          <circle cx="755" cy="216" r="11" fill="rgba(242,233,221,0.34)" transform="rotate(9 757 266)" />
          {/* Subtle spine label ticks */}
          <rect x="595" y="188" width="11" height="4" rx="2" fill="rgba(255,248,236,0.38)" />
          <rect x="634" y="192" width="11" height="4" rx="2" fill="rgba(255,248,236,0.38)" />
          <rect x="675" y="186" width="11" height="4" rx="2" fill="rgba(255,248,236,0.38)" />
        </g>
        {/* Soft rounded shelf plank */}
        <rect x="492" y="260" width="406" height="22" rx="9" fill="var(--wood-mid)" />
        <rect x="496" y="272" width="398" height="12" rx="6" fill="var(--wood-dark)" opacity="0.72" />
      </g>

      {/* Cozy study corkboard with pinned rounded notes & polaroids on wall center */}
      <g transform="translate(0, -18)">
        <rect x="428" y="328" width="214" height="120" rx="14" fill="url(#shelfShadowGrad)" />
        <rect x="424" y="318" width="214" height="120" rx="14" fill="var(--wood-mid)" />
        <rect x="436" y="330" width="190" height="96" rx="10" fill="var(--cork)" />
        {/* Warm sticky note */}
        <rect x="454" y="346" width="54" height="50" rx="6" fill="#efd29b" transform="rotate(-4 481 372)" />
        <circle cx="481" cy="352" r="4" fill="#c7756a" />
        {/* Soft rounded polaroid */}
        <g transform="rotate(3 546 376)">
          <rect x="520" y="343" width="52" height="60" rx="5" fill="#f3eadf" />
          <rect x="525" y="348" width="42" height="38" rx="3" fill="var(--sky-mid)" opacity="0.82" />
          <circle cx="546" cy="364" r="8" fill="var(--sky-bottom)" opacity="0.72" />
          <circle cx="546" cy="347" r="3.5" fill="#7fae9e" />
        </g>
        {/* Small card note */}
        <rect x="580" y="354" width="36" height="44" rx="5" fill="#d9c6c4" transform="rotate(-5 598 376)" />
        <circle cx="598" cy="359" r="3.5" fill="#e0b264" />
        <line x1="586" y1="368" x2="608" y2="368" stroke="rgba(45,32,30,0.35)" strokeWidth="2.5" strokeLinecap="round" transform="rotate(-5 598 376)" />
        <line x1="586" y1="378" x2="604" y2="378" stroke="rgba(45,32,30,0.28)" strokeWidth="2.5" strokeLinecap="round" transform="rotate(-5 598 376)" />
      </g>

      {/* Upper-right display ledge for real front-facing album covers */}
      <g>
        <rect x="922" y="218" width="214" height="22" rx="8" fill="url(#shelfShadowGrad)" />
        <rect x="916" y="204" width="224" height="16" rx="7" fill="var(--wood-mid)" />
        <rect x="920" y="212" width="216" height="8" rx="4" fill="var(--wood-dark)" opacity="0.7" />
      </g>

      {/* Ambient live album-art tint wash */}
      <rect x="0" y="0" width="1200" height="750" fill="url(#artWashGrad)" />

      {/* Warm rounded foreground study desk */}
      <g>
        {/* Soft natural shadow falling beneath the desk lip */}
        <rect x="4" y="608" width="1192" height="58" fill="url(#underDeskShadowGrad)" />
        {/* Rounded sturdy walnut legs */}
        <rect x="86" y="598" width="42" height="156" rx="8" fill="var(--wood-shadow)" />
        <rect x="1072" y="598" width="42" height="156" rx="8" fill="var(--wood-shadow)" />
        {/* Desk top with gentle rounded silhouette */}
        <path
          d="M46 474 Q54 468 68 468 L1132 468 Q1146 468 1154 474 L1194 574 Q1200 594 1180 594 L20 594 Q0 594 6 574 Z"
          fill="url(#deskTopGrad)"
        />
        {/* Soft subtle wood grain lines */}
        <path d="M56 512 Q340 506 620 514 T1144 510" fill="none" stroke="rgba(40,22,14,0.12)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M26 556 Q410 548 760 558 T1176 554" fill="none" stroke="rgba(40,22,14,0.1)" strokeWidth="2.5" strokeLinecap="round" />
        {/* Rounded beveled front lip + warm top highlight */}
        <rect x="4" y="582" width="1192" height="30" rx="12" fill="var(--wood-dark)" />
        <line x1="22" y1="585" x2="1178" y2="585" stroke="rgba(255,235,205,0.16)" strokeWidth="2.5" strokeLinecap="round" />

        {/* Cozy felt study desk mat under the CRT, keyboard, mouse, & mug */}
        <rect x="556" y="514" width="564" height="68" rx="22" fill="var(--desk-mat)" opacity="0.72" />
        <rect x="564" y="520" width="548" height="56" rx="17" fill="none" stroke="rgba(242,233,221,0.12)" strokeWidth="1.5" strokeDasharray="6 6" />
      </g>

      {/* Cozy stack of study notebooks beside the mat */}
      <g>
        <rect x="488" y="544" width="84" height="16" rx="6" fill="#708275" />
        <rect x="492" y="548" width="76" height="8" rx="3" fill="#efe6d5" opacity="0.55" />
        <rect x="496" y="528" width="74" height="16" rx="6" fill="#bd7d6a" />
        <rect x="500" y="532" width="66" height="8" rx="3" fill="#efe6d5" opacity="0.55" />
      </g>

      {/* Cozy retro bookshelf speaker tucked cleanly on the right corner of desk */}
      <g>
        <ellipse cx="1136" cy="542" rx="38" ry="8" fill="url(#contactShadowGrad)" />
        <rect x="1104" y="424" width="66" height="114" rx="12" fill="var(--wood-mid)" />
        <rect x="1110" y="430" width="54" height="102" rx="8" fill="var(--wood-dark)" opacity="0.88" />
        <circle cx="1137" cy="456" r="11" fill="#2c2122" stroke="rgba(255,240,215,0.16)" strokeWidth="1.5" />
        <circle cx="1137" cy="456" r="4" fill="var(--brass-dark)" opacity="0.7" />
        <circle cx="1137" cy="500" r="20" fill="#241a1b" stroke="rgba(255,240,215,0.16)" strokeWidth="2" />
        <circle cx="1137" cy="500" r="7" fill="#3a2c2b" />
      </g>

      {/* Resting studio headphones on left front desk edge */}
      <g>
        <ellipse cx="104" cy="566" rx="36" ry="8" fill="url(#contactShadowGrad)" />
        <path d="M78 552 C74 522 128 522 128 552" fill="none" stroke="#3b2f2e" strokeWidth="7" strokeLinecap="round" />
        <rect x="70" y="544" width="16" height="24" rx="7" fill="#5e4942" />
        <rect x="118" y="544" width="16" height="24" rx="7" fill="#5e4942" />
        <rect x="72" y="548" width="5" height="16" rx="2.5" fill="var(--brass-dark)" opacity="0.75" />
        <rect x="127" y="548" width="5" height="16" rx="2.5" fill="var(--brass-dark)" opacity="0.75" />
      </g>

      {/* Soft rounded mushroom/architect desk lamp casting golden warmth */}
      <g>
        <ellipse cx="264" cy="526" rx="250" ry="118" fill="url(#deskPoolGrad)" />
        <circle cx="176" cy="410" r="96" fill="url(#lampHalo)" />
        {/* Rounded brass base & curved neck */}
        <ellipse cx="132" cy="510" rx="36" ry="12" fill="var(--brass-dark)" />
        <ellipse cx="132" cy="506" rx="30" ry="9" fill="var(--brass)" />
        <path d="M132 504 C128 452 138 398 182 394" fill="none" stroke="var(--brass)" strokeWidth="10" strokeLinecap="round" />
        {/* Soft rounded dome shade */}
        <path d="M140 426 C140 384 224 384 226 426 Q183 438 140 426 Z" fill="var(--brass)" />
        <ellipse cx="183" cy="426" rx="41" ry="10" fill="var(--lamp-live, var(--lamp-theme))" opacity="0.94" />
        <ellipse cx="183" cy="426" rx="20" ry="5.5" fill="#fff7e2" opacity="0.95" />
      </g>

      {/* Left foreground: soft rounded reskinnable vinyl turntable on desk */}
      <g className="svg-turntable">
        <ellipse cx="318" cy="577" rx="168" ry="14" fill="url(#contactShadowGrad)" />
        {/* Rounded wooden plinth */}
        <rect x="160" y="504" width="296" height="68" rx="14" fill="var(--turntable-body)" />
        <rect x="160" y="496" width="296" height="50" rx="14" fill="var(--turntable-top)" />
        <line x1="176" y1="545" x2="440" y2="545" stroke="var(--turntable-trim)" strokeWidth="2" opacity="0.7" strokeLinecap="round" />
        {/* Rounded rubber feet */}
        <rect x="180" y="568" width="28" height="10" rx="5" fill="#1e1718" />
        <rect x="408" y="568" width="28" height="10" rx="5" fill="#1e1718" />
        {/* Brushed platter + grooved vinyl record */}
        <ellipse cx="288" cy="522" rx="94" ry="23" fill="#9a9088" />
        <ellipse cx="288" cy="519" rx="90" ry="21" fill="var(--vinyl-color)" />
        <ellipse cx="288" cy="519" rx="70" ry="16" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1.5" />
        <ellipse cx="288" cy="519" rx="50" ry="11.5" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1.5" />
        <ellipse
          cx="288"
          cy="519"
          rx="27"
          ry="7"
          fill="var(--vinyl-label-color)"
          className={playing ? "svg-vinyl-label is-playing" : "svg-vinyl-label"}
        />
        <ellipse cx="288" cy="519" rx="4" ry="1.3" fill="#1a1414" />
        {/* Curved S-tonearm */}
        <ellipse cx="408" cy="510" rx="14" ry="6" fill="#524646" />
        <path d="M408 509 C390 508 380 520 352 524" fill="none" stroke="#dbd1c7" strokeWidth="4" strokeLinecap="round" />
        <rect x="336" y="521" width="18" height="6" rx="3" fill="#2c2424" transform="rotate(-10 345 524)" />
        {/* Rounded power LED & pitch knob */}
        <circle cx="188" cy="534" r="4.5" fill={playing ? "var(--lamp-live, var(--lamp-theme))" : "#665552"} />
        <rect x="404" y="528" width="26" height="10" rx="5" fill="#2e2524" />
        <circle cx="416" cy="533" r="4" fill="#dbd1c7" />
      </g>

      {/* Right foreground: friendly rounded retro CRT monitor (exact glass rect preserved!) */}
      <g className="svg-computer">
        {/* Mouse cord tucked behind the CRT housing */}
        <path d="M1071 555 C1078 542 1084 532 1076 512" fill="none" stroke="var(--crt-shadow)" strokeWidth="2.5" strokeLinecap="round" opacity="0.72" />
        <ellipse cx="944" cy="548" rx="126" ry="11" fill="url(#contactShadowGrad)" />
        {/* Soft rounded pedestal (tucked slightly higher to make room for keyboard/mouse) */}
        <rect x="892" y="528" width="96" height="18" rx="8" fill="var(--crt-shadow)" />
        <rect x="866" y="538" width="148" height="12" rx="6" fill="var(--crt-bezel)" />
        {/* Rounded 3D side housing */}
        <rect x="802" y="298" width="286" height="236" rx="32" fill="var(--crt-shadow)" />
        {/* Soft rounded front CRT bezel */}
        <rect x="786" y="308" width="284" height="232" rx="30" fill="var(--crt-case)" stroke="var(--crt-bezel)" strokeWidth="4" />
        {/* Inner soft lip */}
        <rect x="806" y="328" width="244" height="186" rx="18" fill="var(--crt-bezel)" opacity="0.45" />
        {/* Exact flat screen backing (814, 336, 228x170, rx=14) matching CSS snap! */}
        <rect x="814" y="336" width="228" height="170" rx="14" fill="#14100f" />
        {/* Cozy amber/teal power LED & rounded vent pill */}
        <circle cx="1028" cy="522" r="4.5" fill="var(--teal)" />
        <rect x="978" y="519" width="34" height="6" rx="3" fill="var(--crt-shadow)" opacity="0.55" />

        {/* Retro rounded mechanical keyboard on desk mat */}
        <ellipse cx="942" cy="576" rx="98" ry="8" fill="url(#contactShadowGrad)" />
        <path d="M852 552 L1026 552 Q1034 552 1036 560 L1040 572 Q1041 577 1033 577 L845 577 Q837 577 838 572 L842 560 Q844 552 852 552 Z" fill="var(--crt-bezel)" />
        <path d="M854 551 L1024 551 Q1031 551 1033 557 L1036 566 Q1037 570 1030 570 L848 570 Q841 570 842 566 L845 557 Q847 551 854 551 Z" fill="var(--crt-case)" />
        {/* Rounded keycap rows */}
        <g fill="var(--crt-shadow)" opacity="0.34">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
            <rect key={`r1-${i}`} x={858 + i * 15} y={554} width={11} height={4} rx={1.5} />
          ))}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
            <rect key={`r2-${i}`} x={854 + i * 15.6} y={560} width={11.5} height={4} rx={1.5} />
          ))}
          <rect x={854} y={565.5} width={22} height={3.5} rx={1.5} />
          <rect x={884} y={565.5} width={96} height={3.5} rx={1.5} />
          <rect x={988} y={565.5} width={34} height={3.5} rx={1.5} />
        </g>
        {/* Retro rounded mouse beside keyboard */}
        <ellipse cx="1072" cy="576" rx="22" ry="7" fill="url(#contactShadowGrad)" />
        <ellipse cx="1071" cy="566" rx="18" ry="10" fill="var(--crt-bezel)" />
        <ellipse cx="1071" cy="564" rx="17" ry="9" fill="var(--crt-case)" />
        <line x1="1071" y1="556" x2="1071" y2="564" stroke="var(--crt-shadow)" strokeWidth="1.5" opacity="0.5" strokeLinecap="round" />
        <ellipse cx="1071" cy="560" rx="2.2" ry="3" fill="var(--crt-shadow)" opacity="0.45" />
      </g>

      {/* Gentle edge vignette to pull the eye warmly onto the study desk */}
      <rect x="0" y="0" width="1200" height="750" fill="url(#roomVignette)" />
    </svg>
  );
}
