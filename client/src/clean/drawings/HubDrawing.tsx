import React from 'react';
import {
  DrawingFrame,
  DrawPath,
  iso,
  isoBoxGeometry,
  isoPoints,
  useDrawOnView
} from './shared';

interface HubDrawingProps {
  theme?: 'light' | 'dark';
  surfaceBg?: string;
  activeLinkIdx?: number;
  caption?: string;
  immediate?: boolean;
  className?: string;
}

interface SatelliteSpec {
  id: string;
  tick: string;
  x: number;
  y: number;
  labelOffset: [number, number];
}

// Six outer module cubes placed symmetrically on plinth corners & edges
const SATELLITES: SatelliteSpec[] = [
  { id: 'students', tick: '01', x: -135, y: -95, labelOffset: [-26, -26] },
  { id: 'attendance', tick: '02', x: 0, y: -110, labelOffset: [0, -30] },
  { id: 'fees', tick: '03', x: 135, y: -95, labelOffset: [38, -20] },
  { id: 'payments', tick: '04', x: 135, y: 95, labelOffset: [38, 50] },
  { id: 'staff', tick: '05', x: 0, y: 110, labelOffset: [-24, 56] },
  { id: 'analytics', tick: '06', x: -135, y: 95, labelOffset: [-42, 4] }
];

