/**
 * Ornaments from the كلشي طيب brand guideline (assets/brand-sheet.jpg):
 * rounded star · four-point sparkle · ornamental star tile · scalloped
 * flower carrying the smile mark. Colours are the guideline swatches.
 *
 * Every primitive draws in its own local box centred on (x, y) with size s,
 * so compositions can place them freely inside one <svg>.
 */

export const BRAND_COLORS = {
  raspberry: "#DB4664",
  yellow: "#F1B324",
  green: "#0A9762",
  cream: "#FCEDCC",
} as const;

type BrandColor = keyof typeof BRAND_COLORS;

type PlaceProps = {
  x: number;
  y: number;
  /** Rendered size of the 24-unit icon box */
  s: number;
  rotate?: number;
};

function place({ x, y, s, rotate = 0 }: PlaceProps): string {
  const k = s / 24;
  return `translate(${x - s / 2} ${y - s / 2}) rotate(${rotate} ${s / 2} ${s / 2}) scale(${k})`;
}

/** Chubby five-point star with rounded tips — filled or outlined. */
const STAR_POINTS = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 === 0 ? 9.4 : 4.9;
  const a = -Math.PI / 2 + (i * Math.PI) / 5;
  return `${(12 + r * Math.cos(a)).toFixed(2)},${(12.6 + r * Math.sin(a)).toFixed(2)}`;
}).join(" ");

export function BrandStar({
  color = "yellow",
  outline = false,
  ...p
}: PlaceProps & { color?: BrandColor; outline?: boolean }) {
  const c = BRAND_COLORS[color];
  return (
    <polygon
      transform={place(p)}
      points={STAR_POINTS}
      fill={outline ? "none" : c}
      stroke={c}
      strokeWidth={outline ? 2.2 : 2.6}
      strokeLinejoin="round"
    />
  );
}

/** Four-point concave sparkle (the pattern unit). */
export function BrandSparkle({
  color = "green",
  ...p
}: PlaceProps & { color?: BrandColor }) {
  return (
    <path
      transform={place(p)}
      d="M12 1.5 Q13.4 10.6 22.5 12 Q13.4 13.4 12 22.5 Q10.6 13.4 1.5 12 Q10.6 10.6 12 1.5Z"
      fill={BRAND_COLORS[color]}
    />
  );
}

/** Ornamental four-point star tile with an inner outline and a centre dot. */
export function BrandTile({
  color = "raspberry",
  accent = "yellow",
  center = "green",
  ...p
}: PlaceProps & { color?: BrandColor; accent?: BrandColor; center?: BrandColor }) {
  return (
    <g transform={place(p)}>
      <path
        d="M12 1 L15.2 8.8 L23 12 L15.2 15.2 L12 23 L8.8 15.2 L1 12 L8.8 8.8Z"
        fill={BRAND_COLORS[color]}
        stroke={BRAND_COLORS[accent]}
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path
        d="M12 5.5 L13.9 10.1 L18.5 12 L13.9 13.9 L12 18.5 L10.1 13.9 L5.5 12 L10.1 10.1Z"
        fill="none"
        stroke={BRAND_COLORS[accent]}
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.6" fill={BRAND_COLORS[accent]} />
      <circle cx="12" cy="12" r="1.7" fill={BRAND_COLORS[center]} />
    </g>
  );
}

/** The smile mark (twin loops + smile), stroke-drawn in a 24 box. */
function SmileMark({ color }: { color: string }) {
  return (
    <g
      fill="none"
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8.2 6.4 C9.4 3.4 13.6 3.2 14.1 8.2" />
      <path d="M14.4 12.2 C15.9 9.3 19.9 9.8 19.6 15.4" />
      <path d="M3.6 8.8 C4.4 9.4 6.1 9.4 7 8.6" />
      <path d="M5.2 9.4 C6.4 15.6 10.4 19 15.2 18.9" />
      <path d="M15.2 17.3 L15.2 20.6" />
    </g>
  );
}

/** Eight-petal scalloped flower, optionally carrying the smile mark. */
export function BrandFlower({
  color = "yellow",
  smile = true,
  ...p
}: PlaceProps & { color?: BrandColor; smile?: boolean }) {
  const c = BRAND_COLORS[color];
  const petals = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return { cx: 12 + 6.6 * Math.cos(a), cy: 12 + 6.6 * Math.sin(a) };
  });
  return (
    <g transform={place(p)}>
      {petals.map((pt, i) => (
        <circle key={i} cx={pt.cx} cy={pt.cy} r="4.4" fill={c} />
      ))}
      <circle cx="12" cy="12" r="7.4" fill={c} />
      {smile ? (
        <g transform="translate(4.8 4.8) scale(0.6)">
          <SmileMark color={BRAND_COLORS.cream} />
        </g>
      ) : null}
    </g>
  );
}

