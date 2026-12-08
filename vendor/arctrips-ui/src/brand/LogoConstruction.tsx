import Logo from "../foundations/Logo";
import { Caption, Heading, Lede, Text } from "../typography";
import { readMark, type MarkPath } from "./markPath";

export type LogoConstructionNote = { label: string; text: string };

export type LogoConstructionContent = {
  /** The accessible description of the construction diagram. */
  alt: string;
  /** What the arc stands for, one sentence. */
  meaning: string;
  /** Callouts, in this order: peak, crossing, crest, stroke. */
  notes: readonly [LogoConstructionNote, LogoConstructionNote, LogoConstructionNote, LogoConstructionNote];
  clearspace: { title: string; text: string; alt: string };
  minimum: {
    title: string;
    text: string;
    icon: { label: string; size: string; use: string };
    mark: { label: string; size: string; use: string };
    lockup: { label: string; size: string; use: string };
  };
};

export type LogoConstructionProps = { content: LogoConstructionContent };

/* ------------------------------------------------------------------ */
/* Geometry, in the units of the mark file (3740 by 1667.62).          */
/* Landmarks were traced from the rendered path of arctrips-mark-navy. */
/* ------------------------------------------------------------------ */
type Pt = readonly [number, number];

const grid = { unit: 415, cols: 9, rows: 4 } as const;
const footLeft: Pt = [40, 1578];
const footRight: Pt = [3698, 1552];
const peak: Pt = [1312, 204];
const crossing: Pt = [1750, 640];
const crest: Pt = [2652, 40];
const curl = { cx: 2708, cy: 584, r: 552 } as const;
const horizonY = 1626;

/** Canonical lockup proportions, taken from Logo at size md: mark 32px tall, wordmark 19.52px, gap 12px. */
const wordmark = { size: 1017, x: 3740 + 625, baseline: 1204, width: 4190, capHeight: 740 } as const;
const lockupWidth = wordmark.x + wordmark.width;

const guide = "stroke-azure-300";
const dotClass = "fill-azure-400";

type Layout = {
  vbW: number;
  vbH: number;
  ox: number;
  oy: number;
  /** True on small screens: numbered markers replace the text labels. */
  numbered: boolean;
  /** Y of the labels or markers above the mark. */
  topY: number;
  font: number;
  markerR: number;
};

const wideLayout: Layout = { vbW: 4700, vbH: 2760, ox: 480, oy: 620, numbered: false, topY: 300, font: 90, markerR: 0 };
const compactLayout: Layout = { vbW: 4400, vbH: 2800, ox: 330, oy: 560, numbered: true, topY: 210, font: 200, markerR: 150 };

function MarkGroup({ mark }: { mark: MarkPath }) {
  return (
    <g className="fill-navy" fillRule="evenodd" transform={mark.transform}>
      <path d={mark.d} />
    </g>
  );
}

function Line({ x1, y1, x2, y2, dashed = false }: { x1: number; y1: number; x2: number; y2: number; dashed?: boolean }) {
  return (
    <line x1={x1} y1={y1} x2={x2} y2={y2} className={guide} strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeDasharray={dashed ? "4 4" : undefined} />
  );
}

