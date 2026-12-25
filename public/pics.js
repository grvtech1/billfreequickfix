/* Small drawings of each problem, so people can pick by picture. Colours come from the theme. */
(() => {
  const svg = (inner) => `<svg class="pic" viewBox="0 0 96 72" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const paper = (x, y, w, h) => `<rect class="p-paper" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`;
  const line = (d, c = 'p-line') => `<path class="${c}" d="${d}"/>`;
  /* A bill: shop name, three item rows with prices, a total row. */
  const rows = (x, y, w) => line(`M${x + w * 0.28} ${y + 7}h${w * 0.44}`, 'p-bold')
    + [15, 21, 27].map((d) => line(`M${x + 5} ${y + d}h${w * 0.4}M${x + w - 12} ${y + d}h7`)).join('');
  const total = (x, y, w) => line(`M${x + 5} ${y}h${w * 0.3}M${x + w - 14} ${y}h9`, 'p-bold');
  const cross = (x, y) => `<circle class="p-bad" cx="${x}" cy="${y}" r="8"/>` + line(`M${x - 3} ${y - 3}l6 6m0-6l-6 6`, 'p-white');
  const plus = (x, y) => `<circle class="p-good" cx="${x}" cy="${y}" r="8"/>` + line(`M${x - 4} ${y}h8M${x} ${y - 4}v8`, 'p-white');
  const tick = (x, y) => `<circle class="p-good" cx="${x}" cy="${y}" r="8"/>` + line(`M${x - 4} ${y}l3 3 5-6`, 'p-white');
  const cut = (d) => line(d, 'p-cut');
  const screen = `<rect class="p-paper" x="12" y="8" width="72" height="46" rx="4"/>` + line('M40 54v8m16-8v8M32 63h32');
  const printer = `<path class="p-paper" d="M30 26V9h36v17"/><rect class="p-tint" x="18" y="26" width="60" height="25" rx="5"/>` + line('M68 34h2', 'p-bold');

  const PICS = {
    popup: screen + '<rect class="p-ghost" x="29" y="18" width="38" height="25" rx="3"/>' + line('M44 27a4 4 0 1 1 5.5 3.7c-1 .5-1.5 1.1-1.5 2.3m0 4v.1', 'p-ask'),
    nobill: '<rect class="p-paper" x="31" y="5" width="34" height="62" rx="6"/>' + line('M44 61h8') + '<path class="p-ghost" d="M37 16h22v20H45l-5 5v-5h-3z"/>' + line('M42 23h12M42 29h8', 'p-faint') + cross(65, 16),
    cut: paper(24, 6, 40, 60) + rows(24, 6, 48) + total(24, 56, 48) + '<rect x="64.7" y="4" width="12" height="64" class="p-hide"/>' + '<path class="p-ghost" d="M64 6h12v60H64"/>' + cut('M64 3v66'),
    noprint: printer + '<path class="p-ghost" d="M32 45h32v20H32z"/>' + cross(74, 52),
    data: paper(20, 6, 42, 60) + rows(20, 6, 42) + total(20, 56, 42) + '<rect class="p-mark" x="17" y="17" width="48" height="8" rx="2"/><rect class="p-mark" x="17" y="52" width="48" height="8" rx="2"/>' + cross(76, 21) + cross(76, 56),
    install: screen + line('M48 16v18m-7-7l7 7 7-7', 'p-go') + line('M35 43h26', 'p-bold') + cross(82, 14),
    newshop: '<path class="p-paper" d="M20 32v32h56V32"/><path class="p-tint" d="M16 30l6-18h52l6 18a7 7 0 0 1-12.8 0 7 7 0 0 1-12.8 0 7 7 0 0 1-12.8 0 7 7 0 0 1-12.8 0A7 7 0 0 1 16 30z"/><rect class="p-paper" x="42" y="44" width="13" height="20"/>' + plus(76, 56),
    branches: line('M48 26v10M20 46v-10h56v10M48 36v10') + '<rect class="p-tint" x="36" y="7" width="24" height="19" rx="3"/>' + [9, 37, 65].map((x) => `<rect class="p-paper" x="${x}" y="46" width="22" height="18" rx="3"/>`).join('') + line('M43 17h10M15 55h10M43 55h10M71 55h10', 'p-bold'),
    cutright: paper(24, 6, 38, 60) + rows(24, 6, 48) + total(24, 56, 48) + '<rect x="62.7" y="4" width="13" height="64" class="p-hide"/><path class="p-ghost" d="M62 6h13v60H62"/>' + cut('M62 3v66'),
    cutleft: paper(34, 6, 38, 60) + rows(24, 6, 48) + total(24, 56, 48) + '<rect x="20" y="4" width="13.3" height="64" class="p-hide"/><path class="p-ghost" d="M34 6H21v60h13"/>' + cut('M34 3v66'),
    cutbottom: paper(27, 4, 42, 46) + rows(27, 4, 42) + line('M32 40h17M57 40h7') + '<path class="p-ghost" d="M27 50v17h42V50"/>' + line('M32 60h14M55 60h9', 'p-faint') + cut('M22 50h52'),
    split: paper(29, 3, 38, 30) + rows(29, 0, 38) + paper(29, 41, 38, 28) + line('M34 49h16M55 49h7M34 55h16M55 55h7') + total(29, 63, 38) + cut('M22 37h52'),
    twopage: paper(12, 9, 32, 48) + rows(12, 9, 32) + line('M17 43h12M34 43h5') + paper(52, 15, 32, 48) + total(52, 25, 32),
    size: paper(10, 5, 44, 62) + '<rect class="p-tint" x="16" y="11" width="17" height="36" rx="1.5"/>' + line('M20 18h9M20 24h9M20 30h9M20 40h9') + line('M60 36h7m0 0l-3-3m3 3l-3 3', 'p-go') + paper(73, 17, 15, 38) + line('M76 24h9M76 30h9M76 36h9') + line('M76 47h9', 'p-bold'),
    turned: '<g transform="rotate(90 48 36)">' + paper(30, 10, 36, 52) + rows(30, 10, 36) + total(30, 54, 36) + '</g>' + line('M78 14a14 14 0 0 1 8 14m0 0l-4-3m4 3l3-4', 'p-cut2'),
    qr: paper(27, 4, 42, 64) + line('M39 11h18', 'p-bold') + line('M32 18h16M57 18h7M32 24h16M57 24h7') + '<rect class="p-ghost" x="37" y="33" width="22" height="22" rx="2"/>' + line('M45 41a3.5 3.5 0 1 1 4.8 3.200c-.9.4-1.3 1-1.3 2m0 3v.1', 'p-ask') + line('M41 62h14'),
    blackbar: paper(27, 4, 42, 64) + rows(27, 4, 42) + '<rect class="p-black" x="27" y="40" width="42" height="10"/>' + line('M32 58h14'),
    choose: printer + '<path class="p-paper" d="M32 45h32v19H32z"/>' + line('M38 52h12M38 58h18') + tick(74, 52),
    crash: screen + line('M24 18h48') + line('M41 27l14 14m0-14L41 41', 'p-ask') + cross(82, 14),
    zoom: screen + '<rect class="p-ghost" x="22" y="15" width="52" height="32" rx="3"/><rect class="p-tint" x="37" y="24" width="22" height="14" rx="2"/>' + line('M34 23l-6-4m0 5v-5h5M62 39l6 4m0-5v5h-5', 'p-go'),
    remote: '<rect class="p-tint" x="8" y="8" width="26" height="40" rx="4"/>' + line('M14 17h14M14 25h14') + line('M20 39h2', 'p-bold') + '<rect class="p-paper" x="52" y="18" width="36" height="25" rx="3"/>' + line('M66 43v7m8-7v7M60 51h20') + line('M36 29h12', 'p-cut') + cross(42, 58),
    drawer: '<rect class="p-tint" x="28" y="8" width="40" height="24" rx="4"/>' + line('M36 16h24') + '<rect class="p-paper" x="14" y="32" width="68" height="18" rx="3"/>' + line('M42 41h12', 'p-bold') + '<path class="p-ghost" d="M18 50v14h60V50"/>' + cross(80, 32),
    other: paper(27, 4, 42, 64) + line('M42 27a6.5 6.5 0 1 1 9 6c-1.9.8-2.7 2-2.7 4m0 7v.1', 'p-ask') + line('M36 57h24'),
  };
  globalThis.KBPics = (k) => (Object.hasOwn(PICS, k) ? svg(PICS[k]) : '');
})();
