const PALETTES = [
  ["#0f766e", "#5eead4"],
  ["#4338ca", "#a5b4fc"],
  ["#b45309", "#fcd34d"],
  ["#0e7490", "#67e8f9"],
  ["#7c3aed", "#c4b5fd"],
] as const;

/** A local SVG stand-in so cards still show an image if a photo cannot load. */
export function fallbackPlaceImage(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  const [from, to] = PALETTES[Math.abs(hash) % PALETTES.length];
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
  <rect width="640" height="480" fill="url(#g)"/>
  <circle cx="520" cy="90" r="64" fill="#ffffff" opacity="0.22"/>
  <path d="M0 380 L150 250 L260 340 L390 200 L640 400 L640 480 L0 480 Z" fill="#ffffff" opacity="0.16"/>
  <text x="48" y="420" font-family="sans-serif" font-size="180" font-weight="700" fill="#ffffff" opacity="0.5">${initial}</text>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
