// Original pictograms, drawn on a common 48px grid for the doors and game pieces.
const paths = [
  'M9 39h30V20H9zM6 20h36l-5-9H11zM20 39V26h8v13M21 7h6',
  'M10 12h28v20H27l-6 7v-7H10zM17 21h2m5 0h2m5 0h2',
  'M10 34h15l-3-4v-9a5 5 0 0 0-10 0v9zM16 38h3m8-9h13l-3-4v-9a4 4 0 0 0-8 0v9zM32 33h3',
  'M24 39S8 30 8 20c0-8 11-11 16-2 5-9 16-6 16 2 0 10-16 19-16 19zM16 9l-5-4m21 4 5-4',
  'M16 15 12 7h24l-4 8c3 4 10 11 10 18 0 10-36 10-36 0 0-7 7-14 10-18zm0 0h16m-3 0 7 6',
  'M10 39V13L24 6l14 7v26zM18 33c2-11 10-11 12 0M24 20a4 4 0 1 0 0-.1',
  'M18 17a6 6 0 1 1 10 5l-4 3v5m0 6v1M8 24a16 16 0 1 1 32 0 16 16 0 1 1-32 0',
  'M6 26h36l-6 11H12zM7 26c4-14 30-14 34 0M24 14v9m-7-7 3 7m11-7-3 7',
  'M7 9h34v29H7zM8 11l16 14 16-14m-1 25L29 25M9 36l10-11',
  'M8 15h20v14H15l-5 6v-6H8zM31 21h9v14h-4v5l-7-5h-7v-3',
  'M9 34l5-17 11 7L37 9v25zM13 38h20m-1-27 5-3 3 5',
  'M9 13h22v21H9zM31 17h5c7 0 7 11 0 11h-5m-17-11v12m6-12v12m6-12v12',
  'M17 12h14v5H17zM24 12V8m0 9c-17 0-17 23 0 23s17-23 0-23zm-9 10 18 6m-17-10 17 4',
  'M9 17h12l3 4 3-4h12m0 11H27l-3-4-3 4H9m-1-5h32',
  'M24 7a17 17 0 1 0 0 34 17 17 0 1 0 0-34zm0 0v34M7 24h34M12 12l24 24m0-24L12 36',
  'M18 39V15a7 7 0 0 1 14 0v4h6v-4a13 13 0 0 0-26 0v24zm-5-10 5-4m-5-7 5-4m1-5 4 4m6-5 1 6',
  'M9 11h30v20H23l-9 7v-7H9zM16 22l3-5 3 5m4-5h6m-3 0v7',
  'M10 36l7-21 17 17zm13-20 5-6m4 12 7-4m-8-9 4-3m-6 9h4m5 9h3',
  'M8 12h20v25H8zM20 8h20v25h-9M15 19l7 10m0-10-7 10',
  'M15 9h18v9c0 6-4 11-9 11s-9-5-9-11zm0 4H8c0 6 2 10 8 11m17-11h7c0 6-2 10-8 11m-8 5v9m-9 0h18',
  'M8 12h32L24 29zm16 17v9m-9 0h18m-5-20 10-12m-22 15h16',
  'M7 39l11-20 6 9L32 9l9 30zM27 21l5 4 4-4M13 28l5 3 4-3',
  'M12 20h24v19H12zM16 20v-7a8 8 0 0 1 16 0v7m-8 7v6',
  'M8 10h32v28H8zM14 16h20v16H14zM23 19l7 5-7 5z',
  'M24 5l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z'
];
export function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('icon');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', paths[id - 1]);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '2.4');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}
