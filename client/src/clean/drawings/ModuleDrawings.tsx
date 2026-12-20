import React from 'react';
import {
  DrawingFrame,
  DrawPath,
  iso,
  isoBoxGeometry,
  isoPoints,
  useDrawOnView
} from './shared';

interface DrawingProps {
  theme?: 'light' | 'dark';
  surfaceBg?: string;
  caption?: string;
  className?: string;
}

/**
 * FIG. 01 STUDENTS — stacked isometric record sheets, one lifted.
 */
export const StudentsDrawing: React.FC<DrawingProps> = ({
  theme = 'light',
  surfaceBg = '#FAF8F2',
  caption = 'FIG. 01 STUDENTS',
  className = ''
}) => {
  const { ref, drawn, reducedMotion } = useDrawOnView();
  const ox = 320;
  const oy = 290;
  const levels = [0, 24, 48, 128];

  return (
    <DrawingFrame
      caption={caption}
      theme={theme}
      surfaceBg={surfaceBg}
      className={className}
      svgRef={ref}
    >
      {({ baseStroke, amberStroke, occludeFill }) => (
        <g>
          {/* Vertical registration line connecting stacked corner to lifted top sheet */}
          {(() => {
            const pBot = iso(105, -75, 48, ox, oy);
            const pTop = iso(105, -75, 128, ox, oy);
            return (
              <DrawPath
                d={`M ${pBot[0]} ${pBot[1]} L ${pTop[0]} ${pTop[1]}`}
                drawn={drawn}
                reducedMotion={reducedMotion}
                staggerIdx={1}
                stroke={amberStroke}
              />
            );
          })()}

          {levels.map((z, idx) => {
            const c0 = iso(-105, -75, z, ox, oy);
            const c1 = iso(105, -75, z, ox, oy);
            const c2 = iso(105, 75, z, ox, oy);
            const c3 = iso(-105, 75, z, ox, oy);
            const polyPts = isoPoints([c0, c1, c2, c3]);
            const outlinePath = `M ${c0[0]} ${c0[1]} L ${c1[0]} ${c1[1]} L ${c2[0]} ${c2[1]} L ${c3[0]} ${c3[1]} Z`;
            const isTop = idx === levels.length - 1;

            return (
              <g key={`sheet-${idx}`}>
                <polygon points={polyPts} fill={occludeFill} />
                <DrawPath
                  d={outlinePath}
                  drawn={drawn}
                  reducedMotion={reducedMotion}
                  staggerIdx={idx * 2}
                  stroke={baseStroke}
                />
                {isTop &&
                  [-38, -10, 18, 46].map((ry, li) => {
                    const ls = iso(-80, ry, z, ox, oy);
                    const le = iso(80, ry, z, ox, oy);
                    return (
                      <DrawPath
                        key={`line-${li}`}
                        d={`M ${ls[0]} ${ls[1]} L ${le[0]} ${le[1]}`}
                        drawn={drawn}
                        reducedMotion={reducedMotion}
                        staggerIdx={6 + li}
                        stroke={li === 0 ? amberStroke : baseStroke}
                      />
                    );
                  })}
              </g>
            );
          })}
        </g>
      )}
    </DrawingFrame>
  );
};

/**
 * FIG. 02 ATTENDANCE — isometric 6x4 grid of tiles, a few raised, one amber.
 */
