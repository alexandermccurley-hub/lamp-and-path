// Silhouettes, drawn on a 64 x 56 box standing on its bottom edge. --lit is the one lighter tone.
const L = 'fill="var(--lit)"';
const GLYPH = {
  ark: `<path d="M3 34h58c-2 12-9 20-17 20H20C12 54 5 46 3 34z"/><path d="M14 22h36v12H14z"/><path d="M10 22 32 12l22 10z"/><path ${L} d="M20 26h5v5h-5zM30 26h5v5h-5zM40 26h5v5h-5z"/>`,
  tent: `<path d="M2 56 24 20l6-4 6 4 26 36z"/><path ${L} d="M30 24 21 56h19z"/><path d="M29 8h2v12h-2z"/>`,
  sinai: `<path d="M0 56 20 24l7 8L40 8l24 48z"/><path ${L} d="m40 8-7 12.500 5 3 4-4 5 2z"/>`,
  walls: `<path d="M2 56V24h5v5h5v-5h5v5h4V14h5v5h5v-5h5v5h5v-5h2v15h4v-5h5v5h5v-5h5v32z"/><path ${L} d="M27 56V44a5.500 5.500 0 0 1 11 0v12z"/>`,
  temple: `<path d="M4 50h56v6H4zM8 45h48v5H8zM12 20h40v5H12z"/><path d="M10 20 32 6l22 14z"/><path d="M14 25h6v20h-6zM25 25h5v20h-5zM35 25h5v20h-5zM45 25h6v20h-6z"/><path ${L} d="M30 28h5v17h-5z"/>`,
  crown: `<path d="M8 50 4 20l15 12L32 12l13 20 15-12-4 30z"/><path ${L} d="M10 43h44v4H10z"/><circle cx="4" cy="17" r="4"/><circle cx="32" cy="9" r="4"/><circle cx="60" cy="17" r="4"/>`,
  fire: `<path d="M10 48h44v8H10z"/><path ${L} d="M32 4c3 10 16 16 16 30 0 8-7 14-16 14S16 42 16 34c0-7 5-10 7-16 2 3 3 5 3 8 5-5 7-13 6-22z"/>`,
  gate: `<path d="M4 56V10h5v5h5v-5h5v14h26V10h5v5h5v-5h5v46H44V42a12 12 0 0 0-24 0v14z"/><path ${L} d="M10 24h4v7h-4zM50 24h4v7h-4z"/>`,
  scroll: `<path ${L} d="M12 12h40v34H12z"/><path d="M6 8h52v7H6zM6 43h52v7H6z"/><path d="M19 21h26v2.500H19zM19 27h26v2.500H19zM19 33h17v2.500H19z"/>`,
  veil: `<path d="M4 6h56v5H4z"/><path d="M8 11h22l-3 9 4 8-5 9 3 8-4 11H8z"/><path d="M56 11H36l-3 9 4 8-4 9 4 8-3 11h22z"/><path ${L} d="M30 11h6l-3 9 4 8-4 9 4 8-3 11h-9l4-11-3-8 5-9-4-8z"/><path ${L} d="M13 15h2v36h-2zM19 15h2v36h-2zM43 15h2v36h-2zM50 15h2v36h-2z" opacity=".35"/>`,
  bethlehem: `<path d="M2 56V40h12v-7h12v7h6V30h14v10h16v16z"/><path ${L} d="M18 56v-9a3 3 0 0 1 6 0v9zM36 36h5v6h-5zM51 46h5v5h-5z"/><path ${L} d="M24.0 1.0L25.9 8.4L32.5 4.5L28.6 11.1L36.0 13.0L28.6 14.9L32.5 21.5L25.9 17.6L24.0 25.0L22.1 17.6L15.5 21.5L19.4 14.9L12.0 13.0L19.4 11.1L15.5 4.5L22.1 8.4z"/>`,
  ship: `<path d="M4 40h56c-3 9-9 14-16 14H20C13 54 7 49 4 40z"/><path d="M31 6h2.500v34H31z"/><path ${L} d="M36 9c12 5 17 15 17 27H36zM28 14v22H12c2-10 8-18 16-22z"/>`,
  city: `<path d="M2 56V32h9V22h9v10h5V14h14v18h5V20h9v12h9v24z"/><path ${L} d="M28 56V42a4 4 0 0 1 8 0v14zM30 20h4v6h-4zM8 38h4v6H8zM52 38h4v6h-4z"/>`,
  star: `<path ${L} d="M32.0 4.0L35.8 18.8L49.0 11.0L41.2 24.2L56.0 28.0L41.2 31.8L49.0 45.0L35.8 37.2L32.0 52.0L28.2 37.2L15.0 45.0L22.8 31.8L8.0 28.0L22.8 24.2L15.0 11.0L28.2 18.8z"/><circle ${L} cx="7" cy="12" r="2.5"/><circle ${L} cx="57" cy="47" r="2.5"/><circle ${L} cx="56" cy="8" r="1.8"/>`,
  tree: `<path d="M29 56c1-8 1-14-1-22h8c-2 8-2 14 1 22z"/><path d="M32 4c9 0 14 5 15 11 7 1 10 6 9 12-1 7-8 10-14 8-6 5-14 5-20 0C15 37 9 33 8 27c-1-6 3-11 9-12C18 9 23 4 32 4z"/><circle ${L} cx="22" cy="24" r="3"/><circle ${L} cx="41" cy="20" r="3"/><circle ${L} cx="34" cy="31" r="3"/>`,
  tower: `<path d="M8 56V44h48v12zM14 44V32h36v12zM20 32V20h24v12zM26 20v-9h7l3 4 2-3v8z"/><path ${L} d="M29 56V48a3 3 0 0 1 6 0v8zM30 36h4v8h-4zM30 24h4v8h-4z"/>`,
  altar: `<path d="M12 36h40v20H12zM8 30h48v7H8z"/><path ${L} d="M32 8c2 7 9 9 9 16 0 4-4 6-9 6s-9-2-9-6c0-5 7-8 9-16z"/>`,
  pyramid: `<path d="M0 56 26 14l26 42z"/><path ${L} d="m26 14 9 42h17z"/><path d="m40 56 12-20 12 20z"/>`,
  river: `<path d="M0 34c8-6 14-6 21 0s14 6 22 0 14-6 21 0v22H0z"/><path ${L} d="M4 44c6-4 11-4 17 0s13 4 19 0 13-4 20 0v3c-7-4-14-4-20 0s-13 4-19 0-11-4-17 0z"/><path d="M8 34V14h2v18zM14 32V8h2v24zM50 34V12h2v20zM56 32V18h2v14z"/>`,
  field: `<path d="M0 48c20-6 44-6 64 0v8H0z"/><path ${L} d="M12 48V22c-5-2-5-8 0-14 5 6 5 12 1 14v26zM31 46V16c-5-2-5-8 0-14 5 6 5 12 1 14v30zM50 48V24c-5-2-5-8 0-14 5 6 5 12 1 14v24z"/>`,
  tomb: `<path d="M2 56C4 26 18 12 34 12s26 16 28 44z"/><path ${L} d="M20 56V42a11 11 0 0 1 22 0v14z"/><circle cx="49" cy="44" r="12"/>`,
  cup: `<path ${L} d="M14 10h36c0 16-7 25-18 25S14 26 14 10z"/><path d="M30 34h4v14h10v6H20v-6h10z"/>`,
  road: `<path ${L} d="M10 56c10-10 30-10 24-20S20 26 32 14h4c-8 10 10 12 14 22 3 9-8 12-14 20z"/><path d="M46 14h12v10H46zM44 14l8-6 8 6zM4 24h10v8H4zM2 24l7-5 7 5z"/>`
};
const glyph = (n, c = '') => `<svg class="glyph ${c}" viewBox="0 0 64 56" aria-hidden="true">${GLYPH[n]}</svg>`;

function rnd(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
// A ridge from left to right, as a closed path in a w x h box.
function ridge(seed, w, h, base, amp, n) {
  const r = rnd(seed * 7919 + 11), p = [];
  for (let i = 0; i <= n; i++) p.push([w * i / n, base - amp * r()]);
  let d = `M0 ${h}L0 ${p[0][1].toFixed(1)}`;
  for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], m = (a[0] + b[0]) / 2; d += `C${m.toFixed(1)} ${a[1].toFixed(1)} ${m.toFixed(1)} ${b[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; }
  return d + `L${w} ${h}Z`;
}
const hills = (seed, far, near, w = 400, n = 5) => `<svg class="hills" viewBox="0 0 ${w} 100" preserveAspectRatio="none" aria-hidden="true"><path fill="${far}" d="${ridge(seed + 3, w, 100, 74, 34, n)}"/><path fill="${near}" d="${ridge(seed + 40, w, 100, 88, 18, n + 1)}"/></svg>`;
