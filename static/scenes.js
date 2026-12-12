// Local vector artwork. Each instance has a unique paint-server namespace.
const slugs=['wedding','housewarming','birthday','travel','corporate','college','medical','concert','custom']
const palettes=[
  ['#ffd184','#461327','#9a2848'],['#ffbf68','#472016','#be5018'],
  ['#ffc1dc','#4d295d','#cc779e'],['#8de4ff','#10385c','#369bbd'],
  ['#9dbfff','#112b56','#2454af'],['#e1abff','#35196a','#9447ef'],
  ['#89f5d5','#103e40','#2eaa94'],['#ff9fe2','#2a114e','#c42aae'],
  ['#88ebd3','#113642','#388f9f']]
const customThemes=['Lagoon','Rose','Amber','Sky','Violet']
const customColors=[8,0,1,3,5]
function palette(i){
  return palettes[i===8?customColors[Math.max(0,customThemes.indexOf(eventData?.theme))]:i]
}
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
let paintId=0
function water(){
  const id='ocean'+paintId++
  return `<svg class="ocean" viewBox="0 0 720 470" aria-hidden="true">
    <defs>
      <radialGradient id="${id}mist"><stop stop-color="#4fffe9" stop-opacity=".56"/><stop offset=".45" stop-color="#129caa" stop-opacity=".23"/><stop offset="1" stop-color="#0a3e62" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}ring" x2=".3" y2="1"><stop stop-color="#76ebe5" stop-opacity=".13"/><stop offset=".48" stop-color="#1b697e"/><stop offset=".7" stop-color="#57dcd4"/><stop offset=".9" stop-color="#cbfff0"/><stop offset="1" stop-color="#38889b"/></linearGradient>
      <radialGradient id="${id}glass" cx=".37" cy=".29" r=".78"><stop stop-color="#07344d"/><stop offset=".53" stop-color="#105777"/><stop offset=".78" stop-color="#2ec8cd"/><stop offset=".94" stop-color="#b7fff1"/><stop offset="1" stop-color="#29aab7"/></radialGradient>
    </defs>
    <ellipse cx="360" cy="271" rx="358" ry="205" fill="url(#${id}mist)"/>
    ${repeat(56,i=>`<circle class="spark" style="--d:-${i%9}s" cx="${(i*211)%650+35}" cy="${(i*i*27)%352+45}" r="${i%4*.48+.45}" fill="#92ffed"/>`)}
    <g fill="none" stroke="url(#${id}ring)">
    ${[46,78,123,182,251,330,430,535].map((r,i)=>`<g opacity="${1-i*.115}"><ellipse cx="360" cy="285" rx="${r}" ry="${r*.235}" stroke-width="${i<3?3:1.5}"/><ellipse cx="360" cy="289" rx="${r+8}" ry="${r*.24}" opacity=".5"/></g>`).join('')}
    ${repeat(3,i=>`<ellipse class="wave" style="--d:-${i*2}s" cx="360" cy="285" rx="119" ry="28" stroke-width="2"/>`)}</g>
    <ellipse cx="360" cy="285" rx="64" ry="10" fill="url(#${id}mist)"/>
    <g class="hovering">
      <path d="M360 86C353 120 303 166 303 198a57 57 0 0 0 114 0C417 165 370 125 360 86Z" fill="url(#${id}glass)" stroke="#aafff5" stroke-width="2"/>
      <path d="M358 112Q348 139 325 169T320 219Q314 192 338 160Z" fill="#d8fffa" opacity=".85"/>
      <path d="M401 178Q425 238 354 247Q411 247 409 202Z" fill="white"/>
      <ellipse cx="335" cy="186" rx="4" ry="10" fill="white" transform="rotate(27 335 186)"/>
      <circle cx="437" cy="148" r="9" fill="url(#${id}glass)"/><circle cx="282" cy="218" r="5" fill="url(#${id}glass)"/>
    </g></svg>`
}
function scene(index,large=false){
  const [accent,base,light]=palette(index),id='art'+paintId++
  const gold='#ffcf79', cream='#fff1c3'
  const flower=(x,y,r,c)=>`<g transform="translate(${x} ${y})">${repeat(8,i=>`<ellipse rx="${r*.45}" ry="${r*.66}" cy="-${r*.6}" fill="${c}" transform="rotate(${45*i})"/>`)}<circle r="${r*.45}" fill="${cream}"/></g>`
  const garland=(x,y,w,depth)=>`<path d="M${x} ${y}q${w/2} ${depth*2} ${w} 0" stroke="#ff962e" stroke-dasharray="2 8" stroke-width="12" stroke-linecap="round" fill="none"/>${repeat(9,j=>flower(x+j*w/8,y+4*depth*(j/8)*(1-j/8),5,j%2?gold:'#f67e2d'))}`
  const glow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}glow)"/>`
  const diya=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${glow(0,-18,55)}<path d="M-29 0Q0 45 29 0Z" fill="#dc5221" stroke="${gold}" stroke-width="2"/><ellipse rx="29" ry="5" fill="#ffa72d"/><path class="flame" d="M0 0Q-16 -5 1 -34Q15 -5 0 0" fill="#fff4ae"/></g>`
  const confetti=(petals=false)=>repeat(large?22:10,i=>`<g transform="translate(${(i*137)%390+12} ${(i*71)%194-20})"><path class="fall" style="--d:-${i*.77}s" d="${petals?'M0 0Q17 -9 11 6Q3 11 0 0':'M0 0h5v12H0Z'}" fill="${petals?'#ff7391':['#ffb050','#ff8ee1','#78faff'][i%3]}"/></g>`)
  let art=''
  switch(index){
    case 0:
      art=`${glow(216,118,150)}
      <g stroke="${gold}" stroke-width="1.6">
      <path d="M82 182H336L365 205H54Z" fill="#99203c"/><path d="M68 194H348"/>
      ${[98,292].map(x=>`<path d="M${x} 180V70h26V180Z" fill="#b94245"/><path d="M${x+6} 180V70m14 0V180"/>`).join('')}
      <path d="M120 78Q207 38 296 78L208 29Z" fill="#e27545"/>
      <path d="M76 76Q185 50 208 12Q242 54 343 76Z" fill="#ba314e"/>
      <path d="M102 73Q206 84 208 17Q218 76 318 73M208 13V3"/>
      <path d="M120 76Q159 108 123 145L146 181H112V76M300 76Q260 108 292 145L269 181H308V76" fill="#8e1935"/>
      <path d="M162 170V145Q208 122 254 145V170Z" fill="#bd3456"/><rect x="153" y="163" width="110" height="17" rx="6" fill="#ffb75b"/>
      </g>
      <g class="sway">${garland(109,73,99,31)}${garland(208,73,99,31)}${repeat(15,i=>flower(83+i*18,74,8,i%2?'#fd6c78':'#ffe0b0'))}</g>
      ${diya(68,166,.72)}${diya(350,166,.72)}${confetti(true)}`
      break
    case 1:
      art=`${garland(5,-8,135,52)}${garland(140,-8,135,52)}${garland(275,-8,135,52)}
      ${[51,357].map(x=>repeat(7,i=>flower(x,39+i*11,5,i%2?'#ff7030':gold))).join('')}
      <g transform="translate(205 143) scale(1 .64)"><g class="spin">
      ${repeat(16,i=>`<g transform="rotate(${22.5*i})"><path d="M0 -116Q35 -65 0 -46Q-35 -65 0 -116" stroke="#ffda9d" fill="${i%2?'#e04856':'#ef8d21'}" stroke-width="2"/><circle cy="-93" r="5" fill="#fff1b3"/><path d="M0 -69q26 24 0 47q-26 -23 0 -47" fill="#509583" stroke="#fff6bc"/></g>`)}
      <circle r="37" fill="#ec4560" stroke="${cream}" stroke-width="3"/></g></g>
      ${diya(205,137,1.4)}${diya(79,170,.94)}${diya(331,170,.94)}`
      break
    case 2:
      art=`${[67,346,114,298].map((x,i)=>`<g transform="translate(${x} ${i<2?63:42})"><g class="hovering" style="--d:-${i}s"><path d="M0 30Q-13 46 0 65T0 130" stroke="#fff6e5" fill="none"/><ellipse rx="28" ry="35" fill="${['#ff9ac3','#8ae5f0','#ffe39a','#ccafff'][i]}"/><path d="M-19 -8Q-18 -22 -6 -25" stroke="white" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>`).join('')}
      <ellipse cx="205" cy="188" rx="110" ry="12" fill="#efbcff"/>
      ${[0,1].map(i=>`<g transform="translate(205 ${141-i*43}) scale(${1-i*.27} 1)"><rect x="-80" width="160" height="45" rx="8" fill="#ff91ac"/><path d="M-80 0H80V17${repeat(8,()=> 'q-10 21 -20 0')}Z" fill="#fff6d7"/><ellipse rx="80" ry="9" fill="#fff6d7"/></g>`).join('')}
      ${[179,205,231].map(x=>`<g transform="translate(${x} 94)"><rect y="-25" x="-4" width="8" height="25" fill="#9b6ee8"/><path class="flame" d="M0 -26q-11 -5 0 -20q11 15 0 20" fill="#fff293"/></g>`).join('')}${confetti()}`
      break
    case 3:
      art=`<circle cx="295" cy="96" r="48" fill="#ffdb9b"/>${glow(295,96,90)}
      <g class="drift" fill="#ceefff" opacity=".65">${[30,270].map((x,i)=>`<path transform="translate(${x} ${82-i*40})" d="M0 0q0 -20 24 -17q23 -39 45 0q27 -6 37 17Z"/>`).join('')}</g>
      <path d="M0 185L90 102L135 144L228 79L410 190V220H0" fill="#6296bd"/>
      <path d="M165 123L228 79L299 123L250 108L236 117L216 102Z" fill="#e9f9ff"/>
      <path d="M0 121L147 184L337 132L410 157V220H0" fill="#24648b"/>
      <path d="M0 162L154 191L254 180L410 146V220H0" fill="#113851"/>
      <path d="M17 107Q100 -6 344 67" fill="none" stroke="#fff" stroke-dasharray="5 6" stroke-width="2" class="route"/>
      <g transform="translate(204 39)"><path class="plane" d="M-40 -4H-7L-23 -33L-14 -33L14 -5L41 -4Q55 0 41 4L14 5L-14 32L-23 32L-7 4H-40L-51 15H-56L-51 0L-56 -15H-51Z" fill="#fff"/></g>`
      break
    case 4:
      art=`${repeat(14,i=>`<path d="M${i*36-150} 220l140 -220v220" fill="none" stroke="#87bbff" opacity=".23"/>`)}
      <g transform="rotate(-6 200 110)"><rect x="109" y="39" width="191" height="151" rx="19" fill="#b8d5ff"/><rect x="109" y="38" width="191" height="44" rx="12" fill="#507df9"/>
      <path d="M146 23V53M262 23V53" stroke="white" stroke-width="10" stroke-linecap="round"/>
      ${repeat(15,i=>`<rect class="datebox" style="--d:-${i*.23}s" x="${133+i%5*32}" y="${95+Math.floor(i/5)*29}" width="21" height="18" rx="4" fill="#2b5696"/>`)}</g>
      <circle cx="292" cy="159" r="41" fill="#102954" stroke="#9de8ff" stroke-width="5"/><path d="M292 130V159L311 171" fill="none" stroke="white" stroke-linecap="round" stroke-width="4"/>`
      break
    case 5:
      art=`<circle cx="205" cy="114" r="88" fill="#f754ad"/>${repeat(7,i=>`<path d="M110 ${121+i*11}h190" stroke="${base}" stroke-width="${i+1}"/>`)}
      <path d="M0 174H410V220H0Z" fill="#291047"/>${repeat(18,i=>`<path d="M205 147L${i*48-200} 220" stroke="#bf5aff"/>`)}
      <g class="hovering"><path d="M86 84L206 36L324 84L206 132Z" fill="#1c1354" stroke="#77fff4" stroke-width="4"/><path d="M140 112V147Q206 184 272 147V112L206 139Z" fill="#1c1354" stroke="#77fff4" stroke-width="3"/><path d="M206 83L305 95V148" stroke="#ffe471" stroke-width="4" fill="none"/><circle cx="305" cy="148" r="7" fill="#ffe471"/></g>${confetti()}`
      break
    case 6:
      art=`${glow(205,110,155)}<g opacity=".2" stroke="#bbffed">${repeat(18,i=>`<path d="M${i*25} 0v220M0 ${i*25}h410"/>`)}</g>
      <path d="M205 188C165 156 89 98 137 49Q171 17 205 57Q246 17 276 49C323 98 246 156 205 188" fill="#124e53" stroke="#a8ffed" stroke-width="3"/>
      <path d="M15 110H147L159 96L176 125L197 70L216 150L232 110H395" stroke="#afffec" fill="none" stroke-width="5" class="pulseLine"/>`
      break
    case 7:
      art=`${[60,152,257,350].map((x,i)=>`<path class="beam" style="--d:-${i*.8}s" d="M${x} 0l${i<2?40:-174} 220h134Z" fill="${i%2?'#26dcff':'#ff48cd'}" opacity=".25"/>`).join('')}
      ${repeat(45,i=>{let h=10+Math.abs(Math.cos(i*.31)*Math.sin(i*.11))*129;return `<rect class="bar" style="--d:-${i*.37}s" x="${27+i*8}" y="${108-h/2}" width="5" height="${h}" rx="2" fill="${i%3?'#ffade8':'#7bfcff'}"/>`})}
      ${repeat(29,i=>`<circle fill="#180d32" cx="${i*15}" cy="${205+Math.sin(i)*7}" r="15"/>`)}`
      break
    default:
      art=`${glow(205,110,140)}<g transform="translate(205 110)"><g class="spin">${repeat(12,i=>`<ellipse rx="112" ry="43" transform="rotate(${15*i})" stroke="${accent}" stroke-width="2" fill="none" opacity=".62"/>`)}</g><circle r="35" fill="${base}"/><path d="M-17 0H17M0 -17V17" stroke="${accent}" stroke-width="4" stroke-linecap="round"/></g>`
  }
  return `<svg class="scene" viewBox="0 0 410 220" aria-hidden="true">
    <defs><radialGradient id="${id}glow"><stop stop-color="#fff0a4" stop-opacity=".84"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}bg" r=".7"><stop stop-color="${light}"/><stop offset="1" stop-color="${base}"/></radialGradient></defs>
    <rect width="410" height="220" fill="url(#${id}bg)"/>
    ${repeat(17,i=>`<circle class="spark" style="--d:-${i*.61}s" cx="${i*83%410}" cy="${i*i*47%220}" r="1.6" fill="white"/>`)}
    ${art}</svg>`
}
