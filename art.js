const ink = '#28293a',
  paper = '#fff9e8',
  red = '#ff6246',
  gold = '#ffd050',
  mint = '#55c6a0'
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const rect = (x, y, w, h, c, r = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const path = (d, c = 'none') => `<path d="${d}" fill="${c}"/>`
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const group = (x, y, k, body) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`
const svg = (v, body, w = 2.5) =>
  `<svg preserveAspectRatio="xMidYMid slice" viewBox="${v}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`
function product(p, raw = false) {
  const pics = [
    path('M10 15L17 7V3H34V7L40 15V44H10Z', paper) +
      path('M10 15H40L34 7H17M17 7H34M33 8L30 15V44') +
      rect(10, 21, 20, 16, '#70bcff', 0) +
      path('M36 21V36M15 28Q20 23 25 28', paper),
    path('M5 31Q6 16 24 11Q43 7 45 24Q47 37 31 39H12Q4 38 5 31Z', '#ffb04e') +
      path('M13 18Q21 17 20 24M22 13Q30 12 30 20M32 12Q39 13 39 19'),
    path(
      'M24 15C3 5 2 32 14 42Q18 46 24 43Q33 48 40 34C49 15 36 9 24 15Z',
      red,
    ) +
      path('M24 16L21 5M24 12Q26 1 38 4Q36 14 24 12', '#8bcf69') +
      path('M13 27Q13 22 17 21'),
    rect(12, 9, 25, 35, gold) +
      rect(17, 4, 14, 6, mint) +
      dot(24, 28, 8, '#ff9348') +
      path('M23 20L28 16'),
    path('M4 23L26 8Q39 12 44 21V39H4Z', gold) +
      path('M4 23L44 21') +
      dot(18, 30, 3, '#f49c46') +
      dot(32, 34, 2, red),
    path('M4 38Q0 10 24 10T44 38L27 27H21Z', '#ed9444') +
      path('M10 15L18 31L30 31L38 15L31 12L29 8H18L16 12Z', gold) +
      path('M16 12L21 30M31 12L27 30'),
    path('M5 33Q31 36 34 5L40 7Q46 42 13 42Z', gold),
    path('M9 12H39L35 44H13Z', red) +
      rect(7, 7, 34, 7, paper) +
      dot(24, 27, 8, paper),
  ]
  return raw ? pics[p] : svg('0 0 48 48', pics[p], 2.2)
}
const names = ['Аня', 'Миша', 'Лиза', 'Саша', 'Ира', 'Дима']
function person(i) {
  const skin = [
      '#ffce99',
      '#ffdab2',
      '#b97a58',
      '#ffbf86',
      '#ffd9b5',
      '#df996c',
    ][i],
    hair = ['#733c2c', ink, ink, '#bb5a37', '#ed9438', '#553531'][i],
    shirt = ['#aa92ff', gold, red, mint, '#f488b3', '#73adfa'][i]
  return `<g stroke-width="2.6">${i % 2 ? '' : rect(-27, -89, 54, 60, hair, 22)}
 ${rect(-15, -35, 12, 32, '#4e6794') + rect(3, -35, 12, 32, '#4e6794') + rect(-18, -8, 16, 8, paper) + rect(2, -8, 18, 8, paper)}
 ${rect(-20, -55, 40, 34, shirt, 11) + rect(-23, -41, 10, 20, skin, 5) + rect(13, -41, 10, 20, skin, 5)}
 ${rect(-24, -86, 48, 42, skin, 19) + path('M-25 -65Q-33 -93 0 -93Q29 -93 25 -63Q14 -66 9 -78Q1 -66 -25 -65Z', hair)}
 ${dot(-7, -61, 1.5, ink) + dot(11, -61, 1.5, ink) + path('M-1 -54Q3 -50 7 -54')}
 <g stroke="none">${dot(-14, -55, 3, '#f58a70') + dot(17, -55, 3, '#f58a70')}</g>
 ${i === 0 || i === 3 ? dot(0, -95, 6, gold) + path('M-26 -76Q-23 -99 0 -96Q24 -96 25 -76Z', gold) + rect(-28, -83, 56, 10, gold, 5) : i === 1 ? path('M-27 -77Q-17 -108 22 -85L36 -79L36 -75H-27Z', red) : ''}
 ${i === 2 || i === 5 ? dot(-8, -61, 8, 'none') + dot(12, -61, 8, 'none') + path('M0 -61H4') : ''}</g>`
}
const portrait = (i) => svg('-41 -105 82 82', person(i))
function tree(x, y, k) {
  return group(
    x,
    y,
    k,
    path('M-8 0L-4 -99H5L9 0Z', '#ad7250') +
      path(
        'M-9 -58C-44 -49 -66 -94 -43 -115C-61 -148 -32 -174 -17 -170C8 -209 56 -174 46 -141C87 -118 58 -57 30 -64Q12 -44 -9 -58Z',
        '#67bc76',
      ) +
      `<g stroke="none">${dot(-18, -138, 28, '#99d772') + dot(9, -155, 24, '#99d772') + dot(12, -130, 24, '#99d772')}</g>` +
      path(
        'M0 -28V-112M0 -67L27 -95M0 -82L-24 -104M-31 -144L-25 -149M19 -132L25 -138',
      ),
  )
}
function shop(stage) {
  const wall = stage ? '#87d8bc' : '#ffce58'
  return group(
    400,
    0,
    1,
    `
 ${rect(-158, 83, 316, 201, wall, 5) + rect(-162, 268, 324, 17, '#b97954') + rect(-165, 76, 330, 18, '#e89b48')}
 ${rep(17, (i) => path('M' + (-144 + i * 18) + ' 230v36'))}
 ${rect(-139, 124, 278, 96, '#805544') + rect(-55, 135, 110, 81, '#b6e4e6')}
 ${rep(2, (j) =>
   group(
     j ? 62 : -134,
     0,
     1,
     rep(2, (k) =>
       group(
         0,
         k * 31,
         1,
         rep(5, (i) =>
           rect(
             3 + i * 14,
             154,
             10,
             22,
             [red, gold, mint, paper, '#94baff'][(i + j + k) % 5],
           ),
         ) + rect(0, 175, 73, 5, '#ffbd73'),
       ),
     ),
   ),
 )}
 ${group(0, 235, 0.89, person(1)) + rect(-146, 208, 292, 15, paper) + rect(-121, 190, 43, 18, '#85afb7') + rect(-115, 181, 31, 14, '#badad9')}
 ${rep(3, (j) => group(64 + j * 29, 206, 0.54, product(j + 1, true)))}
 ${rect(-174, 91, 348, 16, ink)}
 ${rep(11, (i) => {
   let x = -187 + i * 34,
     a = -165 + 30 * i
   return (
     path(
       `M${a} 95h30L${x + 34} 134v6a17 15 0 0 1 -34 0v-6Z`,
       i % 2 ? paper : red,
     ) + path(`M${x} 134h34`)
   )
 })}
 ${rect(-110, 33, 220, 58, ink, 13) + rect(-110, 28, 220, 58, paper, 13)}
 <text x="0" y="69" text-anchor="middle" fill="${ink}" stroke-width="1" font-size="${stage ? 29 : 34}" font-weight="1000" letter-spacing="2">${stage ? 'МАГАЗИН' : 'ЛАРЁК'}</text>
 ${[-1, 1].map((d) => group(92 * d, 56, 0.7, path('M0 -13L4 -4L13 0L4 4L0 13L-4 4L-13 0L-4 -4Z', gold))).join('')}
 ${rect(-32, 237, 64, 23, mint)}<text x="0" y="253" text-anchor="middle" font-size="10" stroke="none" fill="${ink}" font-weight="900">ОТКРЫТО</text>`,
  )
}
function scene(stage, i) {
  return svg(
    '0 0 800 350',
    `<g stroke="none">
 ${rect(0, 0, 800, 350, '#a5e1fc') + dot(674, 61, 34, '#ffe273')}
 ${[42, 229, 489, 731].map((x, i) => group(x, 48 + (i % 3) * 18, 1, dot(0, 0, 19, paper) + dot(22, 4, 15, paper) + rect(-36, 4, 83, 14, paper, 7))).join('')}
 ${rep(13, (i) => group(i * 68, 80 + ((i * 47) % 80), 1, rect(0, 0, 65, 166, '#82c4de') + rep(12, (j) => rect(8 + (j % 3) * 19, 12 + Math.floor(j / 3) * 22, 10, 14, '#b9e8f5'))))}
 </g>${rect(-4, 224, 808, 95, '#a3d973') + rect(-5, 270, 810, 90, '#f6d8ae') + rect(-4, 329, 810, 26, '#d7b998')}
 ${rep(10, (j) => path(`M${j * 85} 329v23`))}
 <g stroke="#d7ae88">${path('M0 301H800M110 271L80 301M656 301L680 329M300 301L292 329M496 271L506 301')}</g>
 ${tree(152, 254, 0.88) + tree(758, 262, 1.27) + tree(29, 265, 1.24)}
 ${rep(2, (i) => group(i * 617, 0, 1, path('M-5 269V242Q10 218 35 239Q55 198 88 228Q123 201 130 236Q159 216 185 250V269Z', '#69bd7a') + rep(6, (j) => dot(12 + j * 29, 246 + (j % 2) * 9, 4, j % 2 ? paper : gold))))}
 ${group(46, 234, 1, rect(7, 0, 103, 23, '#de8854') + path('M7 11H110M16 24V52M102 24V52') + rect(0, 29, 116, 10, '#ed9a65'))}
 ${rect(202, 278, 392, 13, '#c89b76', 6) + shop(stage)}
 ${group(176, 217, 1, path('M0 66L10 0H63L74 66H65L60 57H13L9 66Z', '#f3ac68') + rect(15, 6, 43, 45, '#345256') + path('M24 19H47M25 25H43M29 40L38 32L44 39', paper))}
 ${group(
   555,
   229,
   1,
   rep(2, (k) =>
     group(
       k * 24,
       25 - k * 32,
       1,
       rep(4, (j) => dot(9 + 15 * j, 0, 9, k ? '#ff7850' : '#b4d858')) +
         rect(0, 4, 64, 25, '#e69856') +
         path('M0 16H63M9 5V29M54 5V29'),
     ),
   ),
 )}
 ${[305, 490, 687].map((x, j) => `<ellipse cx="${x}" cy="310" rx="33" ry="6" stroke="none" fill="#cfa883"/>${group(x, 309, j === 0 ? 1.12 : 0.98, `<g class="bob b${j}">${person((i + [0, 3, 2][j]) % 6)}</g>`)}`).join('')}
 ${group(314, 153, 0.85, rect(-31, 0, 62, 47, 'white', 15) + path('M-12 46L-14 56L0 46', 'white') + group(-19, 3, 0.8, product(B().p, true)))}`,
    2.4,
  )
}
