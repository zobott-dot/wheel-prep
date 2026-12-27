/* The people on stage. Every one is an original character drawn here in code: a head, hair, clothes and an expression.
   face(who, mood) returns an SVG string. Moods: calm, happy, wow, oops, think. */
const CAST = {};
{
const INK = "#2b0c14";
/* ---------- hair: [behind the head, in front of it] ---------- */
const HAIR = {
  long: c => [`<path d="M26 46C22 14 78 14 74 46c1 14 5 26 2 36-7 5-14 3-16-2H40c-2 5-9 7-16 2-3-10 1-22 2-36z" fill="${c}"/>`, `<path d="M30 42c1-15 11-20 20-20s19 5 20 20c-4-8-9-12-15-12-7 5-17 7-25 12z" fill="${c}"/>`],
  bob: c => [`<path d="M25 50C20 16 80 16 75 50c1 9 1 15-3 20-6 2-11-1-12-6H40c-1 5-6 8-12 6-4-5-4-11-3-20z" fill="${c}"/>`, `<path d="M29 45c-1-15 9-23 21-23s22 8 21 23c-3-5-5-9-7-11-10 3-20 3-28 0-3 3-5 6-7 11z" fill="${c}"/>`],
  curls: c => [[[30, 34, 12], [40, 23, 12], [54, 20, 12], [67, 28, 12], [73, 42, 11], [73, 56, 10], [27, 47, 11], [27, 59, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join(""), [[37, 29, 8], [47, 26, 8], [57, 27, 8], [65, 32, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("")],
  bun: c => [`<circle cx="50" cy="15" r="10" fill="${c}"/><path d="M29 46C26 18 74 18 71 46z" fill="${c}"/>`, `<path d="M30 42c0-14 9-20 20-20s20 6 20 20c-5-7-12-11-20-11s-15 4-20 11z" fill="${c}"/>`],
  pony: c => [`<path d="M68 28c14-2 18 14 13 30-2 8-8 12-10 8 3-10-1-22-7-30z" fill="${c}"/><path d="M29 46C26 18 74 18 71 46z" fill="${c}"/>`, `<path d="M30 43c-1-14 8-21 20-21s21 7 20 21c-4-9-8-12-11-13-9 4-21 4-29 13z" fill="${c}"/>`],
  crop: c => [`<path d="M29 44C25 17 75 17 71 44z" fill="${c}"/>`, `<path d="M29 43c-2-15 9-22 21-22 13 0 23 7 21 22-2-6-4-9-6-11-10 1-20-1-26-3-4 3-8 7-10 14z" fill="${c}"/>`],
  part: c => [`<path d="M28 46C24 16 76 16 72 46z" fill="${c}"/>`, `<path d="M29 42c0-14 9-21 21-21 13 0 22 8 21 21-2-5-5-9-8-11-11 1-19-1-24-6-3 5-7 10-10 17z" fill="${c}"/>`],
  fade: c => [`<path d="M30 40C28 20 72 20 70 40z" fill="${c}"/>`, `<path d="M31 37c1-11 9-16 19-16s18 5 19 16c-6-5-12-6-19-6s-13 1-19 6z" fill="${c}"/>`],
  wave: c => [`<path d="M26 48C20 14 80 14 74 48c5 8 5 16 0 24-3 5-10 4-13-2H39c-3 6-10 7-13 2-5-8-5-16 0-24z" fill="${c}"/>`, `<path d="M30 44c0-14 8-22 20-22 11 0 20 7 20 22-3-8-10-13-16-14-6 2-9 6-14 7-5 0-8 3-10 7z" fill="${c}"/>`],
  bald: c => [`<path d="M29 50c-3-4-3-10 0-13l4 1v12zM71 50c3-4 3-10 0-13l-4 1v12z" fill="${c}"/>`, ""],
  quiff: c => [`<path d="M29.300 46C27.500 31 33 22 50 22s22.500 9 20.700 24z" fill="${c}"/>`, `<path d="M29.600 46c-.9-6-.7-12 .7-16.500C28 20.500 36.500 12.500 48 13c5-3 20-2.500 22.500 9 1 4 .3 6.500-.6 8.500 1.200 4.500 1.300 10 .5 15.500-.5-4.500-1.500-8.500-3.300-12-1-1.500-2.300-2.500-3.800-3-7 1.500-16 .3-22.300-3.500-2.300 2.500-5.300 4-7.500 7-1.900 3.500-3.300 7.500-3.900 11.500z" fill="${c}"/><path d="M36.500 25c1.500-4.500 6-7.500 12-7.500M44 26.500c2.500-3.500 9-6.500 17.500-5" fill="none" stroke="#ffffff30" stroke-width="1.400" stroke-linecap="round"/>`],
  slick: c => [`<path d="M29.300 46c-2-16 4-26 20.700-26s22.700 10 20.700 26z" fill="${c}"/>`, `<path d="M29.600 45C27.500 26 35 16.500 50 16.500S72.500 26 70.400 45c-1-5-2-8.500-3.400-11-4-5-10.200-7-17-7s-13 2-17 7c-1.400 2.500-2.400 6-3.400 11z" fill="${c}"/><path d="M38.500 27.500q1.500-5 6-7.500M46.500 25.800q1-4 4.500-6.800M55 26q1.500-3.500 4-5.500" fill="none" stroke="#ffffff38" stroke-width="1.300" stroke-linecap="round"/>`],
  mop: c => [`<path d="M29.300 46C27.500 31 33 22 50 22s22.500 9 20.700 24z" fill="${c}"/>`, `<path d="M29.600 46c-1.200-8-.5-14.500 3-18.500h34.800c3.500 4 4.200 10.500 3 18.500-.6-4.500-1.700-8.500-3.400-11.500H33c-1.700 3-2.800 7-3.400 11.500z" fill="${c}"/>` + [[33.500, 28, 5], [36.500, 22.500, 5.800], [42.500, 18, 6.900], [50, 16.500, 6.500], [57.500, 18, 6.900], [63.500, 22.500, 5.800], [66.500, 28, 5], [40, 29, 5.200], [46.500, 29.500, 5], [53.500, 29.500, 5], [60, 29, 5.200], [50, 24, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("")],
  fringe: c => [`<path d="M29.300 46c-2-16 4-26 20.700-26s22.700 10 20.700 26z" fill="${c}"/>`, `<path d="M29.500 46C27 27 34.500 17.500 50 17.500S73 27 70.500 46c-.8-3.800-1.700-7-2.900-9.600l-3.400-1.900-3.600 2.400-3.700-2.900-4 2.700-3.900-2.900-4 2.700-3.600-2.600-3.700 2.200-3.300-1.600c-1.700 2.500-2.700 6-3.400 11.500z" fill="${c}"/>`],
  tousle: c => [`<path d="M29.300 46C27.500 31 33 22 50 22s22.500 9 20.700 24z" fill="${c}"/>`, `<path d="M29.600 46c-1-6-.9-11.500.6-16.500l-2.700-2.800 4-1.700-.6-4.800 4.400.8 1.400-5.200 4 2.900 3.800-4.900 3.200 4.200 5.300-4.200 1.800 4.800 5.700-2.300.4 4.700 5.600-.3-1.200 4.500 5 1.600-1.600 3.300c1.700 5 2.300 10.500 1.700 15.900-.6-4.500-1.600-8.500-3.300-11.500l-3.800-2.200-3.700 2.200-4.200-3.300-4.800 2.500-4.500-3.500-4 3-3.700-1.400c-4.500 2.500-7.500 8-8.800 14.200z" fill="${c}"/>`]
};
/* ---------- extras drawn over the face ---------- */
/* a full beard, for a man's jaw and for the other one. Stubble grows in the same place */
const BEARD = man => man ? "M30.500 46c0 6.500.4 11.300 1.500 15.300 1 3.500 3.100 6.800 6.100 9.300 3.300 2.800 6.700 4.700 11.900 4.700s8.600-1.900 11.900-4.700c3-2.500 5.100-5.800 6.100-9.300 1.100-4 1.500-8.800 1.500-15.300-1.500 5-3.800 8.300-6.800 9.700-3.600-3-8.800-3.500-12.700-1.500-3.900-2-9.100-1.500-12.700 1.500-3-1.400-5.300-4.700-6.800-9.700z" : "M31 47c0 20 8 25 19 25s19-5 19-25c-3 7-7 9-9 9-3-3-7-3.500-10-1.500-3-2-7-1.500-10 1.500-2 0-6-2-9-9z";
const EXTRA = {
  glasses: c => `<g fill="#ffffff30" stroke="${c}" stroke-width="2.6"><circle cx="41" cy="47" r="7.6"/><circle cx="59" cy="47" r="7.6"/><path d="M48.600 46q1.400-1.500 2.800 0M33.400 46l-3-1M66.600 46l3-1" fill="none"/></g>`,
  square: c => `<g fill="#ffffff30" stroke="${c}" stroke-width="2.6"><rect x="33" y="40.500" width="15" height="12.500" rx="3"/><rect x="52" y="40.500" width="15" height="12.500" rx="3"/><path d="M48 46h4" fill="none"/></g>`,
  studs: c => `<circle cx="30.500" cy="54.500" r="2.800" fill="${c}"/><circle cx="69.500" cy="54.500" r="2.800" fill="${c}"/>`,
  hoops: c => `<g fill="none" stroke="${c}" stroke-width="2.200"><circle cx="30" cy="57" r="4"/><circle cx="70" cy="57" r="4"/></g>`,
  stache: c => `<path d="M38 57.500c4-4.500 9-4.500 12-1.500 3-3 8-3 12 1.500-4 3-8.500 2.800-12 .6-3.500 2.200-8 2.400-12-.6z" fill="${c}"/>`,
  beard: (c, man) => `<path d="${BEARD(man)}" fill="${c}"/>`,
  goatee: c => `<path d="M40.500 59.500c1.500-3.500 6-5.300 9.500-3.300 3.500-2 8-.2 9.500 3.300 1 3 1 6 .2 8.800-1.200 4.200-4.700 6.700-9.700 6.700s-8.500-2.500-9.700-6.700c-.8-2.800-.8-5.800.2-8.800z" fill="${c}"/>`,
  stubble: (c, man) => `<path d="${BEARD(man)}" fill="${c}" opacity=".24"/>`,
  cap: c => `<path d="M28 36C27 16 73 16 72 36z" fill="${c}"/><path d="M27 34h50c5 0 7 4 4 5H27z" fill="${c}"/><path d="M27 34.500h45" stroke="#0003" stroke-width="2"/><circle cx="50" cy="26" r="5.500" fill="#fff3da"/>`,
  freckles: () => `<g fill="#b8623c88"><circle cx="37" cy="54" r="1"/><circle cx="40" cy="56" r="1"/><circle cx="60" cy="56" r="1"/><circle cx="63" cy="54" r="1"/></g>`,
  usher: c => `<path d="M31 27l3-13h32l3 13z" fill="${c}"/><path d="M30.500 25.500h39v4.600h-39z" fill="#ffd35c"/><circle cx="50" cy="20" r="2.600" fill="#ffd35c"/><path d="M33 31c-1 12 3 32 10 38M67 31c1 12-3 32-10 38" fill="none" stroke="${INK}" stroke-width="1.400"/>`,
  band: c => `<path d="M29 38c1-15 9-20 21-20s20 5 21 20c-6-8-12-11-21-11s-15 3-21 11z" fill="${c}"/>`
};
/* ---------- things a player wins and can wear. Each one is [name, drawing]; the order is part of the look codes, so only add to the end ---------- */
const star5 = (x, y, r, k = .5) => "M" + Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * Math.PI / 180, q = i % 2 ? r * k : r; return (x + q * Math.cos(a)).toFixed(1) + " " + (y + q * Math.sin(a)).toFixed(1) }).join("L") + "z";
const PRIZE = CAST.prizes = [
  ["Nothing", ""],
  ["Tiara", `<path d="M30.500 33l-3.500-14 9 6.500 4.500-12.500 5.500 9.500L50 9l4 13.500 5.500-9.500L64 25.500l9-6.500-3.500 14q-19.500-9-39 0z" fill="#ffd35c" stroke="#c7831e" stroke-width="1.400" stroke-linejoin="round"/><g fill="#e4405a"><circle cx="50" cy="24" r="2.800"/><circle cx="27" cy="18.500" r="1.900"/><circle cx="73" cy="18.500" r="1.900"/></g><g fill="#2ec9ba"><circle cx="40.500" cy="25.800" r="2.100"/><circle cx="59.500" cy="25.800" r="2.100"/><circle cx="50" cy="8.800" r="2.100"/></g>`],
  ["Star shades", `<g stroke="#ffd35c" stroke-width="2.400" stroke-linejoin="round" fill="#2b0c14d9"><path d="${star5(40.500, 47.500, 10.500, .56)}"/><path d="${star5(59.500, 47.500, 10.500, .56)}"/></g><path d="M36 44l3.500-2M55 44l3.500-2" stroke="#fff" stroke-width="1.600" stroke-linecap="round" opacity=".75"/>`],
  ["Top hat", `<path d="M33.500 24L31 1.500h38L66.500 24z" fill="#2b1330"/><path d="M33 19l.6 5.500h32.800L67 19z" fill="#e4405a"/><path d="M23 24.500q27-5.500 54 0 1.500 4.500-3 5.500-24-5-48 0-4.500-1-3-5.500z" fill="#3a1c42"/><path d="M36 4l1.300 12" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".25"/>`],
  ["Party hat", `<path d="M50 3L35.500 28q14.500-5 29 0z" fill="#2ec9ba"/><path d="M45.300 11l9.400 0M41.500 17.600q8.500-2 17 0M37.800 24q12.200-4 24.400 0" stroke="#fff3da" stroke-width="2.600" fill="none"/><circle cx="50" cy="4" r="4" fill="#ffd35c"/><circle cx="46" cy="2.500" r="2" fill="#e4405a"/><circle cx="54" cy="2.500" r="2" fill="#e4405a"/>`],
  ["Crown", `<path d="M31 31L28 9.500l11 8L50 4l11 13.500 11-8L69 31q-19-7-38 0z" fill="#ffc933" stroke="#b9771a" stroke-width="1.500" stroke-linejoin="round"/><path d="M31.300 26q18.700-7 37.400 0L69 31q-19-7-38 0z" fill="#c81f45"/><g fill="#fff"><circle cx="28" cy="9" r="2.600"/><circle cx="72" cy="9" r="2.600"/><circle cx="50" cy="4.500" r="2.800"/></g><path d="M50 12.500l3 4-3 4-3-4z" fill="#2ec9ba"/>`],
  ["Feather boa", `<g fill="#d9317a">${[[15, 90, 8], [23, 84, 8], [32, 80, 8], [41, 80, 7.500], [50, 82, 7.500], [59, 80, 7.500], [68, 80, 8], [77, 84, 8], [85, 90, 8], [30, 92, 7], [31, 101, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g><g fill="#ff8fc0">${[[17, 87, 3.600], [26, 81, 3.600], [36, 78, 3.600], [46, 80, 3.400], [55, 80, 3.400], [64, 78, 3.600], [74, 81, 3.600], [83, 87, 3.600], [30, 90, 3.200]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`],
  ["Medal", `<path d="M36 73l9 17h10l9-17-5-1-9 14-9-14z" fill="#3d84d6"/><path d="M36 73l9 17h3l-9.500-17.500z" fill="#fff3da"/><circle cx="50" cy="92" r="8" fill="#ffc933" stroke="#b9771a" stroke-width="1.500"/><path d="${star5(50, 92, 4.600, .45)}" fill="#c81f45"/>`],
  ["Big bow", `<path d="M66 27L53 17q-3 9 0 19zM66 27l15-9q3 9-1 19z" fill="#e4405a"/><path d="M66 27l-9-3v7zM66 27l11-3-1 7z" fill="#0002"/><circle cx="66.500" cy="27" r="4" fill="#ffd35c"/>`]
];
/* ---------- backdrops that are won ---------- */
const BACK = {
  "@rays": `<rect width="100" height="100" fill="#c81f45"/><g fill="#e8536f">${Array.from({ length: 9 }, (_, i) => { const a = (i * 40 - 90) * Math.PI / 180, b = a + .35; return `<path d="M50 56L${(50 + 90 * Math.cos(a)).toFixed(0)} ${(56 + 90 * Math.sin(a)).toFixed(0)}L${(50 + 90 * Math.cos(b)).toFixed(0)} ${(56 + 90 * Math.sin(b)).toFixed(0)}z"/>` }).join("")}</g>`,
  "@confetti": `<rect width="100" height="100" fill="#0f5652"/>${[[14, 30], [22, 14], [36, 8], [62, 7], [78, 14], [88, 32], [10, 48], [91, 50], [84, 66], [15, 64], [50, 4], [28, 25], [73, 27], [8, 75], [93, 78]].map(([x, y], i) => `<rect x="${x - 2}" y="${y - 3}" width="4" height="6.500" rx="1" fill="${["#ffd35c", "#ff8fa3", "#8ecbf0", "#fff3da", "#f3863d"][i % 5]}" transform="rotate(${i * 47 % 180} ${x} ${y})"/>`).join("")}`,
  "@stars": `<rect width="100" height="100" fill="#1f2459"/><circle cx="82" cy="20" r="8" fill="#ffe9b0"/><circle cx="78.500" cy="18" r="7" fill="#1f2459"/><g fill="#ffe9b0">${[[14, 34, 3.400], [24, 14, 2.600], [40, 7, 2.200], [62, 9, 2.800], [91, 44, 2.600], [9, 56, 2.200], [88, 64, 2]].map(([x, y, r]) => `<path d="${star5(x, y, r, .4)}"/>`).join("")}</g>`,
  "@bulbs": `<rect width="100" height="100" fill="#4b0618"/><circle cx="50" cy="50" r="38" fill="#8e1331"/><g fill="#ffe2a0">${Array.from({ length: 20 }, (_, i) => `<circle cx="${(50 + 44 * Math.cos(i * Math.PI / 10)).toFixed(1)}" cy="${(50 + 44 * Math.sin(i * Math.PI / 10)).toFixed(1)}" r="3.200"/>`).join("")}</g>`
};
/* ---------- clothes ---------- */
const WEAR = {
  tee: (c, d) => `<path d="M10 102c2-20 17-27 31-28q9 8 18 0c14 1 29 8 31 28z" fill="${c}"/><path d="M41 74q9 9 18 0" fill="none" stroke="${d}" stroke-width="3"/>`,
  collar: (c, d) => `<path d="M10 102c2-20 17-27 31-28q9 8 18 0c14 1 29 8 31 28z" fill="${c}"/><path d="M40 72l10 14-11 6-6-15zM60 72L50 86l11 6 6-15z" fill="${d}"/>`,
  bow: (c, d) => `<path d="M10 102c2-20 17-27 31-28q9 8 18 0c14 1 29 8 31 28z" fill="${c}"/><path d="M42 74l8 28 8-28z" fill="#fff"/><path d="M50 81l-11-5v11zM50 81l11-5v11z" fill="${d}"/><circle cx="50" cy="81.300" r="2.600" fill="${INK}"/>`,
  blazer: (c, d) => `<path d="M10 102c2-20 17-27 31-28q9 8 18 0c14 1 29 8 31 28z" fill="${c}"/><path d="M41 74l9 28 9-28q-9 6-18 0z" fill="${d}"/><path d="M41 73l-7 9 12 20M59 73l7 9-12 20" fill="none" stroke="#0004" stroke-width="2"/>`,
  dots: (c, d) => `<path d="M10 102c2-20 17-27 31-28q9 8 18 0c14 1 29 8 31 28z" fill="${c}"/><g fill="${d}"><circle cx="25" cy="90" r="2.800"/><circle cx="38" cy="86" r="2.800"/><circle cx="50" cy="93" r="2.800"/><circle cx="63" cy="86" r="2.800"/><circle cx="75" cy="91" r="2.800"/></g>`,
  braces: (c, d) => `<path d="M10 102c2-20 17-27 31-28q9 8 18 0c14 1 29 8 31 28z" fill="${c}"/><path d="M32 76l3 26M68 76l-3 26" stroke="${d}" stroke-width="5"/><path d="M41 74l9 9 9-9" fill="none" stroke="#0003" stroke-width="2"/>`,
  tie: (c, d) => `<path d="M10 102c2-20 17-27 31-28q9 8 18 0c14 1 29 8 31 28z" fill="${c}"/><path d="M41 73.500l9 28.500 9-28.500q-9 7-18 0z" fill="${d}"/><path d="M47.300 79.500h5.400l1.100 3.500-1.800 2.500 2.400 17h-8.800l2.400-17-1.800-2.500z" fill="${c}"/><path d="M47.300 79.500h5.400l1.100 3.500-1.800 2.500 2.400 17h-8.800l2.400-17-1.800-2.500z" fill="#0003"/><path d="M41 73l-7 9 12 20M59 73l7 9-12 20" fill="none" stroke="#0004" stroke-width="2"/>`,
  jacket: (c, d) => `<path d="M10 102c2-20 17-27 31-28q9 8 18 0c14 1 29 8 31 28z" fill="${c}"/><path d="M42 73h16v7q-8 5-16 0z" fill="${d}"/><g fill="#ffd35c"><circle cx="50" cy="87" r="2.200"/><circle cx="50" cy="95" r="2.200"/></g>`
};
/* ---------- expressions ---------- */
const EYES = {
  calm: `<g fill="${INK}"><circle cx="41" cy="47" r="2.700"/><circle cx="59" cy="47" r="2.700"/></g>`,
  happy: `<g fill="none" stroke="${INK}" stroke-width="2.800" stroke-linecap="round"><path d="M37 48.500q4-5.500 8 0M55 48.500q4-5.500 8 0"/></g>`,
  wow: `<g fill="#fff"><circle cx="41" cy="46.500" r="4.800"/><circle cx="59" cy="46.500" r="4.800"/></g><g fill="${INK}"><circle cx="41" cy="46.500" r="2.600"/><circle cx="59" cy="46.500" r="2.600"/></g>`,
  oops: `<g fill="none" stroke="${INK}" stroke-width="2.800" stroke-linecap="round"><path d="M37.500 44.500l6 2.700-6 2.700M62.500 44.500l-6 2.700 6 2.700"/></g>`,
  think: `<g fill="${INK}"><circle cx="43" cy="45" r="2.700"/><circle cx="61" cy="45" r="2.700"/></g>`,
  shrug: `<g fill="${INK}"><circle cx="42.500" cy="46" r="2.700"/><circle cx="60.500" cy="46" r="2.700"/></g>`
};
const BROW = {
  calm: `M36.500 40.500q4.500-2.500 9 0M54.500 40.500q4.500-2.500 9 0`, happy: `M36.500 39q4.500-3.500 9 0M54.500 39q4.500-3.500 9 0`,
  wow: `M36 37q5-4 10 0M54 37q5-4 10 0`, oops: `M36.500 40.500l8-2.500M63.500 40.500l-8-2.500`, think: `M36.500 38.500q4.500-3 9 .5M54.500 40.500h9`, shrug: `M36.500 40q4.500-3 9-1.500M54.500 37.500q4.500-2.500 9 .5`
};
const MOUTH = {
  calm: `<path d="M43 60q7 5.500 14 0" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/>`,
  happy: `<path d="M39.500 58.500h21c0 8-4.500 11.500-10.500 11.500s-10.500-3.500-10.500-11.500z" fill="${INK}"/><path d="M41.500 59.500h17v3h-17z" fill="#fff"/><path d="M45 67.300q5-3.300 10 0-2 2.200-5 2.200t-5-2.200z" fill="#e4405a"/>`,
  wow: `<ellipse cx="50" cy="62.500" rx="5" ry="6.500" fill="${INK}"/>`,
  oops: `<path d="M41 63.500q3-4.500 6 0t6 0 6 0" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/>`,
  think: `<path d="M46 62q6-2 9 .5" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/>`,
  shrug: `<path d="M43 62.500q5 1.500 8.500 0t6-3.200" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/>`
};
/* a rim of lip, so a mouth can be seen in a beard: the outline of the same mouth, a little wider */
const rim = (mood, c) => MOUTH[mood].match(/^<[^>]+?(?=\/>)/)[0].replace(/ (fill|stroke[a-z-]*)="[^"]*"/g, "") + ` fill="none" stroke="${c}" stroke-width="${/fill="none"/.test(MOUTH[mood]) ? 5.8 : 3}" stroke-linecap="round" stroke-linejoin="round"/>`;
const WHO = {
  /* looks a player can choose */
  a: { bg: "#2ec9ba", skin: "#f4cba6", hair: ["bob", "#7a4a2b"], wear: ["blazer", "#c81f45", "#fff3da"], x: [["studs", "#ffd35c"]] },
  b: { bg: "#ef79a4", skin: "#f4cba6", hair: ["bob", "#7a4a2b"], wear: ["blazer", "#1d6f8f", "#fff3da"], x: [["studs", "#ffd35c"]] },
  c: { bg: "#f7c84b", skin: "#f6d3b5", hair: ["wave", "#c9c4bd"], wear: ["collar", "#7b3fa0", "#e9d9f5"], x: [["glasses", "#c81f45"]] },
  d: { bg: "#8ecbf0", skin: "#f6d3b5", hair: ["crop", "#a9a7ab"], wear: ["dots", "#1d6f8f", "#fff3da"], x: [["hoops", "#ffd35c"]] },
  e: { bg: "#f3a46b", skin: "#8a5636", hair: ["curls", "#2b1a18"], wear: ["collar", "#12857b", "#d8f5f0"], x: [["hoops", "#ffd35c"]] },
  f: { bg: "#c9a7e8", skin: "#c98f62", hair: ["long", "#2a1716"], wear: ["blazer", "#f3863d", "#fff3da"], x: [] },
  g: { bg: "#a6dcae", skin: "#f3c9a5", hair: ["pony", "#c8763a"], wear: ["tee", "#c81f45", "#8e1331"], x: [["freckles", ""]] },
  h: { bg: "#ffb3b8", skin: "#f0c39b", hair: ["part", "#5b4636"], wear: ["collar", "#3d84d6", "#ffffff"], x: [["square", "#2b0c14"]] },
  /* rivals */
  gus: { man: 1, bg: "#f7c84b", skin: "#eebf95", hair: ["bald", "#b9b2a8"], wear: ["braces", "#fff3da", "#c81f45"], x: [["stache", "#a9a198"]] },
  marlene: { bg: "#ef79a4", skin: "#f5d3b8", hair: ["bob", "#d8d3ca"], wear: ["collar", "#12857b", "#fff3da"], x: [["glasses", "#c81f45"], ["studs", "#ffffff"]] },
  theo: { man: 1, bg: "#8ecbf0", skin: "#b9774b", hair: ["mop", "#2b1713"], wear: ["tee", "#f3863d", "#a84f10"], x: [] },
  dottie: { bg: "#c9a7e8", skin: "#f7dcc6", hair: ["bun", "#efeae2"], wear: ["dots", "#e4405a", "#fff3da"], x: [["hoops", "#2ec9ba"]] },
  hank: { man: 1, bg: "#a6dcae", skin: "#e8b088", hair: ["crop", "#6b4226"], wear: ["collar", "#a33b2c", "#e9c46a"], x: [["beard", "#6b4226"], ["cap", "#1d6f8f"]] },
  priya: { bg: "#ffb26b", skin: "#a8693f", hair: ["long", "#1e1115"], wear: ["blazer", "#a3216a", "#ffd9ec"], x: [["studs", "#ffd35c"]] },
  bev: { bg: "#2ec9ba", skin: "#f3c6a0", hair: ["curls", "#b5452c"], wear: ["collar", "#fff3da", "#1d6f8f"], x: [["freckles", ""]] },
  otis: { man: 1, bg: "#b7a5f0", skin: "#7a4a2f", hair: ["fade", "#23120f"], wear: ["bow", "#5a2d86", "#f7c84b"], x: [["square", "#fff3da"]] },
  /* the house usher, who runs the evening */
  olive: { bg: "#ffd98a", skin: "#d9a273", hair: ["pony", "#4a2417"], wear: ["jacket", "#8e1331", "#ffd35c"], x: [["usher", "#8e1331"]] }
};
/* the order they stand in when somebody picks one; the letters themselves are part of the look codes, so they never change */
CAST.looks = "aijbckldemnfgoph";
/* the ones drawn as men */
CAST.man = l => "ijklmnop".includes(l);
/* ---------- a look somebody put together: the letter of the character they started from, then one digit for each choice.
   The last two digits, prizes they won, are left off when there are none. A digit is a place in its list, so only add to the end ---------- */
const PICK = CAST.pick = {
  hair: ["bob", "wave", "long", "pony", "bun", "curls", "part", "crop", "fade", "bald", "quiff", "slick", "mop", "fringe", "tousle"],
  tint: ["#1e1115", "#2b1a18", "#5b4636", "#7a4a2b", "#a8713f", "#8f3b1f", "#c8763a", "#d9a94e", "#ecd39a", "#a9a7ab", "#c9c4bd", "#efeae2", "#b5367a", "#1d7f8f"],
  skin: ["#f7dcc6", "#f6d3b5", "#f4cba6", "#f0c39b", "#e0ab7d", "#c98f62", "#a8693f", "#8a5636", "#6a3f28"],
  wear: ["blazer", "collar", "tee", "dots", "bow", "braces", "tie"],
  cloth: [["#c81f45", "#fff3da"], ["#1d6f8f", "#fff3da"], ["#7b3fa0", "#e9d9f5"], ["#12857b", "#d8f5f0"], ["#f3863d", "#fff3da"], ["#3d84d6", "#ffffff"], ["#2f6b3a", "#e6f2d8"], ["#2f2b45", "#f7c84b"], ["#fff3da", "#c81f45"], ["#d9548a", "#fff3da"]],
  specs: [null, ["glasses", "#c81f45"], ["glasses", "#2b0c14"], ["square", "#2b0c14"], ["square", "#8a4b23"], ["glasses", "#d9a21f"]],
  ears: [null, ["studs", "#ffd35c"], ["hoops", "#ffd35c"], ["studs", "#ffffff"], ["hoops", "#2ec9ba"]],
  more: [null, ["freckles", ""], ["stache", 0], ["beard", 0], ["goatee", 0], ["stubble", 0]],
  bg: ["#2ec9ba", "#ef79a4", "#f7c84b", "#8ecbf0", "#f3a46b", "#c9a7e8", "#a6dcae", "#ffb3b8", "@rays", "@confetti", "@stars", "@bulbs"],
  prize: PRIZE.map((_, i) => i), neck: [0, 6, 7]
}, KEYS = Object.keys(PICK);
/* the stock characters, in the same digits */
CAST.stock = { a: "032000100", b: "032010101", c: "1a1121002", d: "791310203", e: "517130204", f: "215040005", g: "362200016", h: "623153007",
  i: "a32150052", j: "808040033", k: "6a0672025", l: "d03230007", m: "b16120040", n: "c50580036", o: "9a7465034", p: "e71250011" };
CAST.read = code => { const d = [...(code.slice(1) || CAST.stock[code[0]] || CAST.stock.a)].map(c => parseInt(c, 36) || 0); return { man: CAST.man(code[0]) ? 1 : 0, ...Object.fromEntries(KEYS.map((k, i) => [k, Math.min(d[i] || 0, PICK[k].length - 1)])) } };
CAST.code = (base, o) => { const d = KEYS.map(k => (o[k] || 0).toString(36)).join(""), c = d.slice(0, 9) + d.slice(9).replace(/0+$/, ""); return c === CAST.stock[base] ? base : base + c };
CAST.build = o => { const t = PICK.tint[o.tint], own = x => x && [x[0], x[1] === 0 ? t : x[1]]; return { player: 1, man: o.man, bg: PICK.bg[o.bg], skin: PICK.skin[o.skin], hair: [PICK.hair[o.hair], t], wear: [PICK.wear[o.wear], ...PICK.cloth[o.cloth]], x: [own(PICK.more[o.more]), PICK.ears[o.ears], PICK.specs[o.specs]].filter(Boolean), prize: o.prize || 0, neck: PICK.neck[o.neck] || 0 } };
for (const l of CAST.looks) (WHO[l] ||= CAST.build(CAST.read(l))).player = 1;
CAST.ok = code => /^[a-p]([0-9a-z]{9,11})?$/.test(code);
/* "me" is the player's own art: a look, and faces drawn from their selfie if they took one */
CAST.setMe = (code, heads) => { WHO.me = code ? { ...CAST.build(CAST.read(code)), heads } : null };
const who = k => WHO[k] || (CAST.ok(k || "") ? WHO[k] = CAST.build(CAST.read(k)) : WHO.a);
/* ---------- a drawn head, or one drawn from a photo (portrait.js): [behind, shoulders and neck, head, in front] ---------- */
/* a man's neck is wider, his jaw squarer and his brows heavier */
const neck = (c, man) => `<path d="${man ? "M40.500 58h19v18q-9.500 7-19 0z" : "M42 58h16v18q-8 7-16 0z"}" fill="${c}"/>`, throat = man => `<path d="${man ? "M40.500 68q9.500 8 19 0v4q-9.500 7-19 0z" : "M42 66q8 8 16 0v5q-8 7-16 0z"}" fill="#0000001c"/>`;
const HEAD = "M31 43c0-15.500 8-20 19-20s19 4.500 19 20c0 18-8 29-19 29S31 61 31 43z", HEADM = "M30.500 43c0-15.500 8.300-20.500 19.500-20.500S69.500 27.500 69.500 43c0 7.500-.5 13-1.800 17.500-.9 3.200-2.900 6.200-5.700 8.500-3.200 2.700-6.500 4.500-12 4.500s-8.800-1.800-12-4.500c-2.800-2.300-4.800-5.300-5.700-8.500-1.300-4.500-1.800-10-1.800-17.500z";
/* A hat hides the top of the hair; a boa or a medal lies over the clothes; shades sit where the glasses go */
const HATS = [1, 3, 4, 5, 8], ROUND = [6, 7];
function parts(w, mood, id, full, blank) {
  const z = w.prize || 0, won = PRIZE[z]?.[1] || "", scarf = PRIZE[w.neck || (ROUND.includes(z) ? z : 0)][1], hat = HATS.includes(z) ? won : "", eyes = z === 2 ? won : "", h = HAIR[w.hair[0]](w.hair[1]), p = !blank && w.heads && (w.heads[mood] || w.heads.calm), wear = WEAR[w.wear[0]](w.wear[1], w.wear[2]) + scarf, X = eyes ? w.x.filter(x => !/glasses|square/.test(x[0])) : w.x;
  if (blank) return [h[0], neck(w.skin, w.man) + (full ? "" : throat(w.man)) + wear, `<circle cx="30.500" cy="49" r="4.600" fill="${w.skin}"/><circle cx="69.500" cy="49" r="4.600" fill="${w.skin}"/><path d="${w.man ? HEADM : HEAD}" fill="#fffaf0"/><path d="M34 44c0-12 6-17 16-17s16 5 16 17c0 15-7 25-16 25s-16-10-16-25z" fill="none" stroke="#c81f45" stroke-width="1.300" stroke-dasharray="3 3"/><g transform="translate(50 49)"><rect x="-10" y="-6" width="20" height="13.500" rx="2.600" fill="#c81f45"/><path d="M-4-6l1.800-3h4.400L4-6z" fill="#c81f45"/><circle cy=".8" r="4.200" fill="#fffaf0"/><circle cy=".8" r="2.300" fill="#c81f45"/></g>`, h[1] + hat];
  if (!p) {
    if (mood === "oops" && (w.player || w === WHO.olive)) mood = "shrug"; // a player takes a miss in stride, and so does the host; only the rivals wince
    const low = /beard|goatee|stubble/, under = X.filter(x => low.test(x[0])), over = X.filter(x => !low.test(x[0]));
    return [h[0], neck(w.skin, w.man) + (full ? "" : throat(w.man)) + wear, `<circle cx="30.500" cy="49" r="4.600" fill="${w.skin}"/><circle cx="69.500" cy="49" r="4.600" fill="${w.skin}"/><path d="${w.man ? HEADM : HEAD}" fill="${w.skin}"/>${under.map(x => EXTRA[x[0]](x[1], w.man)).join("")}${full || w.man ? "" : `<g fill="#e4405a" opacity=".22"><circle cx="37" cy="56" r="4"/><circle cx="63" cy="56" r="4"/></g>`}<g class="eyes">${EYES[mood]}</g><path d="${BROW[mood]}" fill="none" stroke="${INK}" stroke-width="${w.man ? 3.2 : "2.200"}" stroke-linecap="round" opacity="${w.man ? .85 : ".75"}"/><path d="${w.man ? "M49.200 49.500q-2.600 5 1.500 5.300" : "M49.500 50.500q-2 4 1.200 4.300"}" fill="none" stroke="#0004" stroke-width="1.800" stroke-linecap="round"/>${under.some(x => x[0] === "goatee" || w.man && x[0] === "beard") ? rim(mood, w.skin) : ""}${MOUTH[mood]}`, h[1] + hat + over.map(x => EXTRA[x[0]](x[1])).join("") + eyes]
  }
  /* the hair, glasses and earrings move to fit the face in the photo */
  const [l, r, ey] = p.ears, wide = Math.max(.84, Math.min(1.05, (r - l) / 37.4)), fitX = s => `<g transform="translate(50 0) scale(${wide.toFixed(3)} 1) translate(-50 0)">${s}</g>`, [a, b] = p.e, k = Math.hypot(b[0] - a[0], b[1] - a[1]) / 18, drop = (p.chin - 72.3).toFixed(1);
  const seat = s => `<g transform="translate(${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}) scale(${(k * 1.04).toFixed(3)}) translate(-50 -47)">${s}</g>`, on = X.map(x => /glasses|square/.test(x[0]) ? seat(EXTRA[x[0]](x[1])) : /studs|hoops/.test(x[0]) ? `<g transform="translate(0 ${(ey - 49).toFixed(1)})">${fitX(EXTRA[x[0]](x[1]))}</g>` : "").join(""), eye = i => p.i[i] ? `<circle cx="${p.i[i][0]}" cy="${p.i[i][1]}" r="${p.i[i][2]}" fill="${p.iris}"/><circle cx="${p.i[i][0]}" cy="${p.i[i][1]}" r="${(p.i[i][2] * .56).toFixed(2)}" fill="${INK}"/><circle cx="${(p.i[i][0] - p.i[i][2] * .34).toFixed(2)}" cy="${(p.i[i][1] - p.i[i][2] * .4).toFixed(2)}" r="${(p.i[i][2] * .27).toFixed(2)}" fill="#fff"/>` : "";
  const hairs = X.find(x => /beard|stache|goatee|stubble/.test(x[0])), few = hairs?.[0] === "stubble", fur = hairs ? `<path d="${p[few ? "beard" : hairs[0]] || ""}" fill="${hairs[1]}"${few ? ' opacity=".24"' : ""}/>` : X.some(x => x[0] === "freckles") ? EXTRA.freckles("") : "";
  return [fitX(h[0]), `<g transform="translate(0 ${drop})">${neck(p.skin, w.man)}${throat(w.man)}${wear}</g>`, `<circle cx="${l - .3}" cy="${ey}" r="4.400" fill="${p.skin}"/><circle cx="${r + .3}" cy="${ey}" r="4.400" fill="${p.skin}"/><defs><clipPath id="${id}h"><path d="${p.face}"/></clipPath><clipPath id="${id}e"><path d="${p.w || "M0 0"}"/></clipPath>${p.m ? `<clipPath id="${id}m"><path d="${p.m}"/></clipPath>` : ""}</defs><path d="${p.face}" fill="${p.skin}"/><g clip-path="url(#${id}h)"><path d="${p.h}" fill="${p.hi}"/><path d="${p.s}" fill="${p.lo}"/><path d="${p.d}" fill="${p.lo2}"/><g fill="#e4405a" opacity=".17">${p.cheeks.map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="3.800"/>`).join("")}</g><path d="${p.n}" fill="none" stroke="${p.lo2}" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round"/>${fur}<path d="${p.b}" fill="${p.brow}"/>${p.k ? `<path d="${p.k}" fill="none" stroke="${p.lo2}" stroke-width=".9" stroke-linecap="round"/>` : ""}<g class="eyes">${p.w ? `<path d="${p.w}" fill="#fffdf8" stroke="${INK}" stroke-opacity=".28" stroke-width=".5"/><g clip-path="url(#${id}e)">${eye(0)}${eye(1)}</g>` : ""}<path class="fat" d="${p.v}" fill="${p.ink}" stroke="${p.ink}"/></g><path class="fat" d="${p.l}" fill="${p.lip}" stroke="${p.lip2}"/>${p.m ? `<path d="${p.m}" fill="#4a1420"/><g clip-path="url(#${id}m)">${p.g ? `<path d="${p.g}" fill="#e4607a"/>` : ""}${p.t ? `<path d="${p.t}" fill="#fffdf8"/>` : ""}</g>` : `<path class="fat" d="${p.q}" fill="#4a1420" stroke="#4a1420"/>`}</g>`, fitX(h[1] + hat) + on + (eyes && seat(eyes))]
}
let uid = 0;
CAST.face = (k, mood = "calm", o = {}) => { const w = who(k), id = "f" + ++uid, [back, body, head, front] = parts(w, mood, id, 0, o.blank); return `<svg viewBox="0 0 100 100" aria-hidden="true" class="face${k === "me" ? " is-me" : ""}" data-m="${mood}"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#${id})">${BACK[w.bg] || `<rect width="100" height="100" fill="${w.bg}"/>`}<g class="bob">${back}${body}${head}${front}</g></g></svg>` };
/* ---------- a full figure for the big moments: arms up, or a shrug ---------- */
CAST.figure = (k, mood = "happy", o = {}) => {
  /* cream clothes would melt into the cream card behind them, so a figure wears a shade darker */
  let w = who(k); if (w.wear[1] === "#fff3da") w = { ...w, wear: [w.wear[0], "#e9d8b4", w.wear[2]] };
  const c = w.wear[1], up = mood === "happy" || mood === "wow", p = w.heads && (w.heads[mood] || w.heads.calm), skin = p ? p.skin : w.skin, [back, body, head, front] = parts(w, mood, "g" + ++uid, 1, o.blank);
  const arm = up ? `<path d="M22 92C4 80-6 52-8 24" /><path d="M78 92c18-12 28-40 30-68"/>` : `<path d="M20 92C4 96-10 88-16 74"/><path d="M80 92c16 4 30-4 36-18"/>`, hands = up ? `<circle cx="-8" cy="20" r="8"/><circle cx="108" cy="20" r="8"/>` : `<circle cx="-17" cy="70" r="8"/><circle cx="117" cy="70" r="8"/>`;
  return `<svg viewBox="-28 0 156 102" aria-hidden="true" class="figure${k === "me" ? " is-me" : ""}" data-m="${mood}"><g class="bob"><g fill="none" stroke="${c}" stroke-width="15" stroke-linecap="round">${arm}</g><g fill="${skin}">${hands}</g>${back}${body}${head}${front}</g></svg>`
};
/* A prize goes where it belongs: around the neck, or on the head. off: a second tap takes it back off */
CAST.don = (o, i, off) => { const n = PICK.neck.indexOf(i), was = ROUND.includes(o.prize) ? 0 : o.prize; return !i ? { ...o, prize: 0, neck: 0 } : n > 0 ? { ...o, prize: was, neck: off && o.neck === n ? 0 : n } : { ...o, prize: off && o.prize === i ? 0 : i } };
CAST.wears = (o, i) => i ? o.prize === i || PICK.neck[o.neck] === i : !o.prize && !o.neck;
CAST.show = (w, mood = "happy", o = {}) => { const was = WHO.tmp; WHO.tmp = w; const h = o.figure ? CAST.figure("tmp", mood, o) : CAST.face("tmp", mood, o); WHO.tmp = was; return h };
CAST.heads = () => WHO.me?.heads || null;
/* ---------- small pieces a player carries on the podium ---------- */
const PIECE = {
  wild: '<rect x="3" y="2" width="18" height="20" rx="3" fill="#fff" stroke="#c81f45" stroke-width="2"/><path d="M12 6l1.700 3.700 4 .4-3 2.700.9 3.900L12 14.700l-3.600 2 .9-3.900-3-2.700 4-.4z" fill="#c81f45"/>',
  prize: '<path d="M3 10h18v11H3z" fill="#5fae5a"/><path d="M2 7h20v4H2z" fill="#7cc877"/><path d="M10.500 7h3v14h-3z" fill="#fff3da"/><path d="M12 7C8 7 5 5 6.500 3S11 3 12 7c1-4 4-6 5.500-4S16 7 12 7z" fill="none" stroke="#fff3da" stroke-width="1.800"/>',
  mil: '<circle cx="12" cy="12" r="10.500" fill="#2ec9ba" stroke="#04312d" stroke-width="1.500"/><text x="12" y="16.500" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="13" fill="#04312d">1M</text>'
};
const PNAME = { wild: "Wild Card", prize: "Prize", mil: "Million wedge" };
CAST.piece = k => `<svg viewBox="0 0 24 24" class="piece" role="img" aria-label="${PNAME[k]}">${PIECE[k]}</svg>`;
/* ---------- a postcard from each trip ---------- */
const sky = (a, b) => `<rect width="200" height="126" fill="${a}"/><rect y="62" width="200" height="64" fill="${b}"/>`, sun = (x, y, c = "#ffe28a", r = 15) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const SCENE = {
  beach: sky("#8fdcf0", "#1f9fb8") + sun(150, 28) + '<path d="M0 96q50-16 110-4t90-6v40H0z" fill="#f3d79a"/><path d="M44 104c0-26 4-42 12-56l5 3c-7 16-9 32-9 54z" fill="#8a5a34"/><path d="M58 48C44 34 26 36 16 46c14-3 28-2 42 4zM58 48c2-16 18-24 32-20-12 4-22 11-28 22zM58 49c14-8 32-4 38 10-12-6-24-9-38-7zM57 49c-12 2-22 12-22 24 7-9 14-16 24-21z" fill="#2f9a58"/><path d="M112 104q16-12 32 0" fill="none" stroke="#e4405a" stroke-width="5"/>',
  city: sky("#ffc9a3", "#ffe6c2") + sun(44, 40, "#fff3d6", 13) + '<path d="M0 126V82h16V64h22v18h14V50h20v32h12V70h18v56z" fill="#c4694c"/><path d="M200 126V76h-18V58h-20v18h-10V44h-18v38h-14v44z" fill="#a84f3e"/><path d="M0 126v-16q50-10 100-2t100-4v22z" fill="#f7c84b"/><rect x="82" y="84" width="46" height="24" rx="4" fill="#ffd35c"/><path d="M87 89h10v8H87zM100 89h10v8h-10zM113 89h10v8h-10z" fill="#7a431f"/><circle cx="92" cy="110" r="4" fill="#2b0c14"/><circle cx="118" cy="110" r="4" fill="#2b0c14"/>',
  ski: sky("#8ec9f2", "#cfe9fb") + '<path d="M-10 126L58 30l40 56 28-36 84 76z" fill="#6f8fb8"/><path d="M58 30l20 28-10-2-10 8-9-9-9 3zM126 50l16 15-8-1-9 6-9-6z" fill="#fff"/><path d="M0 126q60-34 110-20t90-8v28z" fill="#fff"/><path d="M34 118l7-22 7 22zM160 116l8-26 8 26zM182 120l6-20 6 20z" fill="#23684a"/>',
  cruise: sky("#ffd9b0", "#1f7fa8") + sun(150, 50, "#ff9d5c", 18) + '<path d="M28 78h124l-14 22H44z" fill="#fff"/><path d="M50 62h80v16H50zM64 50h50v12H64z" fill="#fff3da"/><path d="M92 34h14v16H92z" fill="#e4405a"/><path d="M56 68h68M70 56h38" stroke="#1f7fa8" stroke-width="4" stroke-dasharray="6 5"/><path d="M36 90h108" stroke="#e4405a" stroke-width="4"/><path d="M0 104q12-7 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0v22H0z" fill="#16688c"/>',
  paris: sky("#c9b6f2", "#ffd9e4") + sun(156, 30, "#fff3da", 12) + '<path d="M0 92q50-12 100-4t100-4v42H0z" fill="#6fae7a"/><path d="M0 108q60-14 200 0v18H0z" fill="#5f9fc9"/><path d="M40 108q24-26 48 0M104 108q24-26 48 0" fill="none" stroke="#e9d8b4" stroke-width="8"/><path d="M20 84h160v10H20z" fill="#e9d8b4"/><path d="M30 84V58h30v26zM64 84V48h34v36zM102 84V56h30v28z" fill="#f4e4c8"/><path d="M28 58l17-13 17 13zM62 48l19-14 19 14zM100 56l17-12 17 12z" fill="#7a6fa8"/><path d="M36 66h6v8h-6zM48 66h6v8h-6zM72 58h6v9h-6zM84 58h6v9h-6zM108 64h6v8h-6zM120 64h6v8h-6z" fill="#7a6fa8"/>',
  light: sky("#9fd6ea", "#2f8fae") + '<path d="M96 126l8-34q40-14 96-6v40z" fill="#5b6b58"/><path d="M130 92l5-56h16l5 56z" fill="#fff"/><path d="M133 62h20l1 12h-22zM131 82h25l1 10h-27z" fill="#e4405a"/><path d="M132 26h22v10h-22z" fill="#ffe28a"/><path d="M130 26l13-10 13 10z" fill="#8e1331"/><path d="M132 30L20 14v30z" fill="#ffe28a66"/><path d="M0 104q10-6 20 0t20 0 20 0 20 0 20 0v22H0z" fill="#22748f"/>',
  ranch: sky("#ffb98a", "#ffe0b8") + sun(100, 60, "#fff0c4", 20) + '<path d="M0 90l30-26h28l14 16 26-10 24 14 30-28h30l18 20v50H0z" fill="#b5613f"/><path d="M0 100q90-16 200 0v26H0z" fill="#8a6a3a"/><path d="M0 104h200M0 114h200" stroke="#fff3da" stroke-width="4"/><path d="M24 96v26M74 96v26M124 96v26M174 96v26" stroke="#fff3da" stroke-width="6"/>',
  stage: sky("#2a1b4a", "#3c2566") + '<path d="M0 126V60h26V40h24v86zM200 126V54h-28V34h-22v92z" fill="#1c1033"/><path d="M10 70h6v6h-6zM10 84h6v6h-6zM34 52h6v6h-6zM34 68h6v6h-6zM158 48h6v6h-6zM158 64h6v6h-6zM182 68h6v6h-6zM182 84h6v6h-6z" fill="#ffe28a"/><path d="M52 58h96v26H52z" fill="#fff3da"/><path d="M52 58h96v26H52z" fill="none" stroke="#ffc933" stroke-width="5" stroke-dasharray="1 9" stroke-linecap="round"/><path d="M60 84h80v42H60z" fill="#8e1331"/><path d="M88 96h24v30H88z" fill="#2b0c14"/><path d="M66 68h68" stroke="#c81f45" stroke-width="7" stroke-dasharray="14 6"/>',
  vine: sky("#ffd58a", "#ffe9bf") + sun(48, 34) + '<path d="M0 84q50-26 100-8t100-14v64H0z" fill="#8fb65a"/><path d="M0 104q70-26 200-6v28H0z" fill="#5f8f3e"/><path d="M10 126q40-22 90-26M50 126q34-18 80-24M96 126q30-14 70-20M140 126q20-10 50-14" fill="none" stroke="#3f6a2a" stroke-width="6" stroke-dasharray="7 5"/><path d="M140 68V46h22v22z" fill="#fff3da"/><path d="M136 46l15-12 15 12z" fill="#c4694c"/>',
  ice: sky("#b8d8f0", "#4f8fb8") + '<path d="M0 84l26-34 20 18 26-40 30 40 24-22 34 34 20-16 20 20v10H0z" fill="#e8f5ff"/><path d="M72 28l30 40-18 4-12-14-12 12zM126 46l34 34-22-4z" fill="#a9cce6"/><path d="M0 90q50-8 100 0t100 0v36H0z" fill="#2f6f98"/><path d="M96 126c0-22 10-26 10-26s-14 2-22-8c12-4 20 2 24 6 4-4 12-10 24-6-8 10-22 8-22 8s10 4 10 26z" fill="#1b3f58"/>',
  green: sky("#a9d8ea", "#d6efdc") + sun(156, 26, "#fff3da", 12) + '<path d="M0 90q50-30 110-12t90-14v62H0z" fill="#58a65c"/><path d="M0 108q80-22 200-2v20H0z" fill="#3d8447"/><path d="M52 76V44h10v8h8v-8h10v8h8v-8h10v32z" fill="#9aa3a8"/><path d="M70 76V62q5-6 10 0v14z" fill="#3b4347"/><g fill="#fff"><ellipse cx="136" cy="102" rx="9" ry="6"/><ellipse cx="164" cy="108" rx="9" ry="6"/></g><g fill="#2b2b2b"><circle cx="145" cy="100" r="3"/><circle cx="173" cy="106" r="3"/></g>'
};
const CARD = ["beach", "city", "ski", "cruise", "paris", "light", "ranch", "stage", "beach", "vine", "ice", "green"];
CAST.postcard = (i, name) => `<div class="post"><svg viewBox="0 0 200 126" aria-hidden="true">${SCENE[CARD[i]]}</svg><b>${name}</b></div>`;
/* ---------- the bonus envelope, and the wedge that turns over ---------- */
CAST.envelope = (amount, note) => `<div class="env"><div class="slip"><b>${amount}</b><span>${note}</span></div><svg class="pouch" viewBox="0 0 240 150" aria-hidden="true"><path d="M4 24h232v122H4z" fill="#f3dcae"/><path d="M4 146L98 78h44l94 68z" fill="#fff3da"/><path d="M4 24l94 62-94 60zM236 24l-94 62 94 60z" fill="#f9e7c4"/></svg><svg class="flap" viewBox="0 0 240 90" aria-hidden="true"><path d="M4 2h232L132 82q-12 8-24 0z" fill="#ffeecb" stroke="#d9c08f" stroke-width="2"/><circle cx="120" cy="66" r="15" fill="#c81f45"/><path d="M120 57l2.700 5.900 6.400.7-4.800 4.300 1.300 6.300-5.600-3.200-5.600 3.200 1.300-6.300-4.800-4.300 6.400-.7z" fill="#fff3da"/></svg></div>`;
CAST.flip = back => `<div class="turnover"><svg viewBox="0 0 160 200" aria-hidden="true"><path class="ff" d="M80 196L8 26Q80-10 152 26z" fill="#4b0618" stroke="#ffe2a0" stroke-width="5"/><g class="ff" fill="#ffe2a0" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800"><text x="80" y="92" font-size="84">?</text></g><g class="bb"><path d="M80 196L8 26Q80-10 152 26z" fill="${back ? "#ffd35c" : "#1b0509"}" stroke="${back ? "#c81f45" : "#e4405a"}" stroke-width="5"/><text x="80" y="${back ? 62 : 58}" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${back ? 36 : 26}" fill="${back ? "#2b0c14" : "#fff"}">${back ? "$10,000" : "BANKRUPT"}</text></g></svg></div>`;
/* ---------- the rivals: how they play and what they say ----------
   buzz: earlier (+) or later (-) on toss-ups. sure: how often a buzz or solve is right. vowel: how often they buy.
   nerve: how long they keep spinning before solving (+ waits for more letters). flip: chance of turning a Mystery wedge. */
CAST.rivals = {
  gus: { name: "Gus", tag: "Never met a spin he didn't like.", buzz: 0, sure: 0, vowel: .16, nerve: .1, flip: .9, hi: ["Evening, all. Give that wheel some elbow!", "My knees are bad but my spin is good."], up: ["That's the stuff!", "Told you she was warm."], bust: ["Worth it. I'd do it again.", "Well, that's the price of fun."], win: ["Would you look at that.", "Drinks are on me. Small ones."], miss: ["Close only counts in horseshoes.", "Hm. Thought I had it."], you: ["Nice pull, kid.", "Now that was slick."] },
  marlene: { name: "Marlene", tag: "Buys every vowel. Solves early.", buzz: -.03, sure: .04, vowel: .82, nerve: -.08, flip: 0, hi: ["I brought my good glasses.", "Slow and steady, dear."], up: ["Lovely.", "One vowel at a time."], bust: ["Oh, for heaven's sake.", "And that's why I buy vowels."], win: ["There we are. Neat as a pin.", "I do like a tidy finish."], miss: ["I'll be thinking about that all night.", "Drat."], you: ["Very tidy, dear.", "I had half of that. Well played."] },
  theo: { name: "Theo", tag: "Fastest thumb in the room.", buzz: .12, sure: -.12, vowel: .4, nerve: .02, flip: .5, hi: ["Blink and you'll miss me.", "Is it buzzing time yet?"], up: ["Let's go!", "Quick hands!"], bust: ["Ouch. Moving on.", "Too fast, too fast."], win: ["Zoom!", "In and out."], miss: ["I buzzed before I thought.", "My thumb did that, not me."], you: ["Whoa. You were quicker.", "Okay, that was fast."] },
  dottie: { name: "Dottie", tag: "Quiet, then suddenly right.", buzz: -.06, sure: .06, vowel: .45, nerve: -.16, flip: .1, hi: ["Don't mind me.", "I'm only here for the snacks."], up: ["Oh, good.", "Mm-hm."], bust: ["Oh well.", "It happens to the best wheels."], win: ["I had a feeling.", "It just came to me."], miss: ["Not my night for that one.", "I'll hush now."], you: ["I saw it too. You were first.", "Beautifully done."] },
  hank: { name: "Hank", tag: "Talks to the wheel. It rarely listens.", buzz: .02, sure: -.05, vowel: .35, nerve: .06, flip: .6, hi: ["Come on now, be nice to old Hank.", "Biggest number, please and thank you."], up: ["That's my girl!", "Hot dog!"], bust: ["We had a deal, wheel.", "She heard me coming."], win: ["Somebody call my mother!", "How about that!"], miss: ["Well, shoot.", "I said it with confidence, though."], you: ["Hats off to you.", "I'd clap, but I'm sulking."] },
  priya: { name: "Priya", tag: "Counts letters in her sleep.", buzz: .06, sure: .05, vowel: .5, nerve: -.1, flip: .3, hi: ["May the best guess win.", "T, N, S. In that order."], up: ["As calculated.", "That was the odds."], bust: ["One in nine. It had to happen.", "Statistically rude."], win: ["The endings give it away.", "Clean board, clean solve."], miss: ["I skipped a step.", "Noted for next time."], you: ["Good read.", "You saw the ending first, didn't you?"] },
  bev: { name: "Bev", tag: "Bowling league champ. Loud about it.", buzz: .04, sure: 0, vowel: .4, nerve: 0, flip: .45, hi: ["Who's ready to lose politely?", "Warmed up and wide awake!"], up: ["Strike!", "Oh, I felt that one."], bust: ["Gutter ball.", "Right in the gutter."], win: ["Knocked 'em all down!", "Put it on my trophy."], miss: ["Seven-ten split. Rats.", "I had the first half."], you: ["Hey, great roll!", "Save some for the rest of us."] },
  otis: { name: "Otis", tag: "Dressed for the finale.", buzz: 0, sure: .02, vowel: .45, nerve: -.03, flip: .35, hi: ["The bow tie is for luck.", "I practiced my winning face."], up: ["Elegant.", "The tie approves."], bust: ["The tie is embarrassed for me.", "We do not speak of this."], win: ["And that's why I wore the tie.", "Thank you, thank you."], miss: ["I'll just straighten my tie.", "A rare miss."], you: ["That deserves a bow.", "Classy finish."] }
};
/* ---------- small drawings for the menus and the start of each part ---------- */
const WEDGE8 = ["#e4405a", "#f3863d", "#f7c84b", "#38b6a4", "#3d84d6", "#8d4bb0", "#ef79a4", "#5fae5a"].map((c, i) => { const f = a => [24 + 19 * Math.cos(a), 25 + 19 * Math.sin(a)].map(n => n.toFixed(1)).join(" "), a = (i * 45 - 112.5) * Math.PI / 180; return `<path d="M24 25L${f(a)}A19 19 0 0 1 ${f(a + Math.PI / 4)}Z" fill="${c}"/>` }).join("");
const ICON = {
  wheel: `<circle cx="24" cy="25" r="21.500" fill="${INK}"/>${WEDGE8}<circle cx="24" cy="25" r="6" fill="#fff3da" stroke="${INK}" stroke-width="2.500"/><path d="M19 1h10l-5 11z" fill="#fff3da" stroke="${INK}" stroke-width="2"/>`,
  lights: `<circle cx="24" cy="20" r="13" fill="#ffc933"/><path d="M18 34h12v4H18zM20 40h8v3h-8z" fill="${INK}"/><path d="M20 22l4-6 4 6-4 5z" fill="none" stroke="#c81f45" stroke-width="2.500"/>`,
  ladder: `<path d="M14 46L18 6M34 46L30 6" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M17 16h14M16 25h16M15 34h18" stroke="#c81f45" stroke-width="4" stroke-linecap="round"/><path d="M24 0l1.800 4 4.200.4-3.200 2.900 1 4.200-3.800-2.200-3.800 2.200 1-4.200-3.200-2.900 4.200-.4z" fill="#ffc933"/>`,
  shot: `<circle cx="24" cy="24" r="19" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="24" cy="24" r="13" fill="#c81f45"/><circle cx="24" cy="24" r="8" fill="#fff"/><circle cx="24" cy="24" r="4" fill="#c81f45"/><path d="M24 24L42 6M36 6h6v6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  cross: `<g fill="#fff" stroke="${INK}" stroke-width="2"><path d="M4 18h10v10H4zM14 18h10v10H14zM24 18h10v10H24zM14 8h10v10H14zM14 28h10v10H14z"/></g><path d="M34 18h10v10H34z" fill="#c81f45" stroke="${INK}" stroke-width="2"/>`,
  toss: '<circle cx="24" cy="24" r="20" fill="#fff"/><circle cx="24" cy="24" r="15.500" fill="#c81f45"/><path d="M26 13l-8 13h6l-2 9 9-13h-6z" fill="#fff"/>',
  trio: `<g stroke="${INK}" stroke-width="2"><path d="M3 6h11v11H3zM14 6h11v11H14zM14 18.500h11v11H14zM25 18.500h11v11H25zM3 31h11v11H3zM14 31h11v11H14z" fill="#fff"/><path d="M14 6h11v11H14zM14 18.500h11v11H14zM14 31h11v11H14z" fill="#2ec9ba"/></g>`,
  early: `<path d="M6 22L24 6h16v16L23 40z" fill="#2ec9ba" stroke="${INK}" stroke-width="2"/><circle cx="34" cy="13" r="3" fill="${INK}"/><path d="M17 23l9 8M21 19l9 8" stroke="${INK}" stroke-width="2.500"/>`,
  speed: `<circle cx="24" cy="26" r="17" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M24 26V16M24 26l7 4M19 5h10M24 5v5" stroke="#c81f45" stroke-width="3.500" stroke-linecap="round"/>`,
  bonus: `<rect x="5" y="12" width="38" height="26" rx="3" fill="#ffe2a0" stroke="${INK}" stroke-width="2.500"/><path d="M6 14l18 14 18-14" fill="none" stroke="${INK}" stroke-width="2.500"/><circle cx="24" cy="28" r="5" fill="#c81f45"/>`,
  stakes: `<path d="M24 46L5 9q19-10 38 0z" fill="#4b0618" stroke="#ffd35c" stroke-width="3" stroke-linejoin="round"/><text x="24" y="27" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="24" fill="#ffe2a0">?</text>`,
  weak: `<g fill="#fff" stroke="${INK}" stroke-width="2"><path d="M4 22h13v15H4zM18 22h13v15H18z"/></g><circle cx="27" cy="20" r="13" fill="#2ec9ba55" stroke="${INK}" stroke-width="3.500"/><path d="M36.500 30L45 40" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  decide: `<path d="M22 44V6h4v38z" fill="${INK}"/><path d="M8 9h28l6 5-6 5H8z" fill="#f3863d"/><path d="M40 23H12l-6 5 6 5h28z" fill="#2ec9ba"/>`,
  stage: `<rect x="16" y="4" width="16" height="24" rx="8" fill="#c81f45"/><path d="M10 20c0 18 28 18 28 0M24 34v8M15 43h18" fill="none" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/>`,
  write: `<path d="M4 30h13v14H4z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M18 30h13v14H18z" fill="#c81f45" stroke="${INK}" stroke-width="2"/><path d="M20 27l3-9L38 3l6 6-15 15z" fill="#f7c84b" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><path d="M20 27l3-9 6 6z" fill="#fff3da"/>`
};
CAST.icon = k => `<svg viewBox="0 0 48 48" class="icon" aria-hidden="true">${ICON[k] || ICON.wheel}</svg>`;
}
