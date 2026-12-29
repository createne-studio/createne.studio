// What the big C can make. To add one: draw it in a 100 x 100 box, keep it inside
// a circle, use the same 5px black outline, and write what the page says about it.

const C = { white: '#fff', blue: '#3350ff', orange: '#ff5a1f', pink: '#ff9ad5', volt: '#baf300' };

export const things = [
  {
    says: 'made a game.',
    art: `<path fill="${C.white}" d="M24 30h52l18 32-9 17-15-13H30L15 79 6 62z"/>
      <path d="M32 40v16M24 48h16"/><circle cx="66" cy="44" r="3" fill="${C.pink}"/><circle cx="76" cy="53" r="3" fill="${C.pink}"/>`,
  },
  {
    says: 'made a bot.',
    art: `<path d="M50 28V14M18 48h-8v14h8M82 48h8v14h-8"/><circle cx="50" cy="12" r="5" fill="${C.volt}"/>
      <path fill="${C.blue}" d="M26 28h48l8 8v38l-8 8H26l-8-8V36z"/>
      <path fill="${C.white}" d="M30 42h13v14H30zM57 42h13v14H57z"/><path stroke="#fff" d="M38 69h24"/>`,
  },
  {
    says: 'made some weird hardware.',
    art: `<path fill="${C.orange}" d="M22 20h50l10 10v50H22z"/>
      <path stroke="#fff" stroke-width="4" d="M52 40V28h16M66 54h10M52 66v8H34M38 52h-8V32"/>
      <path fill="#000" d="M40 40h26v26H40z"/><circle cx="72" cy="70" r="4" fill="${C.volt}"/>`,
  },
  {
    says: 'made a block. on a chain.',
    art: `<path fill="${C.white}" d="M50 10l36 20-36 20-36-20z"/><path fill="${C.pink}" d="M14 30l36 20v40L14 70z"/>
      <path fill="#000" d="M86 30L50 50v40l36-20z"/>`,
  },
  {
    says: 'made a site that actually looks good.',
    art: `<path fill="${C.white}" d="M18 18h64l8 8v54H10V26z"/><path d="M10 38h80"/>
      <path fill="${C.blue}" d="M20 48h26v22H20z"/><path d="M58 50h20M58 64h13"/><path stroke-width="6" d="M22 28h.1M33 28h.1"/>`,
  },
  {
    says: 'made you do one more rep.',
    art: `<path d="M8 50h84" stroke-width="9"/><path fill="${C.orange}" d="M22 24h14v52H22zM64 24h14v52H64z"/>
      <path fill="${C.white}" d="M12 36h10v28H12zM78 36h10v28H78z"/>`,
  },
  {
    says: 'made a scoop of createne.',
    art: `<path fill="${C.white}" d="M24 30h52v52l-6 6H30l-6-6z"/><path fill="${C.volt}" d="M24 44h52v28H24z"/>
      <path fill="#000" d="M20 12h60v18H20z"/>
      <path fill="#000" stroke-width="2" d="M62 49H48l-9 6-4 6 11-4 4-4h9zM59 60h-7l-4 3h-5l1-3-6 3-3 4h17z"/>`,
  },
  {
    says: 'made a koi pond.',
    art: `<path fill="${C.orange}" d="M66 50l26-20-6 20 6 20z"/><path fill="${C.white}" d="M8 50c14-26 46-26 62 0-16 26-48 26-62 0z"/>
      <path fill="${C.orange}" stroke="none" d="M34 33c10-3 20 1 26 8-8 8-20 8-26 0zM40 67c4-8 14-8 18-4-5 4-12 6-18 4z"/>
      <path stroke-width="7" d="M22 47h.1"/>`,
  },
  {
    says: 'made something nobody asked for.',
    art: `<path fill="${C.blue}" d="M22 12h56v58l-10 18H32L22 70z"/><path fill="${C.white}" d="M32 22h36v26H32z"/>
      <path d="M44 31c1-6 12-5 11 1 0 4-5 4-5 8" stroke-width="4"/><path d="M40 76h20" stroke="#fff"/>`,
  },
  {
    says: 'made a bug. sorry.',
    art: `<path d="M30 42L14 32M28 56H10M31 70L16 82M70 42l16-10M72 56h18M69 70l15 12M42 24l-7-10M58 24l7-10"/>
      <path fill="${C.pink}" d="M50 30c16 0 23 14 23 28S64 88 50 88 27 72 27 58s7-28 23-28z"/><path d="M50 44v44"/>
      <circle cx="50" cy="30" r="11" fill="#000"/>`,
  },
];

export const draw = (thing) =>
  `<svg viewBox="0 0 100 100" fill="none" stroke="#000" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${thing.art}</svg>`;
