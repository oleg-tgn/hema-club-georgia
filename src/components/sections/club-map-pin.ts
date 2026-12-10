// The club's mark on the map: a fencing mask over two crossed swords — the
// swords of the tailpiece that closes the site's texts (Tailpiece.tsx). Its
// centre stands on the place. The swords are gold-200, as the tailpiece on
// paper, edged in paper to stand clear of the streets; the mask is paper
// with dark brown lines (night mixed with the swords' gold). Colours are written out: this markup goes into
// MapLibre's marker, outside React.

const SWORD = `
  <path d="M0 -0.8 L22.4 -0.8 L25 0 L22.4 0.8 L0 0.8Z"/>
  <path d="M-0.7 0.9 L-0.7 -0.9 L0.6 -4.8 L2.2 -4.3 L0.7 -0.9 L0.7 0.9 L2.2 4.3 L0.6 4.8Z"/>
  <path d="M-0.7 -0.9 L-5 -0.55 L-5 0.55 L-0.7 0.9Z"/>
  <circle cx="-6.1" cy="0" r="1.3"/>`;

const FACE =
  "M16 7.5 C19.6 7.5 21.2 10.3 21.2 13.9 C21.2 18.3 18.8 21.7 16 21.7 C13.2 21.7 10.8 18.3 10.8 13.9 C10.8 10.3 12.4 7.5 16 7.5Z";

export const PIN_SIZE = 72;

export const PIN_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${PIN_SIZE}" height="${PIN_SIZE}" aria-hidden="true">
  <defs>
    <clipPath id="club-pin-face"><path d="${FACE}"/></clipPath>
  </defs>
  <g fill="#9d7d2b" stroke="#efebe2" stroke-width="1.2" stroke-linejoin="round" paint-order="stroke">
    <g transform="translate(9.3 22.7) rotate(-45)">${SWORD}</g>
    <g transform="matrix(-1 0 0 1 32 0)">
      <g transform="translate(9.3 22.7) rotate(-45)">${SWORD}</g>
    </g>
  </g>
  <!-- the mask, a little smaller than the swords' crossing so they show -->
  <g transform="translate(16 16.5) scale(0.9) translate(-16 -16.5)">
    <g fill="#efebe2" stroke="#5a4520" stroke-width="1.1" stroke-linejoin="round">
      <path d="M11.2 19.5 Q16 25.1 20.8 19.5 L19.9 22.7 Q16 26.1 12.1 22.7Z"/>
      <path d="${FACE}"/>
    </g>
    <g clip-path="url(#club-pin-face)" stroke="#5a4520" stroke-width="0.4">
      <path d="M10.4 6 V23 M11.8 6 V23 M13.2 6 V23 M14.6 6 V23 M16.0 6 V23 M17.4 6 V23 M18.8 6 V23 M20.2 6 V23 M21.6 6 V23"/>
      <path d="M10 8.1 H22 M10 9.5 H22 M10 10.9 H22 M10 12.3 H22 M10 13.7 H22 M10 15.1 H22 M10 16.5 H22 M10 17.9 H22 M10 19.3 H22 M10 20.7 H22 M10 22.1 H22"/>
    </g>
  </g>
</svg>`;