export const HubDrawing: React.FC<HubDrawingProps> = ({
  theme = 'dark',
  surfaceBg,
  activeLinkIdx = 0,
  caption = 'FIG. 00 VIDYUT HUB',
  immediate = false,
  className = ''
}) => {
  const { ref, drawn, reducedMotion } = useDrawOnView(immediate);
  const ox = 320;
  const oy = 250;

  const plinth = isoBoxGeometry(0, 0, 0, 340, 280, 14, ox, oy);
  const centerCube = isoBoxGeometry(0, 0, 14, 62, 62, 58, ox, oy);
  const plinthSurfaceZ = 14;

  // Back-to-front painter sort for outer satellite cubes (x + y ascending)
  const orderedSatIndices = SATELLITES.map((_, idx) => idx).sort(
    (a, b) => SATELLITES[a].x + SATELLITES[a].y - (SATELLITES[b].x + SATELLITES[b].y)
  );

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
          {/* Main isometric plinth */}
          <polygon points={plinth.hullPolygon} fill={occludeFill} />
          {plinth.edges.map((d, i) => (
            <DrawPath
              key={`plinth-${i}`}
              d={d}
              drawn={drawn}
              reducedMotion={reducedMotion}
              staggerIdx={i}
              stroke={baseStroke}
            />
          ))}

          {/* Hairline links between satellite cubes and central hub */}
          {SATELLITES.map((sat, idx) => {
            const start = iso(sat.x, sat.y, plinthSurfaceZ, ox, oy);
            const end = iso(0, 0, plinthSurfaceZ, ox, oy);
            const d = `M ${start[0]} ${start[1]} L ${end[0]} ${end[1]}`;
            const isHighlighted = idx === activeLinkIdx;
            return (
              <path
                key={`link-${sat.id}`}
                d={d}
                pathLength={1}
                stroke={isHighlighted ? amberStroke : baseStroke}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                strokeDasharray={1}
                strokeDashoffset={drawn ? 0 : 1}
                style={{
                  transition: reducedMotion
                    ? 'stroke 200ms ease'
                    : `stroke-dashoffset 900ms cubic-bezier(0.16, 1, 0.3, 1) ${(3 + idx) * 60}ms, stroke 200ms ease`
                }}
              />
            );
          })}

          {/* Back satellite cubes (depth behind center cube: x + y < 0) */}
          {orderedSatIndices
            .filter((idx) => SATELLITES[idx].x + SATELLITES[idx].y < 0)
            .map((idx, orderIdx) => {
              const sat = SATELLITES[idx];
              const box = isoBoxGeometry(sat.x, sat.y, plinthSurfaceZ, 30, 30, 26, ox, oy);
              const isHighlighted = idx === activeLinkIdx;
              const tickPos = iso(sat.x, sat.y, plinthSurfaceZ + 28, ox, oy);
              return (
                <g key={`sat-back-${sat.id}`}>
                  <polygon points={box.hullPolygon} fill={occludeFill} />
                  {box.edges.map((d, ei) => (
                    <path
                      key={ei}
                      d={d}
                      pathLength={1}
                      stroke={isHighlighted ? amberStroke : baseStroke}
                      strokeWidth={1}
                      vectorEffect="non-scaling-stroke"
                      strokeDasharray={1}
                      strokeDashoffset={drawn ? 0 : 1}
                      style={{
                        transition: reducedMotion
                          ? 'stroke 200ms ease'
                          : `stroke-dashoffset 900ms cubic-bezier(0.16, 1, 0.3, 1) ${(4 + orderIdx) * 60}ms, stroke 200ms ease`
                      }}
                    />
                  ))}
                  <text
                    x={tickPos[0] + sat.labelOffset[0]}
                    y={tickPos[1] + sat.labelOffset[1]}
                    textAnchor="middle"
                    fill={isHighlighted ? amberStroke : baseStroke}
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '10px',
                      letterSpacing: '0.1em'
                    }}
                  >
                    {sat.tick}
                  </text>
                </g>
              );
            })}

          {/* Center cube */}
          <polygon points={centerCube.hullPolygon} fill={occludeFill} />
          {centerCube.edges.map((d, i) => (
            <DrawPath
              key={`center-${i}`}
              d={d}
              drawn={drawn}
              reducedMotion={reducedMotion}
              staggerIdx={6 + i}
              stroke={baseStroke}
            />
          ))}
          {/* Center cube top inner datum hairline */}
          {(() => {
            const cA = iso(-14, -14, plinthSurfaceZ + 58, ox, oy);
            const cB = iso(14, -14, plinthSurfaceZ + 58, ox, oy);
            const cC = iso(14, 14, plinthSurfaceZ + 58, ox, oy);
            const cD = iso(-14, 14, plinthSurfaceZ + 58, ox, oy);
            const innerPoly = `M ${cA[0]} ${cA[1]} L ${cB[0]} ${cB[1]} L ${cC[0]} ${cC[1]} L ${cD[0]} ${cD[1]} Z`;
            return (
              <DrawPath
                d={innerPoly}
                drawn={drawn}
                reducedMotion={reducedMotion}
                staggerIdx={9}
                stroke={baseStroke}
              />
            );
          })()}

          {/* Front satellite cubes (depth in front of center cube: x + y >= 0) */}
          {orderedSatIndices
            .filter((idx) => SATELLITES[idx].x + SATELLITES[idx].y >= 0)
            .map((idx, orderIdx) => {
              const sat = SATELLITES[idx];
              const box = isoBoxGeometry(sat.x, sat.y, plinthSurfaceZ, 30, 30, 26, ox, oy);
              const isHighlighted = idx === activeLinkIdx;
              const tickPos = iso(sat.x, sat.y, sat.y < 0 ? plinthSurfaceZ + 28 : plinthSurfaceZ, ox, oy);
              return (
                <g key={`sat-front-${sat.id}`}>
                  <polygon points={box.hullPolygon} fill={occludeFill} />
                  {box.edges.map((d, ei) => (
                    <path
                      key={ei}
                      d={d}
                      pathLength={1}
                      stroke={isHighlighted ? amberStroke : baseStroke}
                      strokeWidth={1}
                      vectorEffect="non-scaling-stroke"
                      strokeDasharray={1}
                      strokeDashoffset={drawn ? 0 : 1}
                      style={{
                        transition: reducedMotion
                          ? 'stroke 200ms ease'
                          : `stroke-dashoffset 900ms cubic-bezier(0.16, 1, 0.3, 1) ${(7 + orderIdx) * 60}ms, stroke 200ms ease`
                      }}
                    />
                  ))}
                  <text
                    x={tickPos[0] + sat.labelOffset[0]}
                    y={tickPos[1] + sat.labelOffset[1]}
                    textAnchor="middle"
                    fill={isHighlighted ? amberStroke : baseStroke}
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '10px',
                      letterSpacing: '0.1em'
                    }}
                  >
                    {sat.tick}
                  </text>
                </g>
              );
            })}

          {/* Plinth corner datum ticks */}
          {[
            iso(-170, -140, 0, ox, oy),
            iso(170, -140, 0, ox, oy),
            iso(170, 140, 0, ox, oy),
            iso(-170, 140, 0, ox, oy)
          ].map((pt, idx) => (
            <polygon
              key={`datum-${idx}`}
              points={isoPoints([pt, [pt[0] + 1, pt[1]], [pt[0], pt[1] + 1]])}
              stroke={baseStroke}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      )}
    </DrawingFrame>
  );
};