export const AttendanceDrawing: React.FC<DrawingProps> = ({
  theme = 'light',
  surfaceBg = '#FAF8F2',
  caption = 'FIG. 02 ATTENDANCE',
  className = ''
}) => {
  const { ref, drawn, reducedMotion } = useDrawOnView();
  const ox = 320;
  const oy = 250;
  const cols = 6;
  const rows = 4;
  const pitch = 42;
  const size = 34;

  // Painter-sorted cells back to front
  const cells: Array<{ gx: number; gy: number; raised: number; amber: boolean }> = [];
  for (let gx = 0; gx < cols; gx++) {
    for (let gy = 0; gy < rows; gy++) {
      const isRaised =
        (gx === 1 && gy === 1) ||
        (gx === 3 && gy === 2) ||
        (gx === 4 && gy === 1) ||
        (gx === 2 && gy === 2);
      const isAmber = gx === 3 && gy === 2;
      cells.push({ gx, gy, raised: isRaised ? 16 : 0, amber: isAmber });
    }
  }
  cells.sort((a, b) => a.gx + a.gy - (b.gx + b.gy));

  return (
    <DrawingFrame
      caption={caption}
      theme={theme}
      surfaceBg={surfaceBg}
      className={className}
      svgRef={ref}
    >
      {({ baseStroke, amberStroke, occludeFill }) => (
        <g>
          {cells.map((cell, idx) => {
            const cx = (cell.gx - (cols - 1) / 2) * pitch;
            const cy = (cell.gy - (rows - 1) / 2) * pitch;
            const height = 6 + cell.raised;
            const box = isoBoxGeometry(cx, cy, 0, size, size, height, ox, oy);
            return (
              <g key={`tile-${cell.gx}-${cell.gy}`}>
                <polygon points={box.hullPolygon} fill={occludeFill} />
                {box.edges.map((d, ei) => (
                  <DrawPath
                    key={ei}
                    d={d}
                    drawn={drawn}
                    reducedMotion={reducedMotion}
                    staggerIdx={Math.min(10, Math.floor(idx / 3))}
                    stroke={cell.amber ? amberStroke : baseStroke}
                  />
                ))}
              </g>
            );
          })}
        </g>
      )}
    </DrawingFrame>
  );
};

/**
 * FIG. 03 FEES — isometric ledger slab with ruled lines, one amber line.
 */
export const FeesDrawing: React.FC<DrawingProps> = ({
  theme = 'light',
  surfaceBg = '#FAF8F2',
  caption = 'FIG. 03 FEES',
  className = ''
}) => {
  const { ref, drawn, reducedMotion } = useDrawOnView();
  const ox = 320;
  const oy = 258;
  const slab = isoBoxGeometry(0, 0, 0, 230, 170, 22, ox, oy);
  const topZ = 22;

  const colDividerTop = iso(35, -85, topZ, ox, oy);
  const colDividerBot = iso(35, 85, topZ, ox, oy);

  const rowYs = [-56, -28, 0, 28, 56];

  return (
    <DrawingFrame
      caption={caption}
      theme={theme}
      surfaceBg={surfaceBg}
      className={className}
      svgRef={ref}
    >
      {({ baseStroke, amberStroke, occludeFill }) => (
        <g>
          <polygon points={slab.hullPolygon} fill={occludeFill} />
          {slab.edges.map((d, i) => (
            <DrawPath
              key={`slab-${i}`}
              d={d}
              drawn={drawn}
              reducedMotion={reducedMotion}
              staggerIdx={i}
              stroke={baseStroke}
            />
          ))}

          {/* Column rule */}
          <DrawPath
            d={`M ${colDividerTop[0]} ${colDividerTop[1]} L ${colDividerBot[0]} ${colDividerBot[1]}`}
            drawn={drawn}
            reducedMotion={reducedMotion}
            staggerIdx={3}
            stroke={baseStroke}
          />

          {/* Horizontal ruled ledger lines */}
          {rowYs.map((ry, idx) => {
            const p0 = iso(-95, ry, topZ, ox, oy);
            const p1 = iso(95, ry, topZ, ox, oy);
            const isAmber = idx === 2;
            return (
              <DrawPath
                key={`fee-row-${idx}`}
                d={`M ${p0[0]} ${p0[1]} L ${p1[0]} ${p1[1]}`}
                drawn={drawn}
                reducedMotion={reducedMotion}
                staggerIdx={4 + idx}
                stroke={isAmber ? amberStroke : baseStroke}
              />
            );
          })}
        </g>
      )}
    </DrawingFrame>
  );
};

/**
 * FIG. 04 PAYMENTS — receipt slab with a line travelling into ledger slab, amber at join.
 */
