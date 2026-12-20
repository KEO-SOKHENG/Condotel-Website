// Terminal banner for `npm run dev`, same style as the Website Portfolio one.
const ART = [
  ' ██████╗ ██████╗ ███╗   ██╗██████╗  ██████╗ ████████╗███████╗██╗     ',
  '██╔════╝██╔═══██╗████╗  ██║██╔══██╗██╔═══██╗╚══██╔══╝██╔════╝██║     ',
  '██║     ██║   ██║██╔██╗ ██║██║  ██║██║   ██║   ██║   █████╗  ██║     ',
  '██║     ██║   ██║██║╚██╗██║██║  ██║██║   ██║   ██║   ██╔══╝  ██║     ',
  '╚██████╗╚██████╔╝██║ ╚████║██████╔╝╚██████╔╝   ██║   ███████╗███████╗',
  ' ╚═════╝ ╚═════╝ ╚═╝  ╚═══╝╚═════╝  ╚═════╝    ╚═╝   ╚══════╝╚══════╝',
];
const FACE = ['224;242;254', '125;211;252', '56;189;248', '96;165;250', '59;130;246', '37;99;235'];
const RAINBOW = [[255, 59, 92], [255, 149, 0], [255, 214, 10], [34, 197, 94], [6, 182, 212], [59, 130, 246], [168, 85, 247]];
const LABEL = ' Condotel Website ';

const width = ART[0].length + 2; // inside the border
const color = process.stdout.isTTY;
const fg = (rgb) => (color ? `\x1b[38;2;${rgb}m` : '');
const reset = color ? '\x1b[0m' : '';

// Border color by column: one pass through the seven colors, left to right.
const rainbow = (col) => {
  const t = (col / (width + 1)) * (RAINBOW.length - 1);
  const i = Math.min(Math.floor(t), RAINBOW.length - 2);
  return fg(RAINBOW[i].map((v, k) => Math.round(v + (RAINBOW[i + 1][k] - v) * (t - i))).join(';'));
};
const edge = (chars) => chars.map((ch, col) => rainbow(col) + ch).join('') + reset;

const left = Math.floor((width - LABEL.length) / 2);
const top = ['╭', ...'─'.repeat(width), '╮'];
const bottom = ['╰', ...'─'.repeat(width), '╯'];
bottom.splice(left + 1, LABEL.length, ...LABEL);

const rows = ART.map((line, row) => {
  const art = line.replace(/█+|[^█ ]+/g, (part) => fg(part[0] === '█' ? FACE[row] : '30;64;175') + part);
  return `  ${rainbow(0)}│ ${art} ${rainbow(width + 1)}│${reset}`;
});

if (color) process.stdout.write('\x1b]0;Condotel\x07');
console.log([`  ${edge(top)}`, ...rows, `  ${edge(bottom)}`].join('\n'));