/* ─── Compositions (one per DecorativeMotif variant family) ─────────── */

/** ─── ✦ ★ ✿ ☆ ✦ ─── */
export function OrnamentDividerSvg() {
  return (
    <svg
      viewBox="0 0 240 28"
      className="h-6 w-full max-w-sm"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
    >
      <line x1="6" y1="14" x2="74" y2="14" stroke={BRAND_COLORS.green} strokeWidth="1" opacity="0.45" />
      <BrandSparkle x={84} y={14} s={9} color="green" />
      <BrandStar x={102} y={14} s={15} color="yellow" />
      <BrandFlower x={120} y={14} s={22} color="raspberry" />
      <BrandStar x={138} y={14} s={15} color="green" outline />
      <BrandSparkle x={156} y={14} s={9} color="yellow" />
      <line x1="166" y1="14" x2="234" y2="14" stroke={BRAND_COLORS.green} strokeWidth="1" opacity="0.45" />
    </svg>
  );
}

/** Repeating sparkle row like the guideline pattern sheet (no distortion). */
export function OrnamentBorderSvg({ height = 14 }: { height?: number }) {
  const id = `brand-row-${height}`;
  const order: BrandColor[] = ["yellow", "raspberry", "green"];
  return (
    <svg className="w-full" style={{ height }} aria-hidden>
      <defs>
        <pattern
          id={id}
          width={height * 3.6}
          height={height}
          patternUnits="userSpaceOnUse"
        >
          {order.map((color, i) => (
            <BrandSparkle
              key={color}
              x={height * 0.6 + i * height * 1.2}
              y={height / 2}
              s={height * 0.86}
              color={color}
            />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Small cluster for corners: flower + outline star + sparkle. */
export function OrnamentCornerSvg() {
  return (
    <svg viewBox="0 0 48 48" className="size-full" aria-hidden>
      <BrandFlower x={18} y={18} s={30} color="yellow" />
      <BrandStar x={38} y={36} s={14} color="green" outline rotate={12} />
      <BrandSparkle x={38} y={10} s={9} color="raspberry" />
    </svg>
  );
}

/** Single accent for tight spots (cards, inline). */
export function OrnamentCardSvg() {
  return (
    <svg viewBox="0 0 24 24" className="size-full" aria-hidden>
      <BrandTile x={12} y={12} s={24} />
    </svg>
  );
}

/** Tall column of scattered guideline icons for page sides. */
export function OrnamentSideSvg() {
  return (
    <svg
      viewBox="0 0 64 280"
      className="size-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <BrandFlower x={30} y={26} s={30} color="yellow" />
      <BrandSparkle x={50} y={58} s={10} color="green" />
      <BrandStar x={20} y={84} s={20} color="green" outline rotate={-10} />
      <BrandTile x={44} y={118} s={20} />
      <BrandSparkle x={16} y={146} s={9} color="raspberry" />
      <BrandFlower x={34} y={176} s={28} color="raspberry" />
      <BrandStar x={48} y={214} s={16} color="yellow" rotate={14} />
      <BrandSparkle x={18} y={236} s={10} color="yellow" />
      <BrandFlower x={38} y={262} s={22} color="green" />
    </svg>
  );
}

/** Wide scattered field (hero / section backgrounds). */
export function OrnamentFieldSvg() {
  return (
    <svg
      viewBox="0 0 220 240"
      className="size-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <BrandFlower x={36} y={34} s={34} color="yellow" />
      <BrandStar x={112} y={26} s={22} color="green" outline rotate={8} />
      <BrandSparkle x={170} y={44} s={12} color="raspberry" />
      <BrandTile x={196} y={92} s={24} />
      <BrandSparkle x={80} y={78} s={10} color="green" />
      <BrandFlower x={138} y={118} s={36} color="raspberry" />
      <BrandStar x={44} y={128} s={24} color="yellow" rotate={-12} />
      <BrandSparkle x={92} y={170} s={11} color="yellow" />
      <BrandTile x={26} y={198} s={20} color="green" accent="yellow" center="raspberry" />
      <BrandFlower x={186} y={196} s={30} color="green" />
      <BrandStar x={124} y={214} s={18} color="raspberry" outline />
    </svg>
  );
}
