// Lightweight decorative landscape for the home hero. All shapes inherit theme
// colours so the illustration stays consistent in every theme.
export default function TravelScene() {
  return (
    <svg
      className="travel-scene"
      viewBox="0 0 420 180"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <circle className="travel-scene__sun" cx="332" cy="40" r="26" />
      <circle className="travel-scene__sun-core" cx="332" cy="40" r="14" />

      <path
        className="travel-scene__hill travel-scene__hill--far"
        d="M0 126c48-30 92-6 138-30s86 8 132-12c42-18 106 6 150-18v114H0Z"
      />
      <path
        className="travel-scene__hill travel-scene__hill--near"
        d="M0 148c52-26 100 2 152-22s92 20 140-4c40-20 84-2 128-18v76H0Z"
      />

      <path
        className="travel-scene__waterfall"
        d="M290 92c2 26-3 48-4 74m18-72c1 24-3 44-5 68"
      />
      <ellipse className="travel-scene__pool" cx="296" cy="170" rx="38" ry="8" />

      <path
        className="travel-scene__trail"
        d="M28 180c28-30 76-34 110-56s60-8 92-30"
      />

      <g className="travel-scene__trees">
        <path d="m58 152 11-28 11 28Z" />
        <path d="m86 146 9-23 9 23Z" />
        <path d="m206 138 10-26 10 26Z" />
        <path d="m238 132 8-21 8 21Z" />
      </g>
    </svg>
  );
}
