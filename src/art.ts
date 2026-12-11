import type { Kind } from './layout.ts'

// All toys are drawn about their physics origin. The toolbox uses the same artwork.
const inks = ['#398afb', '#ff6457', '#ffcc39', '#49cd92', '#aa80fa']
const shadows = ['#2360c1', '#d23c43', '#ed9718', '#20a17c', '#8258dc']
const highlights = ['#86ccff', '#ffa78b', '#fff08d', '#9effca', '#d8bfff']
const rivet = (x: number, y: number) => `<g transform="translate(${x} ${y})">
  <circle r="5.5" fill="#bec6ce" stroke-width="2.5"/><path d="M-2 2L2 -2" stroke-width="2"/></g>`

function plank(half: number, paint: boolean) {
  return `<rect x="${-half}" y="-12" width="${2 * half}" height="24" rx="6" fill="${paint ? '#2d8ed7' : '#d8783e'}"/>
    <rect x="${-half + 2}" y="-10" width="${2 * half - 4}" height="15" rx="4" fill="${paint ? '#62c9ff' : '#ffb55d'}" stroke="none"/>
    <path d="M${-half + 8} -7H${half - 9}" stroke="${paint ? '#b7efff' : '#ffe0a0'}" stroke-width="3"/>
    <path d="M-103 1q20 -3 46 0m7 0h11M45 1h26m10 -1h17" stroke="${paint ? '#3990d0' : '#dc8040'}" stroke-width="2"/>
    ${rivet(-half + 14, 0)}${rivet(half - 14, 0)}`
}

function domino(color: number) {
  return `<rect x="-9" y="-40" width="18" height="80" rx="5" fill="${shadows[color]}" stroke-width="3.5"/>
  <rect x="-7" y="-38" width="12" height="73" rx="3" fill="${inks[color]}" stroke="none"/>
  <path d="M-4 -24v-10q0 -1.5 3 -1.5h2" stroke="${highlights[color]}" stroke-width="3"/>
  <path d="M-8 0H8" stroke-width="2.5"/>
  <g fill="#fffdf1" stroke="none">${(color % 2 ? [-25, -13, 19] : [-19, 10, 20, 30]).map((y) => `<circle cx="-0.5" cy="${y}" r="3.1"/>`).join('')}</g>`
}

const block = `
  <rect x="-33" y="-33" width="66" height="66" rx="7" fill="#e78639"/>
  <rect x="-30" y="-31" width="60" height="56" rx="4" fill="#ffc05b" stroke="none"/>
  <path d="M-26 -28h51" stroke="#ffea9c" stroke-width="3"/>
  <rect x="-22" y="-22" width="44" height="44" rx="2" fill="#e68c3e" stroke="#904827" stroke-width="3"/>
  <path d="M-21 -8H21M-21 8H21" stroke="#b56332" stroke-width="2"/>
  <path d="M-24 -17l7 -7 41 41 -7 7z" stroke="#904827" fill="#ffbf55" stroke-width="3"/>
  <path d="M-24 17l7 7 41 -41 -7 -7z" stroke="#904827" fill="#ffcb68" stroke-width="3"/>
  <path d="M-18 16l33 -33" stroke="#ffe79a" stroke-width="2.5"/>
  <path d="M-27 -26h.1M26 -26h.1M-27 26h.1M26 26h.1" stroke-width="4"/>`

function toaster(active: boolean) {
  return `
  <path d="M-63 38v11h23v-11M40 38v11h23v-11" fill="#495268"/>
  <g transform="translate(0 ${active ? 22 : 0})">
    <rect x="-125" y="-26" width="54" height="12" rx="3" fill="#b2c0d1"/>
    <rect x="-155" y="-30" width="49" height="18" rx="7" fill="#e23944"/>
    <path d="M-149 -25h35" stroke="#ff9082" stroke-width="4"/>
  </g>
  <rect x="-80" y="-50" width="160" height="91" rx="23" fill="#c92e42"/>
  <rect x="-78" y="-48" width="142" height="81" rx="21" fill="#ff5755" stroke="none"/>
  <path d="M-69 -16q0 -25 20 -25h73" fill="none" stroke="#ffaca0" stroke-width="7"/>
  <path d="M-69 -5v4" stroke="#ffaca0" stroke-width="7"/>
  <path d="M-45 -50h90" stroke-width="6"/>
  <rect x="-80" y="25" width="160" height="17" rx="7" fill="#b5c1d0"/>
  <path d="M-72 30H42" stroke="#f8fbff" stroke-width="4"/>
  <rect x="-53" y="-15" width="55" height="20" rx="10" fill="#ffdc9c" stroke-width="3.5"/>
  <path d="M-42 -5h32" stroke="#e7733c" stroke-width="4"/>
  <circle cx="40" cy="-4" r="19" fill="#bec7d5"/>
  <circle cx="37" cy="-7" r="14" fill="#fffff0" stroke="none"/>
  <path d="M40 -5l6 -8" stroke-width="5"/>
  <path d="M-24 14h.1m-12 0h.1m-12 0h.1" stroke-width="5"/>`
}

