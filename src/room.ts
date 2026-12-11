import { outline } from './art.ts'
import { keepClear, target, width } from './layout.ts'

const floorboards = `
  <rect y="516" width="1000" height="50" fill="#91b8c9" stroke="none"/>
  <rect y="523" width="1000" height="34" fill="#ffdeb0" stroke="#745144" stroke-width="3"/>
  <rect y="524" width="1000" height="7" fill="#fff1cb" stroke="none"/>
  <rect y="546" width="1000" height="9" fill="#e99e5f" stroke="none"/>
  <path d="M0 534H1000" stroke="#de9557" stroke-width="2.5"/>
  <rect y="556" width="1000" height="90" fill="#ffd08a" stroke="#815441" stroke-width="3"/>
  <g stroke="#d58650" stroke-width="2.5" fill="none">
    <path d="M0 584H1000M146 556l-19 28M470 556l-2 28M737 556l13 28M305 584L288 620M624 584l9 36M924 584l33 36"/>
    <path d="M9 577h45m142 -7h42m12 0h15m34 7q25 -6 96 -4m23 -8h22m73 10h79m14 0h16m83 -9h-37m265 10h33M12 608q67 -7 208 -4m12 0h22m81 -10h87m24 15q43 -7 74 -4t71 0m108 -9h44m16 14h119m95 -10h24" opacity=".65"/>
  </g>
  <path d="M0 587H1000" stroke="#ffe8aa" stroke-width="3"/>
  <path d="M0 561H1000" stroke="#ba643a" opacity=".33" stroke-width="6"/>`

