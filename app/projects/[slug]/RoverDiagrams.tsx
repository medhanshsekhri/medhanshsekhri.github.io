/**
 * Top-view drawings for the rover's scenario cards. Colours come from the
 * theme tokens in globals.css, so they follow the light/dark toggle.
 */
const INK = "var(--clr-text)";
const GOLD = "var(--clr-accent)";
const MUTE = "var(--clr-muted)";

function Rover({
  x,
  y,
  turn,
  faded,
}: {
  x: number;
  y: number;
  turn: number;
  faded?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={faded ? 0.45 : 1}>
      {[-19, 6].map((wx) =>
        [-19, 11].map((wy) => (
          <rect key={`${wx}${wy}`} x={wx} y={wy} width="13" height="8" rx="2" fill={INK} />
        ))
      )}
      <rect x="-22" y="-13" width="42" height="26" rx="4" fill="var(--clr-elevated)" stroke={INK} strokeWidth="2" />
      <rect x="15" y="-9" width="8" height="18" rx="2" fill={GOLD} />
    </g>
  );
}

function Box({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill={GOLD} fillOpacity="0.2" stroke={GOLD} strokeWidth="2" />
      <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize="15" fill={INK}>
        Box
      </text>
    </>
  );
}

const SVG_PROPS = {
  viewBox: "0 0 320 210",
  role: "img",
  className: "block w-full h-auto font-body",
} as const;

export function HallwayDiagram() {
  return (
    <svg {...SVG_PROPS} aria-label="Top view: the rover drives to the door, spins round and drives back">
      <path d="M14 45H296V165H14" stroke={INK} strokeWidth="5" fill="none" />
      <path d="M296 75V135" stroke={GOLD} strokeWidth="8" />
      <text x="296" y="30" textAnchor="end" fontSize="15" fill={INK}>Door</text>
      <Rover x={46} y={105} turn={0} />
      <path d="M80 92L193.0 92.0" stroke={GOLD} strokeWidth="3.5" fill="none" />
      <path d="M202.0 92.0L193.0 98.0L193.0 86.0Z" fill={GOLD} />
      <path d="M202 118L89.0 118.0" stroke={INK} strokeWidth="3.5" fill="none" strokeDasharray="9 6" />
      <path d="M80.0 118.0L89.0 112.0L89.0 124.0Z" fill={INK} />
      <path d="M216 80A30 30 0 1 1 216 130" stroke={GOLD} strokeWidth="3.5" fill="none" />
      <path d="M208 123L222 121L217 135Z" fill={GOLD} />
    </svg>
  );
}

export function OpenSideDiagram() {
  return (
    <svg {...SVG_PROPS} aria-label="Top view: blocked in front and on the left, the rover goes right">
      <Box x={80} y={16} w={110} h={36} />
      <Box x={18} y={96} w={56} h={76} />
      <path d="M135 108L78 88L76 110Z" fill={GOLD} opacity="0.35" />
      <path d="M135 108L268 62L282 102Z" fill={GOLD} opacity="0.35" />
      <Rover x={135} y={130} turn={-90} />
      <path d="M166 136L263.0 136.0" stroke={GOLD} strokeWidth="3.5" fill="none" />
      <path d="M272.0 136.0L263.0 142.0L263.0 130.0Z" fill={GOLD} />
      <text x="219" y="164" textAnchor="middle" fontSize="15" fill={INK}>More room</text>
      <path d="M135 204V162" stroke={INK} strokeWidth="3.5" strokeDasharray="9 6" />
    </svg>
  );
}

export function SurpriseBoxDiagram() {
  return (
    <svg {...SVG_PROPS} aria-label="Top view: a box is put in the path, the rover stops 50 cm short and turns away">
      <Rover x={42} y={80} turn={0} faded />
      <path d="M72 80L115.0 80.0" stroke={INK} strokeWidth="3.5" fill="none" strokeDasharray="9 6" />
      <path d="M124.0 80.0L115.0 86.0L115.0 74.0Z" fill={INK} />
      <path d="M172 80L238 62L238 98Z" fill={GOLD} opacity="0.35" />
      <Rover x={152} y={80} turn={0} />
      <Box x={242} y={48} w={52} h={64} />
      <path d="M268 12L268.0 33.0" stroke={MUTE} strokeWidth="3.5" fill="none" />
      <path d="M268.0 42.0L262.0 33.0L274.0 33.0Z" fill={MUTE} />
      <path d="M152 108L152.0 185.0" stroke={GOLD} strokeWidth="3.5" fill="none" />
      <path d="M152.0 194.0L146.0 185.0L158.0 185.0Z" fill={GOLD} />
      <path d="M176 122V134M240 122V134M176 128H240" stroke={MUTE} strokeWidth="2" fill="none" />
      <text x="208" y="155" textAnchor="middle" fontSize="15" fill={INK}>50 cm</text>
    </svg>
  );
}
