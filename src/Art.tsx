export function Landscape() {
  return (
    <svg
      className="land"
      viewBox="0 0 720 300"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden
    >
      <defs>
        <g id="tree">
          <path d="M0 0l-14 32h6l-12 21h8l-15 26h54L12 53h8L8 32h6Z" />
        </g>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#80dfd4" />
          <stop offset="1" stopColor="#fff5bf" />
        </linearGradient>
        <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".7" fill="#16352d" opacity=".22" />
        </pattern>
      </defs>
      <path fill="url(#sky)" d="M0 0h720v300H0z" />
      <circle cx="338" cy="101" r="63" fill="#ffda59" />
      <path
        fill="#ffffec"
        d="M104 95q6-15 26-15a30 30 0 0159-3q24-9 37 18ZM583 111q4-11 20-12a29 29 0 0156-5q26-7 35 17ZM256 126q8-11 20-11q21-36 46 0q20-2 23 11Z"
      />
      <path
        fill="#5bbda6"
        d="M0 210L218 143l46 17 89-58 118 92 190-70 59 22v154H0"
      />
      <path fill="#239b86" d="M0 154Q130 113 323 192T720 132V300H0" />
      <path fill="#11766a" d="M0 250Q275 224 473 172T720 201V300H0" />
      {[198, 242, 270, 308, 638, 667, 709].map((x, i) => (
        <use
          key={x}
          href="#tree"
          fill="#096556"
          transform={`translate(${x} ${[147, 117, 156, 182, 133, 85, 54][i]}) scale(${[1, 1.5, 1.2, 0.7, 1.3, 1.9, 2.4][i]})`}
        />
      ))}
      <path fill="#83d576" d="M0 180Q200 178 395 221T720 185V300H0" />
      <path fill="#42b576" d="M0 300Q390 133 720 259V300" />
      <path fill="#087558" d="M0 237Q223 186 429 271Q608 237 720 258V300H0" />
      <path fill="url(#dots)" d="M0 220Q421 182 720 230V300H0" />
      <ellipse
        cx="474"
        cy="265"
        rx="143"
        ry="12"
        fill="#073f36"
        opacity=".65"
      />
      <g
        stroke="#142f2d"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path fill="#f1ac58" d="M437 179l-46 85h19l48-78 62 80h20l-56-102Z" />
        <g transform="translate(458 144) rotate(12) scale(.93 1)">
          <circle cx="16" r="103" fill="#b53931" />
          {[103, 81, 60, 39, 19].map((r, i) => (
            <circle
              key={r}
              r={r}
              fill={i % 2 ? '#fff9e6' : '#ff5949'}
              strokeWidth={i ? 3 : 5}
            />
          ))}
        </g>
        <path strokeWidth="10" d="M458 144L606 40" />
        <path stroke="#fff4cc" strokeWidth="3" d="M458 143L606 39" />
        <path
          fill="#ffd33d"
          d="M556 102l5-32 48-33-4 30 32 6-48 32Z"
          transform="translate(0 -10)"
          strokeWidth="4"
        />
        <path d="M557 92l53-37" strokeWidth="4" />
        <path
          fill="none"
          strokeWidth="3"
          d="M247 51q8-3 15 5 2-9 12-10M283 31q6-2 11 4 2-7 9-7"
        />
        <path stroke="#fffbe7" d="M442 128l-12-11m30 7 3-13m-27 36-17 1" />
      </g>
      {[276, 325, 590, 641, 684].map((x) => (
        <path
          key={x}
          transform={`translate(${x} ${240 + (x % 49)})`}
          fill="#b2ec74"
          d="M0 0l-7-13 11 9 5-18 2 17 12-6-10 13Z"
        />
      ))}
    </svg>
  )
}
const drawings = [
  <>
    <path d="M19 48H5Q2 79 31 79M81 48H95Q98 79 69 79" fill="none" />
    <path d="M44 69v19H30v8h40v-8H56V69" fill="#ffa32e" />
    <path d="M18 37h64q-1 44-32 44T18 37Z" fill="#ffc334" />
    <path
      d="M50 44l5 9 10 1-7 8 2 10-10-5-10 5 2-10-7-8 10-1Z"
      fill="#fff4b1"
    />
    <path d="M14 30h72v9H14z" fill="#ffde55" />
  </>,
  <>
    <path d="M6 48L95 15 70 91 45 68 27 81 28 60Z" fill="#fafaff" />
    <path d="M28 60L95 15 45 68 27 81Z" fill="#80acff" />
    <path d="M45 68L95 15 36 61 70 91Z" fill="#b9ddff" />
  </>,
  <>
    <rect x="15" y="21" width="49" height="49" rx="5" fill="#9976ff" />
    <circle cx="66" cy="57" r="26" fill="#ffd33f" />
    <path d="M10 80L36 36 62 80Z" fill="#ff704d" />
  </>,
  <>
    <path d="M39 10H61V22H39ZM50 22V31M75 36L83 26" fill="#fff" />
    <circle cx="50" cy="57" r="34" fill="#ff724c" />
    <circle cx="50" cy="57" r="26" fill="#fffae5" />
    <path d="M50 37V57L64 63" />
  </>,
  <>
    <path d="M4 54Q48-9 96 54 51 115 4 54Z" fill="#fffef0" />
    <circle cx="50" cy="54" r="23" fill="#42c7b0" />
    <circle cx="50" cy="54" r="11" />
    <circle cx="56" cy="49" r="5" fill="white" stroke="none" />
    <path d="M50 18V8M29 22L24 13M71 22L76 13" />
  </>,
  <>
    <path d="M48 13v13M25 35H10M31 19l7 9M65 20l-7 8" />
    <path
      d="M45 93L19 63Q14 51 26 52L40 62V37Q47 25 54 37V50Q64 41 68 52Q79 47 81 60Q94 54 91 73L83 93Z"
      fill="#fffcdd"
    />
    <path d="M54 50V60M68 52V63M81 60V68" />
  </>,
]
export function Art({ i }: { i: number }) {
  return (
    <svg
      className="art"
      viewBox="-12 -8 128 120"
      aria-hidden
      stroke="#172c2b"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="#172c2b"
    >
      <g transform={`rotate(${[-12, -5, -9, 12, -10, -15][i]} 50 55)`}>
        {drawings[i]}
      </g>
      <path
        strokeWidth="2"
        d="M9 10l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z"
        fill="#fff"
      />
      <path d="M90 10v10m-5-5h10M6 85l-5 5" />
    </svg>
  )
}