function book(x: number, y: number, w: number, h: number, color: string) {
  return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="5" fill="${color}"/>
  <path d="M${w} 4H${w * 0.45}q-6 6 0 ${h - 8}H${w}Z" fill="#fff3ce" stroke-width="1.8"/>
  <path d="M10 2V${h - 2}m5 0V2" stroke="#fff0c0" stroke-width="2"/></g>`
}
const plant = `
  <g transform="translate(100 558)" stroke="#365065" stroke-width="3.5">
    <ellipse cx="42" cy="5" rx="133" ry="8" fill="#a66543" opacity=".34" stroke="none"/>
    <g fill="#51bf85">
      <path d="M0 -44Q-17 -134 -55 -129Q-75 -95 0 -44" fill="#43b481"/>
      <path d="M-6 -51Q-25 -150 15 -160Q47 -144 -6 -51" fill="#70d785"/>
      <path d="M4 -53Q15 -128 67 -119Q74 -87 4 -53" fill="#35b587"/>
      <path d="M-3 -49Q-42 -103 -76 -79Q-69 -42 -3 -49" fill="#7bd779"/>
      <path d="M0 -48Q39 -97 74 -75Q67 -45 0 -48" fill="#72d787"/>
      <path d="M-4 -46L11 -135M-38 -106L-4 -51L46 -103M-55 -68L-6 -48L53 -66" stroke="#298369" stroke-width="3" fill="none"/>
    </g>
    <path d="M-40 -57H40L31 -6Q30 3 23 3H-24Q-31 3 -32 -6Z" fill="#e9754d"/>
    <path d="M-35 -42H24L17 -1H-27Z" fill="#ff9763" stroke="none"/>
    <path d="M-25 -33L-22 -14" stroke="#ffc092" stroke-width="5"/>
    <rect x="-46" y="-65" width="92" height="19" rx="6" fill="#ff9060"/>
    <path d="M-38 -59h57" stroke="#ffca95" stroke-width="4"/>
    <g stroke-width="3">${book(60, -18, 111, 21, '#679fe8')}${book(52, -39, 107, 20, '#ff7562')}${book(63, -58, 89, 18, '#ffcb45')}</g>
  </g>`
const lamp = `
  <path class="wire" d="M544 -8V78M544 -16C544 57 601 31 663 62S663 215 785 215" stroke="#27344c" stroke-width="7" fill="none"/>
  <g transform="translate(544 104)">
    <g class="light" stroke="none">
      <path d="M-68 5L-242 454H242L68 5Z" fill="url(#beam)"/>
      <circle cy="32" r="167" fill="url(#glow)"/>
    </g>
    <g class="light" stroke="#fff9b3" stroke-width="6">
      <path d="M-55 29l-19 16M-34 50l-10 20M0 61v23M34 50l10 20M55 29l19 16"/>
    </g>
    <rect x="-19" y="-57" width="38" height="30" rx="8" fill="#52617c"/>
    <ellipse cy="9" rx="72" ry="12" fill="#ffac28"/>
    <circle cy="21" r="26" fill="#ffeeb3"/>
    <circle class="light" cy="21" r="26" fill="#fffde4" stroke="#ffcd45"/>
    <path d="M-68 6A70 54 0 0 1 68 6Z" fill="#f69520"/>
    <path d="M-65 5Q-59 -39 -4 -46Q37 -43 46 5Z" fill="#ffcc32" stroke="none"/>
    <path d="M-48 -10Q-44 -21 -29 -28M-18 -32h2" stroke="#fff499" stroke-width="7" fill="none"/>
    <rect x="-76" y="-2" width="152" height="15" rx="7" fill="#ffbd29"/>
    <path d="M-67 3h89" stroke="#fff078" stroke-width="3"/>
  </g>`

const switchPlate = `
  <g transform="translate(${target.x} ${target.y})">
    <rect x="-39" y="-48" width="82" height="108" rx="13" fill="#355470" opacity=".24" stroke="none"/>
    <rect x="-40" y="-53" width="80" height="108" rx="12" fill="#b6c4d6"/>
    <rect x="-40" y="-55" width="76" height="103" rx="12" fill="#fffcf1" stroke-width="3.5"/>
    <g stroke-width="2.3" fill="#d1dae4">
      <circle cx="-2" cy="-42" r="4"/><circle cx="-2" cy="35" r="4"/>
      <path d="M-4 -40l4 -4M-4 37l4 -4" stroke-width="1.5"/>
    </g>
    <rect x="-24" y="-30" width="44" height="53" rx="6" fill="#3d455f"/>
    <g class="rocker">
      <path d="M-17 -21H13L17 -15V14L13 19H-17L-21 13V-15Z" fill="#ed7829" stroke-width="3"/>
      <rect x="-21" y="-29" width="38" height="31" rx="5" fill="#ffbd27" stroke-width="3"/>
      <path d="M-14 -23H9" stroke="#fff3a0" stroke-width="4"/>
    </g>
  </g>`

export const room = `
  <defs>
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#93d5fc"/><stop offset="1" stop-color="#d7f3ff"/>
    </linearGradient>
    <pattern id="grid" width="48" height="48" x="15" y="11" patternUnits="userSpaceOnUse">
      <path d="M0 48V0H48" stroke="white" opacity=".43" stroke-width="2" fill="none"/>
      <circle r="2" fill="white" opacity=".72"/>
    </pattern>
    <linearGradient id="beam" x2="0" y2="1"><stop stop-color="#fff6ac" stop-opacity=".64"/><stop offset="1" stop-color="#fff9bf" stop-opacity="0"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#fffbc0"/><stop offset="1" stop-color="#fffbca" stop-opacity="0"/></radialGradient>
  </defs>
  <g ${outline}>
    <rect width="1000" height="620" stroke="none" fill="url(#sky)"/>
    <rect width="1000" height="540" stroke="none" fill="url(#grid)"/>
    ${floorboards}
    ${plant}
    ${lamp}
    ${switchPlate}
    <g id="boundary" stroke="#2c405d" stroke-width="3" pointer-events="none">
      <rect x="${keepClear.left}" width="${width - keepClear.left}" height="${keepClear.bottom}" fill="currentColor" fill-opacity=".13" stroke="currentColor" stroke-dasharray="10 9"/>
      <text x="${(keepClear.left + width) / 2}" y="${keepClear.bottom - 23}" stroke="none" fill="currentColor" font-family="Fredoka" font-size="26" text-anchor="middle">Keep clear</text>
    </g>
    <g class="hints" stroke="#2c405d" fill="none" stroke-width="3.8">
      <g stroke="none" fill="#263955" font-family="Patrick Hand" font-size="33">
        <text transform="translate(168 106) rotate(-7)">Start here!</text>
        <text text-anchor="middle" transform="translate(856 67) rotate(6)">Turn off<tspan x="0" dy="33">the light!</tspan></text>
        <text text-anchor="middle" transform="translate(488 302) rotate(-5)" font-size="38">Bridge the gap!</text>
      </g>
      <path d="M221 116Q195 149 130 136m15 -10l-17 10 13 13M903 115Q922 153 865 183m5 -18l-7 20 21 1"/>
      <g stroke-dasharray="7 10" opacity=".75">
        <path d="M342 311 Q412 366 480 355 T652 443 M808 386V302"/>
      </g>
      <path d="M631 437 L654 447 659 423M795 317L808 300 821 317" opacity=".82"/>
    </g>
  </g>
  <g id="objects" ${outline}></g>
  <g id="selection" fill="none" stroke="#243553" stroke-width="3" pointer-events="none"></g>`