export const PaymentsDrawing: React.FC<DrawingProps> = ({
  theme = 'light',
  surfaceBg = '#FAF8F2',
  caption = 'FIG. 04 PAYMENTS',
  className = ''
}) => {
  const { ref, drawn, reducedMotion } = useDrawOnView();
  const ox = 320;
  const oy = 258;

  // Back slab (ledger on right)
  const ledger = isoBoxGeometry(82, -16, 0, 150, 148, 20, ox, oy);
  // Front slab (receipt on left)
  const receipt = isoBoxGeometry(-96, 18, 0, 96, 132, 16, ox, oy);

  // Continuous line travelling from receipt surface -> ledger row (amber at join & destination)
  const rStart = iso(-115, 18, 16, ox, oy);
  const rEdge = iso(-48, 18, 16, ox, oy);
  const gapDrop = iso(-48, 18, 20, ox, oy);
  const lJoin = iso(7, -16, 20, ox, oy);
  const lEnd = iso(132, -16, 20, ox, oy);

  return (
    <DrawingFrame
      caption={caption}
      theme={theme}
      surfaceBg={surfaceBg}
      className={className}
      svgRef={ref}
    >
      {({ baseStroke, amberStroke, occludeFill }) => (
        <g>
          {/* Ledger slab */}
          <polygon points={ledger.hullPolygon} fill={occludeFill} />
          {ledger.edges.map((d, i) => (
            <DrawPath
              key={`l-${i}`}
              d={d}
              drawn={drawn}
              reducedMotion={reducedMotion}
              staggerIdx={i}
              stroke={baseStroke}
            />
          ))}
          {[-46, 16, 46].map((ry, i) => {
            const a = iso(22, ry, 20, ox, oy);
            const b = iso(136, ry, 20, ox, oy);
            return (
              <DrawPath
                key={`lr-${i}`}
                d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`}
                drawn={drawn}
                reducedMotion={reducedMotion}
                staggerIdx={3 + i}
                stroke={baseStroke}
              />
            );
          })}

          {/* Receipt slab */}
          <polygon points={receipt.hullPolygon} fill={occludeFill} />
          {receipt.edges.map((d, i) => (
            <DrawPath
              key={`r-${i}`}
              d={d}
              drawn={drawn}
              reducedMotion={reducedMotion}
              staggerIdx={4 + i}
              stroke={baseStroke}
            />
          ))}
          {[-26, -4].map((ry, i) => {
            const a = iso(-126, ry, 16, ox, oy);
            const b = iso(-68, ry, 16, ox, oy);
            return (
              <DrawPath
                key={`rr-${i}`}
                d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`}
                drawn={drawn}
                reducedMotion={reducedMotion}
                staggerIdx={6 + i}
                stroke={baseStroke}
              />
            );
          })}

          {/* Line travelling from receipt across the join into the ledger row */}
          <DrawPath
            d={`M ${rStart[0]} ${rStart[1]} L ${rEdge[0]} ${rEdge[1]}`}
            drawn={drawn}
            reducedMotion={reducedMotion}
            staggerIdx={7}
            stroke={baseStroke}
          />
          <DrawPath
            d={`M ${rEdge[0]} ${rEdge[1]} L ${gapDrop[0]} ${gapDrop[1]} L ${lJoin[0]} ${lJoin[1]} L ${lEnd[0]} ${lEnd[1]}`}
            drawn={drawn}
            reducedMotion={reducedMotion}
            staggerIdx={8}
            stroke={amberStroke}
          />
        </g>
      )}
    </DrawingFrame>
  );
};

/**
 * FIG. 05 STAFF — row of identity plates in isometric perspective.
 */
