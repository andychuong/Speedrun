import type { DiagramSymbol } from "./diagram-symbol-schema.ts";
import { at, disc, line, repeat } from "./motion-theme.ts";

const ink = "#191918";
const white = "#fff";
const rust = "#C44126";
const wire = (path: string, color = ink, width = 7) => line(path, color, width);
const solid = (path: string, fill = white) =>
  `<path d="${path}" fill="${fill}" stroke="${ink}" stroke-width="7"/>`;
const ring = (x: number, y: number, r: number, fill = white) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="7"/>`;
const upright = (x: number, y: number, content: string) =>
  `<g transform="translate(${x} ${y}) rotate(90)">${content}</g>`;

/** Circuit drawings carry more detail than a pictogram, so a panel draws them larger. */
export const CIRCUIT_SCALE = 1.4;

const HALF = 27;
const zigzag = `M-${HALF} 0l4.5-13 9 26 9-26 9 26 9-26 9 26 4.5-13`;
const rays = (color: string) => wire("M2-27l11-13M17-23l11-13", color, 5);
const burst = repeat(8, (i) => {
  const a = (i * Math.PI) / 4 + 0.39;
  const [x, y] = [Math.cos(a), Math.sin(a)];
  return wire(
    `M${(x * 30).toFixed(1)} ${(y * 30).toFixed(1)}L${(x * 43).toFixed(1)} ${(y * 43).toFixed(1)}`,
    rust,
    5,
  );
});

type Part = Extract<DiagramSymbol, { loop: unknown }>["loop"][number];

const parts: Record<Part, (accent: string, lit: boolean) => string> = {
  resistor: () => wire(zigzag),
  led: (c, lit) =>
    wire(`M-${HALF} 0H-14M14 0H${HALF}`) +
    solid("M-14-17V17L14 0Z", lit ? c : white) +
    wire("M14-17V17") +
    (lit ? rays(c) : ""),
  lamp: (c, lit) =>
    wire(`M-${HALF} 0H-19M19 0H${HALF}`) +
    ring(0, 0, 19, lit ? c : white) +
    wire("M-13-13L13 13M-13 13L13-13", ink, 5),
  motor: (c, lit) =>
    wire(`M-${HALF} 0H-19M19 0H${HALF}`) +
    ring(0, 0, 19, lit ? c : white) +
    wire("M-9 9V-8L0 3L9-8V9", ink, 5),
};

const cell = wire("M-22-10H22", ink, 7) + wire("M-12 10H12", ink, 11);
const groundMark = wire("M-20 0H20M-12 10H12M-4 20H4");
const plus = (x: number, y: number, color = ink) =>
  wire(`M${x - 8} ${y}h16M${x} ${y - 8}v16`, color, 5);
const arrowhead = (x: number, y: number, color: string) =>
  wire(`M${x + 9} ${y - 9}l-10 9 10 9`, color, 6);

/** A battery on the left drives up to three parts in one loop along the top wire. */
export function circuitLoop(
  { loop, state }: Extract<DiagramSymbol, { loop: unknown }>,
  accent: string,
) {
  const [left, right, top, bottom] = [-112, 112, -56, 62];
  const lit = state === "on";
  const slot = (right - left) / loop.length;
  const centers = loop.map((_, i) => left + slot * (i + 0.5));
  const topWire = [left, ...centers.flatMap((x) => [x - HALF, x + HALF]), right];
  const runs = repeat(topWire.length / 2, (i) =>
    wire(`M${topWire[i * 2]} ${top}H${topWire[i * 2 + 1]}`),
  );
  const drawn = loop
    .map((part, i) => {
      const hot = state === "overload" && i === 0;
      const body =
        hot && part === "led"
          ? parts.led(rust, false) + solid("M-14-17V17L14 0Z", rust)
          : parts[part](accent, lit);
      return at(centers[i] ?? 0, top, body + (hot ? burst : ""));
    })
    .join("");
  const sides = wire(`M${left} ${top}V-10M${left} 10V${bottom}M${right} ${top}V${bottom}`);
  const floor =
    state === "open"
      ? wire(`M${left} ${bottom}H-22M22 ${bottom}H${right}`) +
        disc(-22, bottom, 7, rust) +
        disc(22, bottom, 7, rust)
      : wire(`M${left} ${bottom}H${right}`) + (lit ? arrowhead(0, bottom, accent) : "");
  return runs + sides + floor + at(left, 0, cell) + plus(left - 36, -14) + drawn;
}

/** A battery on the left drives two parts side by side, each on a branch of its own. */
export function parallelBranches(
  { branches, state }: Extract<DiagramSymbol, { branches: unknown }>,
  accent: string,
) {
  const [left, right, top, bottom] = [-112, 112, -56, 62];
  const columns = [8, right];
  const middle = (top + bottom) / 2;
  const drawn = branches
    .map((part, i) => {
      const x = columns[i] ?? right;
      const gone = state === "open" && i === 1;
      const lit = state === "on" || (state === "open" && i === 0);
      const leads = wire(`M${x} ${top}V${middle - HALF}M${x} ${middle + HALF}V${bottom}`);
      const body = gone
        ? disc(x, middle - HALF, 7, rust) + disc(x, middle + HALF, 7, rust)
        : upright(x, middle, parts[part](accent, lit));
      return leads + body;
    })
    .join("");
  const rails = wire(
    `M${left} ${top}V-10M${left} 10V${bottom}M${left} ${top}H${right}M${left} ${bottom}H${right}`,
  );
  const [x0] = columns;
  const joints = disc(x0 ?? 0, top, 6, ink) + disc(x0 ?? 0, bottom, 6, ink);
  const flow = state === "plain" ? "" : arrowhead(-52, bottom, accent);
  return rails + joints + flow + at(left, 0, cell) + plus(left - 36, -14) + drawn;
}

const question = (x: number, y: number) =>
  wire(`M${x - 10} ${y - 12}q0-12 10-12q11 0 11 10q0 8-11 13v7`, rust, 6) +
  disc(x, y + 24, 4.5, rust);

/** A chip reads one input pin. A resistor and a button each join the pin to a rail. */
export function inputPin(
  { pin, button }: Extract<DiagramSymbol, { pin: unknown }>,
  accent: string,
) {
  const node = 34;
  const [supply, earth] = [-76, 54];
  const pressed = button === "pressed";
  const resistorTo = (rail: number) =>
    wire(`M${node} 0V${rail}`) +
    `<rect x="${node - 16}" y="${rail / 2 - HALF}" width="32" height="${HALF * 2}" fill="${white}"/>` +
    upright(node, rail / 2, wire(zigzag));
  const buttonTo = (rail: number) => {
    const [near, far] = [rail * 0.28, rail * 0.78];
    const bar = pressed ? node : node + 16;
    return (
      wire(`M${node} 0V${near}M${node} ${far}V${rail}`) +
      disc(node, near, 6, ink) +
      disc(node, far, 6, ink) +
      wire(`M${bar} ${near}V${far}`, pressed ? accent : ink, 8) +
      wire(`M${bar + 7} ${(near + far) / 2}h16`, ink, 5)
    );
  };
  const up = pin === "pullUp" ? resistorTo(supply) : pin === "pullDown" ? buttonTo(supply) : "";
  const below = pin === "pullDown" ? resistorTo(earth) : buttonTo(earth);
  const rail = up
    ? wire(`M${node - 18} ${supply}H${node + 18}`) + plus(node + 36, supply, accent)
    : "";
  const high = pin === "pullUp" ? !pressed : pin === "pullDown" ? pressed : pressed ? false : null;
  const reading =
    ring(node, 0, 10, high ? accent : white) + (high === null ? question(node + 46, -8) : "");
  const chipBody =
    solid("M-118-40H-52V40H-118Z") +
    solid("M-97-40a12 12 0 0 0 24 0Z", accent) +
    wire("M-130-18H-118M-130 18H-118M-52-18H-40M-52 18H-40", ink, 5);
  return (
    chipBody + wire(`M-40 0H${node}`) + up + below + rail + at(node, earth, groundMark) + reading
  );
}

export const electronicSymbols = {
  battery: (c: string) =>
    solid("M-66-34H52V34H-66Z") +
    solid("M52-16H68V16H52Z", ink) +
    solid("M-66-34H-22V34H-66Z", c) +
    plus(26, 0) +
    wire("M-52 0h16", white, 5),
  resistor: (c: string) =>
    wire("M-80 0H-48M48 0H80") +
    solid("M-48-22H48V22H-48Z", "#F1E3C6") +
    repeat(3, (i) => wire(`M${-26 + i * 20}-22V22`, i === 1 ? ink : c, 9)) +
    wire("M34-22V22", "#B8902F", 9),
  led: (c: string) =>
    wire("M-14 30V78M14 30V64") +
    solid("M-36 30V-18a36 36 0 0 1 72 0V30Z", c) +
    wire("M-44 30H44") +
    wire("M-14-22q0-14 14-14", white, 6) +
    wire("M50-48l16-16M62-24l20-10M26-66l8-20", c, 6),
  diode: (c: string) =>
    wire("M-80 0H-26M26 0H80") + solid("M-26-32V32L26 0Z", c) + wire("M26-32V32", ink, 9),
  capacitor: (c: string) =>
    wire("M-80 0H-14M14 0H80") +
    wire("M-14-42V42", ink, 11) +
    wire("M14-42V42", c, 11) +
    plus(-42, -30),
  switch: (c: string) =>
    wire("M-80 0H-34M34 0H80") +
    wire("M-34 0L28-38", c, 9) +
    disc(-34, 0, 9, ink) +
    disc(34, 0, 9, ink),
  button: (c: string) =>
    wire("M-80 26H-34M34 26H80") +
    disc(-34, 26, 9, ink) +
    disc(34, 26, 9, ink) +
    wire("M-44-6H44", c, 9) +
    wire("M0-6V-44M-18-44H18"),
  transistor: (c: string) =>
    ring(8, 0, 58) +
    wire("M-80 0H-18") +
    wire("M-18-34V34", ink, 10) +
    wire("M-18-14L40-48V-78M-18 14L40 48V78") +
    solid("M30 42l-22-4 12-18Z", c),
  ground: () => wire("M0-60V0") + wire("M-54 0H54M-34 24H34M-14 48H14"),
  chip: (c: string) =>
    repeat(4, (i) => wire(`M-76 ${-45 + i * 30}H-50M50 ${-45 + i * 30}H76`, ink, 6)) +
    solid("M-50-68H50V68H-50Z", "#3B3B39") +
    solid("M-14-68a14 14 0 0 0 28 0Z", c) +
    disc(-32, 48, 6, white),
  multimeter: (c: string) =>
    solid("M-50-78H50V56H-50Z", c) +
    solid("M-36-64H36V-26H-36Z") +
    ring(0, 14, 22) +
    wire("M0 14L14-4", ink, 6) +
    wire("M-24 56V72q0 8-12 8H-70M24 56V72q0 8 12 8H70", rust, 5),
  breadboard: (c: string) =>
    solid("M-82-56H82V56H-82Z") +
    wire("M-70 0H70", c, 9) +
    repeat(7, (col) =>
      repeat(4, (row) => disc(-63 + col * 21, (row < 2 ? -42 : 18) + (row % 2) * 22, 4.5, ink)),
    ),
  solderingIron: (c: string) =>
    wire("M-74 68L-18 12", c, 24) +
    wire("M-18 12L30-36", ink, 12) +
    solid("M24-30L52-70L62-60Z", "#B9BCC0") +
    wire("M66-26q-10 10 0 20q10 10 0 20", "#9AA0A6", 5),
};

type Circuit = Extract<DiagramSymbol, { loop: unknown } | { branches: unknown } | { pin: unknown }>;

export function isElectronic(symbol: DiagramSymbol): symbol is Circuit {
  return (
    typeof symbol === "object" && ("loop" in symbol || "branches" in symbol || "pin" in symbol)
  );
}

export function drawCircuit(symbol: Circuit, accent: string) {
  if ("loop" in symbol) return circuitLoop(symbol, accent);
  return "branches" in symbol ? parallelBranches(symbol, accent) : inputPin(symbol, accent);
}
