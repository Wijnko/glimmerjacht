// De acht Glimmers: eigen, zelfgetekende wezentjes (viewBox 0 0 200 200).
// Het nummer in de lijst + 1 = het nummer op de kaart.
const oog = (x, y, r = 11) => `<g class="oog"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 1}" cy="${y + 1}" r="${r * .66}" fill="#2a1a3e"/><circle cx="${x + r * .35}" cy="${y - r * .3}" r="${r * .25}" fill="#fff"/></g>`;
const lach = (x, y, b = 12) => `<path d="M${x - b} ${y}q${b} ${b * 1.5} ${b * 2} 0z" fill="#7a1f45" stroke="#2a1a3e" stroke-width="3" stroke-linejoin="round"/>`;
const L = 'stroke="#2a1a3e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const WEZENS = [
  { naam: 'Pluimoe', kleur: '#ff9ccb', svg: `
    <path d="M72 150v26h-16q-6 0-6 10h34v-36zM116 150v36h34q0-10-6-10h-16v-26z" fill="#e8483f" ${L}/>
    <path d="M50 152q-32 0-32-28 0-24 24-28 0-34 34-36 14-26 42-14 28-4 32 26 32 4 32 32 0 48-50 48z" fill="#ffc1df" ${L}/>
    <path d="M48 98q2-22 24-24M118 60q16 0 20 14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    ${oog(78, 108, 13)}${oog(120, 108, 13)}${lach(99, 126)}
    <circle cx="58" cy="126" r="8" fill="#ff7db4"/><circle cx="141" cy="126" r="8" fill="#ff7db4"/>` },
  { naam: 'Knisper', kleur: '#f08a24', svg: `
    <g fill="#d9541e" ${L}><path d="M40 120q-30-14-26-44 26 2 38 26zM52 84Q34 52 58 28q20 22 14 50zM86 66q-4-38 28-50 12 28-8 54zM124 72q14-32 46-26-4 30-32 42zM144 104q24-20 46 0-16 24-44 18z"/></g>
    <ellipse cx="98" cy="126" rx="58" ry="50" fill="#f6b04c" ${L}/><ellipse cx="98" cy="138" rx="38" ry="32" fill="#ffe3ac"/>
    <path d="M66 172q-10 14-22 10M130 172q10 14 22 10" fill="none" ${L}/>
    ${oog(78, 114)}${oog(118, 114)}<ellipse cx="98" cy="130" rx="8" ry="6" fill="#2a1a3e"/>${lach(98, 142, 9)}` },
  { naam: 'Bubbelot', kleur: '#27b7b0', svg: `
    <path d="M62 128q-24 20-14 48 8 8 16 0-4-20 14-34zM92 138v44q8 10 16 0v-44zM138 128q24 20 14 48-8 8-16 0 4-20-14-34z" fill="#1c958f" ${L}/>
    <path d="M46 118q0-62 54-62t54 62q0 32-54 32t-54-32z" fill="#4fd8cd" ${L}/>
    <circle cx="100" cy="94" r="74" fill="#c9f6ff" fill-opacity=".28" stroke="#fff" stroke-width="6"/>
    <path d="M48 66q12-24 34-32" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
    ${oog(100, 88, 21)}${lach(100, 120, 13)}<circle cx="62" cy="112" r="7" fill="#1c958f"/><circle cx="138" cy="112" r="7" fill="#1c958f"/>` },
  { naam: 'Sokkel', kleur: '#e63e54', svg: `
    <path id="sk" d="M66 28h64v84q0 20 20 24 34 6 34 26 0 22-30 22h-46q-42 0-42-46z" fill="#fff" ${L}/>
    <path d="M69 62h58v18H69zM69 98h58v14l3 6H69zM70 140l66-4q8 8 16 10l-10 14-66 4q-6-10-6-24z" fill="#e63e54"/>
    <path d="M58 18h80q8 0 8 10t-8 10H58q-8 0-8-10t8-10z" fill="#ffd23e" ${L}/>
    <path d="M66 86q-30 0-36-26M130 86q26-2 34-28" fill="none" ${L}/>
    ${oog(84, 66, 14)}${oog(114, 66, 14)}${lach(99, 88, 12)}` },
  { naam: 'Lunewiet', kleur: '#6a6be0', svg: `
    <path d="M122 14q-94 2-98 86 4 84 98 86-46-28-46-86t46-86z" fill="#ffe27a" ${L}/>
    <path d="M92 74l4-28 22 16h16l22-16 4 28q12 16 12 42 0 44-46 44t-46-44q0-26 12-42z" fill="#6a6be0" ${L}/>
    <path d="M104 128q22 16 44 0v14q-22 20-44 0z" fill="#b9baff"/>
    ${oog(108, 94, 15)}${oog(144, 94, 15)}<path d="M120 108h12l-6 11z" fill="#ff9f3e" stroke="#2a1a3e" stroke-width="3"/>
    <path d="M110 160v14M142 160v14" ${L}/><path d="M40 34l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#fff"/>` },
  { naam: 'Taartox', kleur: '#b06a3b', svg: `
    <path d="M94 34h14v32H94z" fill="#7fd6ff" ${L}/><path d="M101 6q16 18 0 26-16-8 0-26z" fill="#ffb52e" ${L}/>
    <path d="M44 86Q14 78 20 46q12 20 36 18zM158 86q30-8 24-40-12 20-36 18z" fill="#fff3d6" ${L}/>
    <path d="M38 110q-10-28 22-32 12-26 42-22 30-4 40 22 34 4 22 32z" fill="#ff8ac0" ${L}/>
    <path d="M38 108h126l-16 72q-46 14-94 0z" fill="#c98046" ${L}/><path d="M66 112l6 68M100 112v74M136 112l-6 68" stroke="#a5622f" stroke-width="5"/>
    <g stroke-width="6" stroke-linecap="round"><path d="M66 90l8-5" stroke="#fff27a"/><path d="M92 76l9 3" stroke="#8df0ff"/><path d="M128 86l8 5" stroke="#fff"/></g>
    ${oog(80, 128, 13)}${oog(122, 128, 13)}${lach(101, 148, 13)}` },
  { naam: 'Rotsel', kleur: '#8d7bb0', svg: `
    <path d="M58 70L46 26l28 18 10 24zM88 60l12-50 20 46zM126 66l30-34 0 46z" fill="#5ff0d0" ${L}/>
    <path d="M34 168l-14-46 28-52 54-16 52 18 28 50-16 46z" fill="#9c8cc0" ${L}/>
    <path d="M48 72l20 26-46 24M154 74l-16 26 42 22" fill="none" stroke="#7a69a0" stroke-width="5"/>
    <path d="M40 168h36v16H40zM124 168h36v16h-36z" fill="#7a69a0" ${L}/>
    ${oog(82, 112, 15)}${oog(122, 112, 10)}<path d="M80 140h44l-6 12-8-8-8 8-8-8-8 8z" fill="#fff" stroke="#2a1a3e" stroke-width="3"/>` },
  { naam: 'Zoefel', kleur: '#8ccf2f', svg: `
    <path d="M100 138q-26 16 0 30t-6 26" fill="none" stroke="#2a1a3e" stroke-width="9" stroke-linecap="round"/><path d="M86 152l-16-8v18zM106 172l18-8v18z" fill="#ff5fa2" ${L}/>
    <path d="M100 14Q124 56 192 72q-50 22-92 74Q58 94 8 72 76 56 100 14z" fill="#a6e24a" ${L}/>
    <path d="M100 30v104M30 73h140" stroke="#7dbb27" stroke-width="5"/><path d="M100 52q26 14 30 30-10 26-30 40-20-14-30-40 4-16 30-30z" fill="#e6ffb0"/>
    ${oog(86, 78, 12)}${oog(114, 78, 12)}${lach(100, 96, 10)}` },
];
const wezenSVG = i => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" aria-hidden="true">${WEZENS[i].svg}</svg>`;