const toast = `
  <path d="M-30 -4C-47 -18 -34 -38 0 -38S47 -18 30 -4V30Q30 37 22 37H-22Q-30 37 -30 30Z" fill="#d47a2c"/>
  <path d="M-24 -7C-38 -18 -24 -32 -1 -32S36 -18 24 -7V26Q24 30 20 30H-20Q-24 30 -24 26Z" fill="#ffdb80" stroke="#a5532b" stroke-width="2"/>
  <path d="M-18 -3C-32 -14 -19 -26 0 -26S31 -14 18 -3V22H-18Z" fill="#fff1b3" stroke="none"/>
  <path d="M-12 -14h.1m18 -5h.1m4 9h.1m-15 4h.1M14 13h.1M-10 12h.1" stroke="#e9ac51" stroke-width="4.5"/>`

function spring(active: boolean) {
  return `
    <rect x="-44" y="19" width="88" height="14" rx="5" fill="#835ce3"/>
    <g transform="translate(0 19) scale(1 ${active ? 0.58 : 1}) translate(0 -19)">
      <path d="M-20 19L24 11 -24 1 24 -10 -20 -21" stroke-width="11" fill="none"/>
      <path d="M-20 19L24 11 -24 1 24 -10 -20 -21" stroke="#e4effe" stroke-width="5" fill="none"/>
      <rect x="-44" y="-33" width="88" height="15" rx="6" fill="#a57cf5"/>
      <path d="M-36 -28h70" stroke="#dfceff" stroke-width="4"/>
    </g>`
}
export const stand = `
  <path d="M-44 67L-11 0Q0 -15 11 0L44 67Z" fill="#d98024"/>
  <path d="M-35 62L-3 4 29 62" fill="#ffbe27" stroke="none"/>
  <rect x="-50" y="55" width="100" height="12" rx="5" fill="#ffa62e"/>`

export function toy(kind: Kind, color = 0, active = false) {
  switch (kind) {
    case 'ball':
      return `<circle r="28" fill="${color ? '#2463bf' : '#d32642'}"/><circle cx="-2.5" cy="-4" r="23" fill="${color ? '#4397ff' : '#ff514b'}" stroke="none"/>
      <path d="M-17 -7q2 -7 10 -10" fill="none" stroke="#fff7e3" stroke-width="6"/>
      <circle cx="2" cy="-18" r="2.6" fill="#fff7e3" stroke="none"/>
      <path d="M10 19q8 -4 11 -13" fill="none" stroke="${color ? '#8bdfff' : '#ff7c69'}" stroke-width="3"/>`
    case 'block':
      return block
    case 'domino':
      return domino(color)
    case 'seesaw':
      return (
        plank(120, true) +
        '<circle r="14" fill="#ffca36"/><circle r="6" fill="#ccd7df" stroke-width="3"/>'
      )
    case 'spring':
      return spring(active)
    case 'ramp':
      return plank(142, false)
    case 'toast':
      return toast
    case 'toaster':
      return toaster(active)
  }
}

export const outline =
  'stroke="#222b42" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"'
export function icon(kind: Kind) {
  const drawings = {
    ball: toy('ball', 1),
    domino: `<g transform="translate(1,0) rotate(14) scale(1.36,.76)">${domino(0)}</g>`,
    ramp: `<g transform="rotate(-20) scale(.32 .74)" stroke-width="7">${toy('ramp')}</g>`,
    block: `<g transform="rotate(7) scale(.83)">${block}</g>`,
    seesaw: `<g transform="translate(0 -7) scale(.4 .56)" stroke-width="7">${stand}<g transform="rotate(-13)">${toy('seesaw')}</g></g>`,
    spring: `<g transform="scale(.87)">${spring(false)}</g>`,
    toaster: `<g transform="translate(14 0) scale(.42 .54)" stroke-width="7">${toaster(false)}</g>`,
    toast: `<g transform="rotate(12) scale(.78)">${toast}</g>`,
  }
  return `<svg viewBox="-56 -37 112 74" ${outline} aria-hidden="true">${drawings[kind]}</svg>`
}