function Diagram({ mark, layout, notes, alt, className }: { mark: MarkPath; layout: Layout; notes: LogoConstructionContent["notes"]; alt: string; className: string }) {
  const { vbW, vbH, ox, oy, numbered, topY, font, markerR } = layout;
  const X = (x: number) => ox + x;
  const Y = (y: number) => oy + y;
  const gridW = grid.unit * grid.cols;
  const gridH = grid.unit * grid.rows;

  const callouts: { n: number; label: string; at: Pt }[] = [
    { n: 1, label: notes[0].label, at: peak },
    { n: 2, label: notes[1].label, at: crossing },
    { n: 3, label: notes[2].label, at: crest },
  ];

  const bracketY = Y(horizonY) + 150;
  const strokeLabelY = bracketY + (numbered ? 260 : 270);

  const Label = ({ n, text, x, y }: { n: number; text: string; x: number; y: number }) =>
    numbered ? (
      <g>
        <circle cx={x} cy={y} r={markerR} className="fill-navy" />
        <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={font} className="fill-paper font-sans font-bold">
          {n}
        </text>
      </g>
    ) : (
      <text x={x} y={y} textAnchor="middle" fontSize={font} className="fill-navy font-sans font-semibold">
        {text}
      </text>
    );

  return (
    <svg viewBox={`0 0 ${vbW} ${vbH}`} role="img" aria-label={alt} className={className}>
      {/* Construction grid, nine modules by four */}
      <g className="stroke-neutral-150" strokeWidth={1}>
        {Array.from({ length: grid.cols + 1 }, (_, i) => (
          <line key={`v${i}`} x1={X(i * grid.unit)} y1={Y(-100)} x2={X(i * grid.unit)} y2={Y(gridH + 100)} vectorEffect="non-scaling-stroke" />
        ))}
        {Array.from({ length: grid.rows + 1 }, (_, j) => (
          <line key={`h${j}`} x1={X(-100)} y1={Y(j * grid.unit)} x2={X(gridW + 100)} y2={Y(j * grid.unit)} vectorEffect="non-scaling-stroke" />
        ))}
      </g>

      <g transform={`translate(${ox} ${oy})`}>
        <MarkGroup mark={mark} />
      </g>

      {/* The wave curl, drawn as one circle */}
      <circle cx={X(curl.cx)} cy={Y(curl.cy)} r={curl.r} fill="none" className={guide} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      <circle cx={X(curl.cx)} cy={Y(curl.cy)} r={22} className={dotClass} />

      {/* Peak, crossing and crest */}
      {callouts.map((k) => (
        <g key={k.n}>
          <Line x1={X(k.at[0])} y1={topY + (numbered ? markerR : 70)} x2={X(k.at[0])} y2={Y(k.at[1]) - 40} />
          <circle cx={X(k.at[0])} cy={Y(k.at[1])} r={32} className={dotClass} />
          <Label n={k.n} text={k.label} x={X(k.at[0])} y={topY} />
        </g>
      ))}

      {/* One continuous stroke, foot to foot */}
      <Line x1={X(footLeft[0])} y1={bracketY} x2={X(footRight[0])} y2={bracketY} />
      <Line x1={X(footLeft[0])} y1={bracketY - 40} x2={X(footLeft[0])} y2={bracketY + 40} />
      <Line x1={X(footRight[0])} y1={bracketY - 40} x2={X(footRight[0])} y2={bracketY + 40} />
      <Line x1={X(footLeft[0])} y1={Y(footLeft[1]) + 40} x2={X(footLeft[0])} y2={bracketY - 40} dashed />
      <Line x1={X(footRight[0])} y1={Y(footRight[1]) + 40} x2={X(footRight[0])} y2={bracketY - 40} dashed />
      <circle cx={X(footLeft[0])} cy={Y(footLeft[1])} r={32} className={dotClass} />
      <circle cx={X(footRight[0])} cy={Y(footRight[1])} r={32} className={dotClass} />
      <Label n={4} text={notes[3].label} x={X((footLeft[0] + footRight[0]) / 2)} y={strokeLabelY} />
    </svg>
  );
}

/** The mark and the wordmark in the canonical lockup proportions, drawn from the real path. */
function LockupDrawing({ mark }: { mark: MarkPath }) {
  return (
    <>
      <MarkGroup mark={mark} />
      <text
        x={wordmark.x}
        y={wordmark.baseline}
        fontSize={wordmark.size}
        textLength={wordmark.width}
        lengthAdjust="spacing"
        className="fill-navy font-sans font-extrabold"
      >
        ArcTrips
      </text>
    </>
  );
}