export const StaffDrawing: React.FC<DrawingProps> = ({
  theme = 'light',
  surfaceBg = '#FAF8F2',
  caption = 'FIG. 05 STAFF',
  className = ''
}) => {
  const { ref, drawn, reducedMotion } = useDrawOnView();
  const ox = 320;
  const oy = 296;
  const xs = [-112, -56, 0, 56, 112];

  return (
    <DrawingFrame
      caption={caption}
      theme={theme}
      surfaceBg={surfaceBg}
      className={className}
      svgRef={ref}
    >
      {({ baseStroke, amberStroke, occludeFill }) => (
        <g>
          {/* Baseline datum rule linking all identity plates */}
          {(() => {
            const b0 = iso(-140, 0, 0, ox, oy);
            const b1 = iso(140, 0, 0, ox, oy);
            return (
              <DrawPath
                d={`M ${b0[0]} ${b0[1]} L ${b1[0]} ${b1[1]}`}
                drawn={drawn}
                reducedMotion={reducedMotion}
                staggerIdx={0}
                stroke={baseStroke}
              />
            );
          })()}

          {xs.map((px, idx) => {
            const plate = isoBoxGeometry(px, 0, 0, 12, 86, 122, ox, oy);
            const isFront = idx === xs.length - 1;
            const bandA = iso(px - 6, -28, 92, ox, oy);
            const bandB = iso(px + 6, -28, 92, ox, oy);
            const bandC = iso(px + 6, 28, 92, ox, oy);
            return (
              <g key={`plate-${idx}`}>
                <polygon points={plate.hullPolygon} fill={occludeFill} />
                {plate.edges.map((d, ei) => (
                  <DrawPath
                    key={ei}
                    d={d}
                    drawn={drawn}
                    reducedMotion={reducedMotion}
                    staggerIdx={1 + idx}
                    stroke={baseStroke}
                  />
                ))}
                {isFront && (
                  <DrawPath
                    d={`M ${bandA[0]} ${bandA[1]} L ${bandB[0]} ${bandB[1]} L ${bandC[0]} ${bandC[1]}`}
                    drawn={drawn}
                    reducedMotion={reducedMotion}
                    staggerIdx={8}
                    stroke={amberStroke}
                  />
                )}
              </g>
            );
          })}
        </g>
      )}
    </DrawingFrame>
  );
};

/**
 * FIG. 06 ANALYTICS — stepped isometric blocks forming a quiet rising profile.
 */
export const AnalyticsDrawing: React.FC<DrawingProps> = ({
  theme = 'light',
  surfaceBg = '#FAF8F2',
  caption = 'FIG. 06 ANALYTICS',
  className = ''
}) => {
  const { ref, drawn, reducedMotion } = useDrawOnView();
  const ox = 320;
  const oy = 320;
  const bars = [
    { x: -112, h: 42 },
    { x: -56, h: 70 },
    { x: 0, h: 102 },
    { x: 56, h: 138 },
    { x: 112, h: 182 }
  ];

  return (
    <DrawingFrame
      caption={caption}
      theme={theme}
      surfaceBg={surfaceBg}
      className={className}
      svgRef={ref}
    >
      {({ baseStroke, amberStroke, occludeFill }) => (
        <g>
          {/* Baseline step datum */}
          {(() => {
            const p0 = iso(-150, 0, 0, ox, oy);
            const p1 = iso(150, 0, 0, ox, oy);
            return (
              <DrawPath
                d={`M ${p0[0]} ${p0[1]} L ${p1[0]} ${p1[1]}`}
                drawn={drawn}
                reducedMotion={reducedMotion}
                staggerIdx={0}
                stroke={baseStroke}
              />
            );
          })()}

          {bars.map((bar, idx) => {
            const col = isoBoxGeometry(bar.x, 0, 0, 42, 46, bar.h, ox, oy);
            const isSummit = idx === bars.length - 1;
            const topOutline = `M ${col.corners.p001[0]} ${col.corners.p001[1]} L ${col.corners.p101[0]} ${col.corners.p101[1]} L ${col.corners.p111[0]} ${col.corners.p111[1]} L ${col.corners.p011[0]} ${col.corners.p011[1]} Z`;
            return (
              <g key={`bar-${idx}`}>
                <polygon points={col.hullPolygon} fill={occludeFill} />
                {col.edges.map((d, ei) => (
                  <DrawPath
                    key={ei}
                    d={d}
                    drawn={drawn}
                    reducedMotion={reducedMotion}
                    staggerIdx={1 + idx}
                    stroke={baseStroke}
                  />
                ))}
                {isSummit && (
                  <DrawPath
                    d={topOutline}
                    drawn={drawn}
                    reducedMotion={reducedMotion}
                    staggerIdx={8}
                    stroke={amberStroke}
                  />
                )}
              </g>
            );
          })}
        </g>
      )}
    </DrawingFrame>
  );
};