function Clearspace({ mark, alt }: { mark: MarkPath; alt: string }) {
  const c = wordmark.capHeight;
  const pad = 900;
  const fullW = lockupWidth + 2 * c;
  const fullH = mark.height + 2 * c;
  const corners: readonly Pt[] = [
    [-c, -c],
    [lockupWidth, -c],
    [-c, mark.height],
    [lockupWidth, mark.height],
  ];
  return (
    <svg viewBox={`${-pad} ${-pad} ${fullW + 2 * (pad - c)} ${fullH + 2 * (pad - c)}`} role="img" aria-label={alt} className="h-auto w-full">
      {corners.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={c} height={c} className="fill-azure-100" />
          <text x={x + c / 2} y={y + c / 2} textAnchor="middle" dominantBaseline="central" fontSize={360} className="fill-azure-800 font-sans font-semibold">
            x
          </text>
        </g>
      ))}
      <rect x={-c} y={-c} width={fullW} height={fullH} fill="none" className={guide} strokeWidth={1.5} strokeDasharray="6 6" vectorEffect="non-scaling-stroke" />
      <rect x={0} y={0} width={lockupWidth} height={mark.height} fill="none" className="stroke-neutral-200" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <LockupDrawing mark={mark} />
    </svg>
  );
}

/**
 * How the mark is built and how it is protected: the single stroke on a
 * construction grid with the peak, the crossing and the wave crest called out,
 * the clearspace around the lockup, and the smallest sizes at real size.
 * Server component.
 */
export default function LogoConstruction({ content }: LogoConstructionProps) {
  const mark = readMark();
  const c = content;
  const sizes = c.minimum;
  return (
    <div className="flex flex-col gap-16">
      {/* Construction */}
      <div className="flex flex-col gap-8">
        <Lede>{c.meaning}</Lede>
        <Diagram mark={mark} layout={wideLayout} notes={c.notes} alt={c.alt} className="hidden h-auto w-full md:block" />
        <Diagram mark={mark} layout={compactLayout} notes={c.notes} alt={c.alt} className="h-auto w-full md:hidden" />
        <ol className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
          {c.notes.map((note, i) => (
            <li key={note.label} className="flex items-baseline gap-3">
              <span aria-hidden="true" className="inline-flex size-6 shrink-0 items-center justify-center self-start rounded-full bg-navy text-control-sm font-semibold text-paper md:hidden">
                {i + 1}
              </span>
              <Text>
                <span className="font-semibold text-neutral-900">{note.label}. </span>
                {note.text}
              </Text>
            </li>
          ))}
        </ol>
      </div>

      {/* Clearspace */}
      <div className="flex flex-col gap-6 border-t border-neutral-150 pt-12">
        <div className="flex flex-col gap-2">
          <Heading level={4}>{c.clearspace.title}</Heading>
          <Text tone="muted" measure>{c.clearspace.text}</Text>
        </div>
        <Clearspace mark={mark} alt={c.clearspace.alt} />
      </div>

      {/* Minimum sizes, at real size */}
      <div className="flex flex-col gap-8 border-t border-neutral-150 pt-12">
        <div className="flex flex-col gap-2">
          <Heading level={4}>{sizes.title}</Heading>
          <Text tone="muted" measure>{sizes.text}</Text>
        </div>
        <div className="flex flex-wrap items-end gap-x-16 gap-y-8">
          <figure className="flex flex-col gap-4">
            <Logo variant="icon" size="xs" />
            <figcaption className="flex flex-col">
              <Text size="small" weight="semibold" tabular>{`${sizes.icon.label}, ${sizes.icon.size}`}</Text>
              <Caption>{sizes.icon.use}</Caption>
            </figcaption>
          </figure>
          <figure className="flex flex-col gap-4">
            <img src="/logo/arctrips-mark-navy.svg" alt="" width={mark.width} height={mark.height} className="h-auto w-6" />
            <figcaption className="flex flex-col">
              <Text size="small" weight="semibold" tabular>{`${sizes.mark.label}, ${sizes.mark.size}`}</Text>
              <Caption>{sizes.mark.use}</Caption>
            </figcaption>
          </figure>
          <figure className="flex flex-col gap-4">
            <svg viewBox={`0 0 ${lockupWidth} ${mark.height}`} role="img" aria-label="ArcTrips" className="h-auto w-24">
              <LockupDrawing mark={mark} />
            </svg>
            <figcaption className="flex flex-col">
              <Text size="small" weight="semibold" tabular>{`${sizes.lockup.label}, ${sizes.lockup.size}`}</Text>
              <Caption>{sizes.lockup.use}</Caption>
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
}
